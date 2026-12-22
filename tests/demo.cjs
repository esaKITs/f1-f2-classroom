// A fresh browser can explore the sample without authenticating or creating a class.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const site = process.env.TEST_SITE || 'http://127.0.0.1:4173/';
const errors = [],
  connections = [];
async function screenshot(p, filename) {
  if (process.env.TEST_OUTPUT_DIR)
    await p.screenshot({ path: process.env.TEST_OUTPUT_DIR + '/' + filename + '.png' });
}
async function test(b) {
  const p = await b.newPage({ viewport: { width: 1360, height: 900 } });
  p.setDefaultTimeout(12000);
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 120));
  });
  p.on('websocket', (ws) => connections.push(ws.url().split('?')[0]));
  p.on('request', (r) => {
    if (/identitytoolkit|firebasedatabase\.app|firebaseio\.com/.test(r.url())) connections.push('backend');
  });
  if (process.env.TEST_CDN_DIR)
    await p.route(/https:\/\/(www.gstatic.com|cdnjs.cloudflare.com|cdn.jsdelivr.net)\//, (route) =>
      route.fulfill({
        path: process.env.TEST_CDN_DIR + '/' + new URL(route.request().url()).pathname.split('/').pop(),
        contentType: 'text/javascript',
      })
    );
  await p.goto(site);
  await p.waitForSelector('#tryDemo');
  await screenshot(p, 'landing');
  await p.click('#tryDemo');
  await p.waitForSelector('#groupViews');
  assert.equal(await p.innerText('#participantCount'), '108');
  assert(await p.isHidden('#management'));
  assert(await p.isHidden('#attachment'));
  assert.equal(await p.locator('#pairedSummary tbody tr').count(), 6);
  assert.deepEqual(await p.locator('#groupKey span').allTextContents(), ['● 男性平均  n=54', '▲ 女性平均  n=54']);
  const hits = () =>
    p.evaluate(() => {
      const h = pointHitMaps.get($('teacherCanvas'));
      return [
        h.filter((x) => x.focused).length,
        h.filter((x) => x.kind === 'group').length,
        h.filter((x) => x.kind === 'model').length,
      ];
    });
  assert.deepEqual(await hits(), [6, 12, 12]);
  assert.deepEqual(await p.locator('#hostModelKey span').allTextContents(), ['★ 男性モデル', '☆ 女性モデル']);
  const box = () =>
    p.evaluate(() =>
      [
        '#speakerSelect',
        '#prevSpeaker',
        '#nextSpeaker',
        '#allSpeakers',
        '#modelSwitch',
        '#fullscreenBtn',
        '#groupViews button',
      ].map((q) => {
        const { x, y, width, height } = document.querySelector(q).getBoundingClientRect();
        return [x, y, width, height];
      })
    );
  for (const [width, height] of [
    [1360, 900],
    [820, 1180],
    [393, 852],
    [360, 800],
    [320, 690],
  ]) {
    await p.setViewportSize({ width, height });
    await p.waitForTimeout(140);
    await screenshot(p, 'demo-' + width);
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'overflow at ' + width);
    const layout = await box();
    for (const group of ['male', 'female', 'all', 'both']) {
      await p.click('[data-view=' + group + ']');
      assert.deepEqual(await hits(), [
        group === 'male' ? 0 : 6,
        group === 'all' ? 0 : group === 'both' ? 12 : 6,
        group === 'both' ? 12 : 6,
      ]);
      const labels = {
        male: ['★ 男性モデル'],
        female: ['☆ 女性モデル'],
        all: ['✦ 共通モデル'],
        both: ['★ 男性モデル', '☆ 女性モデル'],
      };
      assert.deepEqual(await p.locator('#hostModelKey span').allTextContents(), labels[group]);
      assert.deepEqual(await box(), layout, 'button movement at ' + width + ' ' + group);
    }
    await p.uncheck('#showModel');
    assert.deepEqual(await hits(), [6, 12, 0]);
    assert(await p.isHidden('#hostModelKey'));
    await p.check('#showModel');
    await p.click('#nextSpeaker');
    assert.equal(await p.inputValue('#highlightId'), '2');
    await p.click('#prevSpeaker');
    await p.click('#allSpeakers');
    assert.deepEqual(await box(), layout);
    assert(await p.isDisabled('#nextSpeaker'));
    await p.selectOption('#speakerSelect', { label: 'ID 1' });
    await p.click('#f1f2LangToggle');
    assert.match(await p.innerText('#groupKey'), /Male mean/i);
    assert.deepEqual(
      (await p.innerText('body')).split('\n').filter((t) => /[ぁ-龠]/.test(t.replace('日本語', ''))),
      []
    );
    await screenshot(p, 'demo-en-' + width);
    assert(
      await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      'English overflow at ' + width
    );
    await p.click('#f1f2LangToggle');
    console.log('Demo', width, 'JA/EN, stable controls, focus and model');
  }
  await p.setViewportSize({ width: 393, height: 852 });
  await p.click('#statusPanel');
  await p.locator('.speaker-id').nth(3).click();
  assert.equal(await p.inputValue('#highlightId'), '4');
  await p.click('#fullscreenBtn');
  await p.click('#fullscreenExitBtn');
  assert(
    await p.evaluate(
      () =>
        !hostGrant &&
        !Object.keys(localStorage).some((k) => k.startsWith('f1f2:host:')) &&
        !window.firebase?.apps?.length
    )
  );
  assert.deepEqual(connections, []);
  await p.click('#homeLink');
  await p.waitForSelector('#home');
  await screenshot(p, 'landing-phone');
  assert.equal(await p.locator('.historyRow').count(), 0);
  assert.deepEqual(errors, []);
  console.log('Roster, fullscreen, no DB or history, home');
}
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    ...(site.startsWith('https:') && process.env.HTTPS_PROXY
      ? { proxy: { server: process.env.HTTPS_PROXY } }
      : {}),
  });
  try {
    await test(b);
  } catch (e) {
    console.log('Errors', errors.slice(0, 5));
    throw e;
  } finally {
    await b.close();
  }
})();
