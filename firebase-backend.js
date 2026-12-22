/*
 * esaKITs — F1–F2 Classroom
 * Copyright 2026 Tetsuya Esaki / esaKITs — Enhanced Smart AI Kits
 * Apache License 2.0. Modified for v1.4.0 optional, host-controlled audio.
 */
(function (global) {
  'use strict';
  const VERSION = '1.4.1',
    alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const now = () => new Date().toISOString();
  function random(n) {
    return Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => alphabet[b % 32]).join('');
  }
  function fail(code) {
    throw new Error(code);
  }
  function code(s) {
    if (!/^[A-Z0-9]{4,12}$/.test(s || '')) fail('code');
    return s;
  }
  const denied = (e) => /permission.denied/i.test(e.code || e.message);
  async function derive(key) {
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('F1F2-host:' + key));
    return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0')).join('');
  }
  async function credentials(key = random(32)) {
    return { token: await derive(key), key };
  }
  // Host auth lives only in this page. Participant auth is independent and persists
  // across reloads, so a second submission updates the same participant's records.
  const clients = new Map();
  async function client(host = false) {
    if (!global.firebase?.database && document.readyState !== 'complete') {
      await new Promise((resolve) => window.addEventListener('load', resolve, { once: true }));
    }
    if (!global.firebase?.database || !global.B1_FIREBASE_CONFIG?.databaseURL) fail('offline');
    if (!clients.has(host)) {
      const pending = (async () => {
        const app = host
          ? firebase.initializeApp(global.B1_FIREBASE_CONFIG, 'host-' + random(12))
          : firebase.apps.find((a) => a.name === '[DEFAULT]') || firebase.initializeApp(global.B1_FIREBASE_CONFIG);
        const auth = app.auth(),
          db = app.database();
        await auth.setPersistence(
          host ? firebase.auth.Auth.Persistence.NONE : firebase.auth.Auth.Persistence.LOCAL
        );
        await new Promise((resolve, reject) => {
          const off = auth.onAuthStateChanged(() => {
            off();
            resolve();
          }, reject);
        });
        const user = auth.currentUser || (await auth.signInAnonymously()).user;
        return { db, uid: user.uid };
      })();
      clients.set(host, pending);
      pending.catch(() => clients.delete(host));
    }
    return clients.get(host);
  }
  const ref = (c, sid) => c.db.ref('sessions/' + code(sid));
  const value = async (r) => (await r.get()).val();
  async function publicData(sid, host = false) {
    const c = await client(host),
      s = ref(c, sid);
    const [meta, settings, points] = await Promise.all(
      ['meta', 'settings', 'publicPoints'].map((p) => value(s.child(p)))
    );
    if (!meta || meta.kind === 'recordings') fail('missing');
    return { meta, settings: settings || {}, points: points || {}, uid: c.uid };
  }
  // Existing RTDB rules check claims/$uid/key against private/recoveryKey.
  // Obtain the owner grant for one operation only, consume the claim atomically,
  // then park ownership on an unassigned ID. No long-lived owner login to leak
  // to a student tab. Each device uses the same secret and a separate auth UID.
  let queue = Promise.resolve();
  function serial(task) {
    const run = queue.then(task);
    queue = run.catch(() => {});
    return run;
  }
  async function release(s) {
    try {
      await s.child('private/ownerUid').set('locked-' + random(32));
    } catch (e) {
      if (!denied(e)) throw e;
    } // already released by a different device
  }
  function grant(sid, token, operation) {
    return serial(() => withGrant(sid, token, operation, 4));
  }
  async function withGrant(sid, token, operation, attempts = 1) {
    if (!token || typeof token !== 'string') fail('host');
    const c = await client(true),
      s = ref(c, sid),
      claim = 'claims/' + c.uid;
    for (let attempt = 0; attempt < attempts; attempt++) {
      try {
        await s.child(claim).set({ key: token });
      } catch (e) {
        if (denied(e)) fail('host');
        throw e;
      }
      let acquired = false;
      try {
        await s.update({ 'private/ownerUid': c.uid, [claim]: null });
        acquired = true;
        const priv = await value(s.child('private'));
        if (!priv || priv.ownerUid !== c.uid || priv.recoveryKey !== token) fail('host');
        return await operation(s, priv);
      } catch (e) {
        if (!denied(e)) throw e;
        // A second host tab can briefly take either grant for a roster refresh.
        // Retry the whole pair, never just the inner operation with a stale grant.
        if (attempts === 1) throw e;
        if (attempt + 1 === attempts) fail('busy');
        await new Promise((resolve) => setTimeout(resolve, 80 + Math.random() * 150));
      } finally {
        if (acquired) await release(s);
        else
          await s
            .child(claim)
            .remove()
            .catch(() => {});
      }
    }
  }
  async function create(name, settings) {
    const c = await client(true);
    const { key, token } = await credentials();
    for (let i = 0; i < 4; i++) {
      const sid = random(8),
        t = now(),
        s = ref(c, sid);
      const meta = {
        sessionId: sid,
        sessionName: name,
        active: true,
        createdAt: t,
        updatedAt: t,
        version: VERSION,
        grantId: random(16),
      };
      try {
        await s.set({
          meta,
          settings,
          private: { ownerUid: c.uid, recoveryKey: token, backupKey: key, createdAt: t },
        });
      } catch (e) {
        if (denied(e)) continue;
        throw e;
      }
      await release(s);
      return { meta, token, key };
    }
    fail('busy');
  }
  async function open(sid, token) {
    if (!/^[0-9a-f]{64}$/.test(token || '')) fail('host');
    return grant(sid, token, async (s, priv) => {
      const [data, roster] = await Promise.all([publicData(sid, true), value(s.child('privateRoster'))]);
      return { ...data, roster: roster || {}, hasAudioInbox: !!priv.inbox, token, key: priv.backupKey };
    });
  }
  async function recover(sid, input) {
    const data = await publicData(sid, true);
    let key = String(input || '')
      .trim()
      .toUpperCase()
      .replace(/[\s-]/g, '');
    if (!data.meta.grantId) {
      // Only the original v1.2 owner can read its stored key without supplying it.
      if (!key) {
        try {
          key = (await value(ref(await client(), sid).child('private/recoveryKey'))) || '';
        } catch (e) {
          if (denied(e)) fail('host');
          throw e;
        }
      }
      if (!/^[A-Z2-9]{12}$/.test(key)) fail('host');
      const token = await derive(key);
      await grant(sid, key, (s) =>
        s.update({
          'private/recoveryKey': token,
          'private/backupKey': key,
          'meta/grantId': random(16),
          'meta/version': VERSION,
          claims: null,
        })
      );
      return open(sid, token);
    }
    if (!key) fail('host');
    return open(sid, await derive(key));
  }
  // Audio has a separate write gate. RTDB already enforces meta.active on each
  // participant's own privateRoster entry. Never listen to the recording bytes
  // or put their credentials, filenames or download URLs in shared class data.
  function linkedWrite(s, patch, boxId, audioPatch) {
    const updates = {};
    for (const [field, data] of Object.entries(patch)) updates[s.key + '/' + field] = data;
    for (const [field, data] of Object.entries(audioPatch)) updates[boxId + (field ? '/' + field : '')] = data;
    return s.parent.update(updates);
  }
  async function rotate(sid, token) {
    const next = await credentials(),
      grantId = random(16);
    await grant(sid, token, async (s, { inbox }) => {
      const patch = {
        'private/recoveryKey': next.token,
        'private/backupKey': next.key,
        'meta/grantId': grantId,
        'meta/updatedAt': now(),
        claims: null,
      };
      if (!inbox) return s.update(patch);
      const secret = random(48);
      patch['private/inbox/token'] = secret;
      return withGrant(inbox.id, inbox.token, () =>
        linkedWrite(s, patch, inbox.id, { 'private/recoveryKey': secret, claims: null })
      );
    });
    return { ...next, grantId };
  }
  function update(sid, token, { settings, name, active, audioEnabled }) {
    return grant(sid, token, async (s, priv) => {
      const meta = await value(s.child('meta')),
        t = now();
      if (meta.active === false && active !== true) fail('closed');
      const patch = { 'meta/updatedAt': t };
      if (settings) patch.settings = settings;
      if (name) patch['meta/sessionName'] = name;
      if (typeof active === 'boolean') {
        patch['meta/active'] = active;
        patch[active ? 'meta/resumedAt' : 'meta/closedAt'] = t;
        // Reopening numeric submissions never opts students back into audio.
        audioEnabled = false;
      }
      if (typeof audioEnabled !== 'boolean' || audioEnabled === !!meta.audioInbox) return s.update(patch);
      if (priv.inbox) {
        const { id, token } = priv.inbox;
        patch['meta/audioInbox'] = audioEnabled ? id : null;
        return withGrant(id, token, () => linkedWrite(s, patch, id, { 'meta/active': audioEnabled }));
      }
      if (!audioEnabled) fail('audioClosed');
      const id = random(12),
        secret = random(48);
      patch['private/inbox'] = { id, token: secret };
      patch['meta/audioCleared'] = null;
      patch['meta/audioInbox'] = id;
      await linkedWrite(s, patch, id, {
        '': {
          meta: { kind: 'recordings', active: true },
          private: { ownerUid: priv.ownerUid, recoveryKey: secret },
        },
      });
      await release(s.parent.child(id));
    });
  }
  function recording(sid, token, uid, removeRevision = null) {
    if (typeof uid !== 'string' || !/^[a-zA-Z0-9_-]{1,128}$/.test(uid)) fail('audioMissing');
    return grant(sid, token, (s, { inbox }) => {
      if (!inbox) fail('audioMissing');
      return withGrant(inbox.id, inbox.token, async (box) => {
        const path = 'privateRoster/' + uid;
        if (removeRevision === null) return value(box.child(path));
        if ((await value(box.child(path + '/revision'))) !== removeRevision) fail('audioMissing');
        return linkedWrite(s, { [path + '/audio']: null, 'meta/audioChange': random(16) }, inbox.id, {
          [path]: null,
        });
      });
    });
  }
  function clearRecordings(sid, token) {
    return grant(sid, token, async (s, { inbox }) => {
      if (!inbox) return;
      const patch = {
        'meta/audioChange': random(16),
        'meta/audioCleared': true,
        'private/inbox': null,
        'meta/audioInbox': null,
      };
      // Close the gate and delete even orphaned recordings, without touching
      // IDs, measurement values or class history. A future opt-in gets a new box.
      const roster = await value(s.child('privateRoster'));
      for (const uid of Object.keys(roster || {})) patch['privateRoster/' + uid + '/audio'] = null;
      return withGrant(inbox.id, inbox.token, () =>
        linkedWrite(s, patch, inbox.id, { 'meta/active': false, privateRoster: null })
      );
    });
  }
  async function check(sid, token) {
    if (!/^[0-9a-f]{64}$/.test(token || '')) return false;
    const c = await client(true),
      claim = ref(c, sid).child('claims/' + c.uid);
    try {
      await claim.set({ key: token });
      await claim.remove();
      return true;
    } catch (e) {
      if (denied(e)) return false;
      throw e;
    }
  }
  async function watch(sid, host, onData, onConnection) {
    const c = await client(host),
      s = ref(c, sid),
      unsub = [];
    function listen(r, fn) {
      const cb = r.on(
        'value',
        (snap) => fn(snap.val()),
        () => onConnection(false)
      );
      unsub.push(() => r.off('value', cb));
    }
    listen(c.db.ref('.info/connected'), onConnection);
    for (const field of ['meta', 'settings', 'publicPoints']) {
      listen(s.child(field), (v) => onData(field === 'publicPoints' ? 'points' : field, v || {}));
    }
    return () => unsub.forEach((fn) => fn());
  }
  async function submit(sid, id, sex, records, audio = null) {
    const pid = id.trim();
    if (!pid || pid.length > 24) fail('id');
    if (!['male', 'female', 'noanswer'].includes(sex) || !records.length) fail('values');
    const c = await client(),
      s = ref(c, sid);
    const [meta, settings] = await Promise.all(['meta', 'settings'].map((k) => value(s.child(k))));
    if (!meta?.active || meta.kind === 'recordings') fail('closed');
    if (audio && (!meta.audioInbox || audio.inbox !== meta.audioInbox)) fail('audioClosed');
    const keys = settings?.measurementItems?.map((i) => i.itemId) || settings?.selectedVowels || [];
    const t = now(),
      prefix = 'publicPoints/' + c.uid + '/',
      personal = 'privateRoster/' + c.uid + '/',
      patch = {
        [prefix + 'sex']: sex,
        [prefix + 'updatedAt']: t,
        [personal + 'participantId']: pid,
        [personal + 'sex']: sex,
        [personal + 'updatedAt']: t,
      };
    for (const r of records) {
      const { itemId, language, phoneme, exampleWord, f1, f2 } = r;
      if (!keys.includes(itemId) || !itemId || /[.#$[\]/\u0000-\u001f]/.test(itemId)) fail('changed');
      if (!(f1 >= 100 && f1 <= 2500 && f2 >= 200 && f2 <= 6000)) fail('values');
      patch[prefix + 'records/' + itemId] = {
        itemId,
        vowelKey: itemId,
        language,
        vowel: phoneme,
        exampleWord,
        f1,
        f2,
        timestamp: t,
      };
    }
    try {
      if (!audio) return await s.update(patch);
      const revision = random(16);
      patch[personal + 'audio'] = { revision, participantId: pid, updatedAt: t };
      // The upload and the numeric submission either both succeed or both fail.
      await linkedWrite(s, patch, code(meta.audioInbox), {
        ['privateRoster/' + c.uid]: { revision, bytes: audio.bytes },
      });
    } catch (e) {
      if (denied(e)) fail(audio ? 'audioClosed' : 'closed');
      throw e;
    }
  }
  global.ClassroomDB = {
    create,
    open,
    recover,
    rotate,
    update,
    check,
    watch,
    submit,
    recording,
    clearRecordings,
    publicData,
    roster: (sid, token) => grant(sid, token, async (s) => (await value(s.child('privateRoster'))) || {}),
    summary: async (sid, wasActive) => {
      const s = ref(await client(), sid),
        meta = await value(s.child('meta'));
      if (!meta) return null;
      if (!wasActive && !meta.active) return { meta };
      const points = await value(s.child('publicPoints'));
      return { meta, count: Object.values(points || {}).filter((p) => p?.records).length };
    },
  };
})(window);
