/*
 * esaKITs — F1–F2 Classroom
 * Copyright 2026 Tetsuya Esaki / esaKITs — Enhanced Smart AI Kits
 * Apache License 2.0. Modified for v1.3.0 host grants and item records.
 */
(function (global) {
  'use strict';
  const VERSION = '1.3.0',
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
    if (!meta) fail('missing');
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
    return serial(async () => {
      if (!token || typeof token !== 'string') fail('host');
      const c = await client(true),
        s = ref(c, sid),
        claim = 'claims/' + c.uid;
      for (let attempt = 0; attempt < 3; attempt++) {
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
          if (attempt === 2) fail('busy');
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
    });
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
      return { ...data, roster: roster || {}, token, key: priv.backupKey };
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
  async function rotate(sid, token) {
    const next = await credentials(),
      grantId = random(16);
    await grant(sid, token, (s) =>
      s.update({
        'private/recoveryKey': next.token,
        'private/backupKey': next.key,
        'meta/grantId': grantId,
        'meta/updatedAt': now(),
        claims: null,
      })
    );
    return { ...next, grantId };
  }
  function update(sid, token, { settings, name, active }) {
    return grant(sid, token, async (s) => {
      const meta = await value(s.child('meta')),
        t = now();
      if (meta.active === false && active !== true) fail('closed');
      const patch = { 'meta/updatedAt': t };
      if (settings) patch.settings = settings;
      if (name) patch['meta/sessionName'] = name;
      if (typeof active === 'boolean') {
        patch['meta/active'] = active;
        patch[active ? 'meta/resumedAt' : 'meta/closedAt'] = t;
      }
      await s.update(patch);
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
  async function submit(sid, id, sex, records) {
    const pid = id.trim();
    if (!pid || pid.length > 24) fail('id');
    if (!['male', 'female', 'noanswer'].includes(sex) || !records.length) fail('values');
    const c = await client(),
      s = ref(c, sid);
    const [meta, settings] = await Promise.all(['meta', 'settings'].map((k) => value(s.child(k))));
    if (!meta?.active) fail('closed');
    const keys = settings?.measurementItems?.map((i) => i.itemId) || settings?.selectedVowels || [];
    const t = now(),
      prefix = 'publicPoints/' + c.uid + '/',
      patch = {
        [prefix + 'sex']: sex,
        [prefix + 'updatedAt']: t,
        ['privateRoster/' + c.uid]: { participantId: pid, sex, updatedAt: t },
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
      await s.update(patch);
    } catch (e) {
      if (denied(e)) fail('closed');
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
