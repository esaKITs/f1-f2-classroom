// Always use the emulators. Generate a short tone, never access the microphone.
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { chromium } = require('playwright');
const context = require('./emulator.cjs');
const site = process.env.TEST_SITE || 'http://127.0.0.1:4173/';
const errors = [];
function tone() {
  const b = Buffer.alloc(44 + 8000);
  b.write('RIFF');
  b.writeUInt32LE(b.length - 8, 4);
  b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22);
  b.writeUInt32LE(8000, 24);
  b.writeUInt32LE(16000, 28);
  b.writeUInt16LE(2, 32);
  b.writeUInt16LE(16, 34);
  b.write('data', 36);
  b.writeUInt32LE(8000, 40);
  for (let i = 0; i < 4000; i++) b.writeInt16LE(Math.round(Math.sin((i * Math.PI) / 10) * 500), 44 + i * 2);
  return { name: 'private-original.wav', mimeType: 'audio/wav', buffer: b };
}
async function page(browser, width) {
  const c = await context(browser, { viewport: { width, height: 850 } });
  const p = await c.newPage();
  p.setDefaultTimeout(11000);
  p.on('dialog', (d) => d.accept());
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 100));
  });
  return p;
}
async function view(p, name) {
  assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  if (process.env.TEST_OUTPUT_DIR)
    await p.screenshot({ path: process.env.TEST_OUTPUT_DIR + '/' + name + '.png' });
}
async function allow(t, on) {
  await t.click('#classSettings');
  await t.locator('#allowAudio').setChecked(on);
  await t.click('#saveClass');
  await t.waitForSelector('#settingsDialog', { state: 'hidden' });
}
async function run(b) {
  const t = await page(b, 1360);
  await t.goto(site);
  assert.equal(await t.evaluate(() => B1_FIREBASE_CONFIG.projectId), 'demo-classroom');
  await t.click('#createClass');
  await t.fill('#sessionName', 'Audio QA');
  await t.getByText('/iː/', { exact: true }).click();
  await t.click('#saveItems');
  await t.waitForSelector('#teacherView');
  const old = await t.evaluate(() => stored(currentSession));
  const s = await page(b, 393),
    peer = await page(b, 820);
  await Promise.all([s.goto(old.participantUrl), peer.goto(old.participantUrl)]);
  await s.waitForSelector('#studentView');
  await peer.waitForSelector('#studentView');
  assert(await s.isHidden('#attachAudio'));
  await t.click('#classSettings');
  assert(!(await t.isChecked('#allowAudio')));
  await t.click('#settingsDialog .dialogLang');
  assert.match(await t.innerText('#settingsDialog'), /Allow optional audio/);
  await view(t, 'settings-audio-en');
  await t.click('#settingsDialog .dialogLang');
  await view(t, 'settings-audio');
  await t.check('#allowAudio');
  await t.click('#saveClass');
  await s.waitForSelector('#attachAudio');
  await peer.waitForSelector('#attachAudio');
  const inbox = await s.evaluate(() => raw.meta.audioInbox);
  assert(inbox && inbox !== old.sessionId);
  for (const [p, id] of [
    [peer, '2'],
    [s, '1'],
  ]) {
    await p.fill('#studentId', id);
    await p.fill('[data-hz="1"]', '322');
    await p.fill('[data-hz="2"]', '2480');
  }
  await peer.click('#submitBtn');
  await peer.waitForSelector('#studentStatus.success');
  await s.setInputFiles('#audioFile', { ...tone(), buffer: Buffer.alloc(30) });
  await s.waitForSelector('#audioError.error');
  await s.setInputFiles('#audioFile', { ...tone(), buffer: Buffer.alloc(2097153) });
  await s.waitForSelector('#audioError:text("2 MB")');
  assert.equal(await s.evaluate(() => $('audioFile').files.length), 0);
  const selected = async () => {
    await s.setInputFiles('#audioFile', tone());
    await s.waitForFunction(() => $('audioPreview').duration === 0.5);
  };
  await selected();
  await s.click('#detachAudio');
  assert(await s.isHidden('#audioDraft'));
  await selected();
  await view(s, 'draft-audio');
  await s.click('#f1f2LangToggle');
  assert.match(await s.innerText('#attachment'), /Remove attachment/);
  await s.click('#f1f2LangToggle');
  await allow(t, false);
  await s.waitForSelector('#attachment', { state: 'hidden' });
  assert(await s.evaluate(() => !$('audioFile').files.length && !$('audioPreview').getAttribute('src')));
  assert.equal(await s.inputValue('[data-hz="1"]'), '322');
  const stale = await s.evaluate(async (box) => {
    const r = firebase.database().ref('sessions/' + box);
    try {
      await r.child('privateRoster/' + raw.uid).set({ bytes: 'ignored' });
      return false;
    } catch (e) {
      return /permission.denied/i.test(e.code || e.message);
    }
  }, inbox);
  assert(stale);
  await allow(t, true);
  await s.waitForSelector('#attachAudio');
  await selected();
  await s.click('#submitBtn');
  await s.waitForSelector('#studentStatus.success:text("音声")');
  const uid = await s.evaluate(() => raw.uid);
  await t.waitForFunction(() => Object.values(raw.roster).some((p) => p.audio));
  assert(await t.evaluate(() => !JSON.stringify(raw.roster).includes('private-original')));
  assert(
    await s.evaluate(
      () => !JSON.stringify(raw.points).includes('audio') && !JSON.stringify(raw.points).includes('bytes')
    )
  );
  for (const p of [s, peer]) {
    const protectedReads = await p.evaluate(
      async ([box, uid]) => {
        const root = firebase.database().ref('sessions/' + box);
        const denied = async (run) => {
          try {
            await run();
            return false;
          } catch (e) {
            return /permission.denied/i.test(e.message || e.code);
          }
        };
        return Promise.all([
          denied(() => root.child('privateRoster/' + uid).get()),
          denied(() => root.child('private').get()),
          denied(() => root.child('meta/active').set(false)),
          denied(() =>
            firebase
              .database()
              .ref('sessions/' + currentSession + '/meta/audioInbox')
              .remove()
          ),
          denied(() =>
            firebase
              .database()
              .ref('sessions/' + currentSession + '/private/inbox')
              .get()
          ),
        ]);
      },
      [inbox, uid]
    );
    assert(protectedReads.every(Boolean));
    assert(await p.isHidden('#recordingDialog'));
    assert(!(await p.locator('.open-audio').count()));
  }
  await peer.evaluate(
    async ([box, uid]) => {
      const r = firebase.database().ref('sessions/' + box + '/privateRoster/' + uid);
      try {
        await r.set({ bytes: 'ignored' });
        throw Error('unexpected peer write');
      } catch (e) {
        if (!/permission.denied/i.test(e.code || e.message)) throw e;
      }
    },
    [inbox, uid]
  );
  await s.fill('[data-hz="1"]', '335');
  await s.click('#submitBtn');
  await t.waitForFunction(() => snapshot.data.some((r) => r.f1 === 335));
  await t.click('#statusPanel');
  await t.click('.open-audio');
  await t.waitForFunction(() => $('recordingPlayer').duration === 0.5);
  await t.evaluate(() => $('recordingPlayer').play());
  await t.waitForFunction(() => $('recordingPlayer').currentTime > 0);
  await view(t, 'teacher-audio');
  await t.click('#recordingDialog .dialogLang');
  assert.match(await t.innerText('#recordingDialog'), /Download audio/);
  await t.click('#recordingDialog .dialogLang');
  const [file] = await Promise.all([t.waitForEvent('download'), t.click('#downloadAudio')]);
  assert.equal(file.suggestedFilename(), 'F1-F2-1.wav');
  assert.deepEqual(await fs.readFile(await file.path()), tone().buffer);
  await t.keyboard.press('Escape');
  await t.waitForFunction(() => !$('recordingPlayer').getAttribute('src'));
  await t.click('#closeStatusDialogBtn');
  console.log(
    'Audio default off, enable, optional, file checks, preview, disable, RTDB permissions, resubmit, play and download'
  );
  if (process.env.TEST_AUDIO_DIR) {
    for (const ext of ['mp3', 'm4a']) {
      const path = process.env.TEST_AUDIO_DIR + '/check.' + ext;
      const rev = await t.evaluate(() => Object.values(raw.roster).find((p) => p.audio).audio.revision);
      await s.setInputFiles('#audioFile', path);
      await s.waitForSelector('#audioDraft');
      await s.click('#submitBtn');
      await t.waitForFunction(
        (old) => Object.values(raw.roster).some((p) => p.audio && p.audio.revision !== old),
        rev
      );
      await t.click('#statusPanel');
      await t.click('.open-audio');
      await t.waitForSelector('#downloadAudio');
      const [sound] = await Promise.all([t.waitForEvent('download'), t.click('#downloadAudio')]);
      assert.equal(sound.suggestedFilename(), 'F1-F2-1.' + ext);
      assert.deepEqual(await fs.readFile(await sound.path()), await fs.readFile(path));
      console.log(
        ext,
        'byte-for-byte round trip, player duration',
        await t.evaluate(() => $('recordingPlayer').duration)
      );
      await t.click('#recordingDialog [data-close]');
      await t.click('#closeStatusDialogBtn');
    }
    const rev = await t.evaluate(() => Object.values(raw.roster).find((p) => p.audio).audio.revision);
    await selected();
    await s.click('#submitBtn');
    await t.waitForFunction(
      (old) => Object.values(raw.roster).some((p) => p.audio && p.audio.revision !== old),
      rev
    );
  }
  await t.click('#management');
  await t.click('#rotate');
  await t.waitForSelector('#manageFeedback.success');
  const rotated = await t.evaluate(() => stored(currentSession));
  assert.notEqual(old.hostUrl, rotated.hostUrl);
  assert(
    await t.evaluate(
      async ([key, uid]) => {
        try {
          await db.recording(currentSession, key, uid);
          return false;
        } catch (e) {
          return e.message === 'host';
        }
      },
      [old.token, uid]
    )
  );
  await t.click('#endClass');
  await s.waitForSelector('#attachment', { state: 'hidden' });
  await s.waitForFunction(() => $('submitBtn').disabled);
  const second = await page(b, 820);
  await second.goto(rotated.hostUrl);
  await second.click('#statusPanel');
  await second.click('.open-audio');
  await second.waitForFunction(() => $('recordingPlayer').duration === 0.5);
  await second.click('#deleteAudio');
  await second.waitForSelector('.open-audio', { state: 'detached' });
  assert.equal(await second.evaluate(() => snapshot.data.length), 2);
  await second.click('#closeStatusDialogBtn');
  await second.click('#management');
  await second.click('#endClass');
  await s.waitForFunction(() => !$('submitBtn').disabled);
  assert(await s.isHidden('#attachAudio'));
  await allow(second, true);
  await s.waitForSelector('#attachAudio');
  await selected();
  await s.click('#submitBtn');
  await second.waitForFunction(() => Object.values(raw.roster).some((p) => p.audio));
  await second.click('#management');
  await second.click('#clearAudio');
  await second.waitForSelector('#manageFeedback.success');
  await second.waitForFunction(() => !Object.values(raw.roster).some((p) => p.audio));
  await s.waitForSelector('#attachment', { state: 'hidden' });
  assert.equal(await second.evaluate(() => snapshot.data.length), 2);
  assert.deepEqual(errors, []);
  console.log(
    'Rotation, closed-class access on tablet, deletion, reopen off, bulk removal and numeric retention'
  );
}
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    ...(site.startsWith('https:') && process.env.HTTPS_PROXY
      ? { proxy: { server: process.env.HTTPS_PROXY, bypass: '127.0.0.1,localhost' } }
      : {}),
  });
  try {
    await run(b);
  } catch (e) {
    for (const ctx of b.contexts())
      for (const p of ctx.pages())
        console.log((await p.locator('.notice').allTextContents()).filter(Boolean).slice(-5));
    console.log('Errors', errors.slice(0, 5));
    throw e;
  } finally {
    await b.close();
  }
})();
