// Browser tests using isolated emulator identities. All model values are synthetic.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const context = require('./emulator.cjs');
const site = process.env.TEST_SITE || 'http://127.0.0.1:4173/';
const errors = [];
async function page(b, width) {
  const ctx = await context(b, { viewport: { width, height: 900 } });
  const p = await ctx.newPage();
  p.setDefaultTimeout(site.startsWith('https:') ? 60000 : 20000);
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 120));
  });
  return p;
}
async function view(p, name) {
  await p.waitForTimeout(120);
  const sizes = await p.evaluate(() => [
    document.documentElement.scrollWidth - innerWidth,
    ...Array.from(
      document.querySelectorAll(
        'dialog[open] .modalContent, dialog[open] .itemRow, dialog[open] .modelField, dialog[open] #modelGroups button, .student-plot'
      ),
      (x) => x.scrollWidth - x.clientWidth
    ),
  ]);
  if (process.env.TEST_OUTPUT_DIR) await p.screenshot({ path: process.env.TEST_OUTPUT_DIR + '/' + name + '.png' });
  assert(
    sizes.every((n) => n <= 2),
    name + ' overflow ' + sizes
  );
}
async function group(p, key) {
  await p.click('[data-model=' + key + ']');
}
async function models(p) {
  return p.evaluate(() =>
    pointHitMaps
      .get($(role === 'teacher' ? 'teacherCanvas' : 'studentCanvas'))
      .filter((h) => h.kind === 'model')
      .map((h) => [VOWELS[h.row.vowelKey].example, h.row.key, h.row.f1, h.row.f2])
  );
}
async function run(b) {
  const t = await page(b, 1360);
  await t.goto(site);
  assert.equal(await t.evaluate(() => B1_FIREBASE_CONFIG.projectId), 'demo-classroom');
  const field = (idx, name) =>
    t
      .locator('#itemRows .itemRow')
      .nth(idx)
      .locator('[data-field=' + name + ']');
  const pair = async (idx, v1, v2) => {
    const inputs = t.locator('.itemRow').nth(idx).locator('.modelField input');
    await inputs.first().fill(String(v1));
    await inputs.last().fill(String(v2));
  };
  await t.click('#createClass');
  await t.fill('#sessionName', 'Model QA');
  for (const [index, word] of ['sheep', 'seat', 'ship'].entries()) {
    await t.getByText(index === 2 ? '/ɪ/' : '/iː/', { exact: true }).click();
    await field(index, 'exampleWord').fill(word);
  }
  await pair(0, 315, 2525);
  await pair(2, 435, 2190);
  await group(t, 'male');
  await pair(0, 283, 2330);
  await pair(1, 299, 2411);
  await group(t, 'female');
  await pair(0, 353, '');
  await group(t, 'common');
  await t.click('#saveItems');
  assert.match(await t.innerText('#editError'), /モデル/);
  assert.equal(await t.evaluate(() => document.activeElement.dataset.field), 'femaleModelF2');
  await pair(0, 353, 2715);
  await pair(1, 2501, 2930);
  await t.click('#saveItems');
  assert.equal(await t.evaluate(() => document.activeElement.dataset.field), 'femaleModelF1');
  await pair(1, 395, 2930);
  await view(t, 'model-editor');
  for (const width of [820, 393, 320]) {
    await t.setViewportSize({ width, height: 890 });
    await t.locator('#modelEditor').evaluate((el) => el.scrollIntoView({ block: 'start' }));
    await view(t, 'model-editor-' + width);
    await t.click('#editor .dialogLang');
    assert.equal(await t.locator('[data-model=female] span').innerText(), 'Female');
    assert(!/[ぁ-龠]/.test(await t.innerText('#modelEditor')));
    await group(t, 'common');
    assert.match(await t.locator('.modelField').first().innerText(), /Common F1/);
    assert.equal(await field(0, 'modelF1').inputValue(), '315');
    await view(t, 'model-editor-en-' + width);
    await group(t, 'female');
    assert.match(await t.locator('.modelField').first().innerText(), /Female F1/);
    await t.click('#editor .dialogLang');
  }
  await t.setViewportSize({ width: 1360, height: 900 });
  await t.click('#setsToggle');
  await t.fill('#customSetName', 'Models');
  await t.click('#saveCustomSetBtn');
  await t.click('#editor [data-close]');
  await t.click('#createClass');
  await t.click('#setsToggle');
  await t.selectOption('#savedSetSelect', '0');
  await t.click('#loadCustomSetBtn');
  assert.equal(await field(0, 'modelF1').inputValue(), '315');
  await group(t, 'male');
  assert.equal(await field(0, 'maleModelF1').inputValue(), '283');
  await group(t, 'female');
  assert.equal(await field(1, 'femaleModelF2').inputValue(), '2930');
  await t.click('#saveItems');
  await t.waitForSelector('#teacherView');
  const link = await t.evaluate(() => stored(currentSession));
  const s = await page(b, 393);
  await s.goto(link.participantUrl);
  await s.waitForSelector('#studentView');
  const common = ['sheep', 'common', 315, 2525],
    male = ['sheep', 'male', 283, 2330],
    female = ['sheep', 'female', 353, 2715],
    male2 = ['seat', 'male', 299, 2411],
    female2 = ['seat', 'female', 395, 2930],
    legacy = ['ship', 'common', 435, 2190];
  for (const [g, expected] of Object.entries({
    all: [common, male2, female2, legacy],
    male: [male, male2, legacy],
    female: [female, female2, legacy],
    both: [male, female, male2, female2, legacy],
  })) {
    await t.selectOption('#sexFilter', g);
    await s.click('[data-group=' + g + ']');
    assert.deepEqual(await models(t), expected);
    assert.deepEqual(await models(s), expected);
    assert(await t.evaluate(() => snapshot.participantCount === 0 && snapshot.data.length === 0));
  }
  await s.locator('#groups').evaluate((el) => el.scrollIntoView({ block: 'start' }));
  await view(s, 'model-comparison-phone');
  await view(t, 'model-comparison-host');
  const svg = await t.evaluate(() => buildSvgString());
  assert(svg.includes('★ 男性モデル') && svg.includes('☆ 女性モデル') && svg.includes('✦ 共通モデル'));
  assert(!svg.includes('NaN'));
  assert(
    await t.evaluate(() => {
      const cv = makeExportCanvas(1);
      const ok = cv.toDataURL().startsWith('data:image/png');
      cv.remove();
      return ok;
    })
  );
  await t.uncheck('#showModel');
  assert.deepEqual(await models(t), []);
  assert.equal((await models(s)).length, 5);
  await t.check('#showModel');
  await s.click('#f1f2LangToggle');
  assert.match(await s.innerText('#studentModelKey'), /Female model/);
  await s.click('#f1f2LangToggle');
  await t.click('#classSettings');
  await t.uncheck('#shareModels');
  await t.click('#saveClass');
  await s.waitForSelector('#studentModelKey', { state: 'hidden' });
  assert.deepEqual(await models(s), []);
  await t.click('#classSettings');
  await t.check('#shareModels');
  await t.click('#saveClass');
  await s.waitForSelector('#studentModelKey');
  console.log(
    'Model pair validation, optional groups, custom sets, host/student filters, visibility, exports and JA/EN'
  );
  await s.fill('#studentId', 'S1');
  await s.fill('.measure >> nth=0 >> [data-hz="1"]', '301');
  await s.fill('.measure >> nth=0 >> [data-hz="2"]', '2398');
  await t.click('#editItems');
  await group(t, 'female');
  await pair(0, 375, 2740);
  await pair(1, '', '');
  await t.locator('.itemRow').first().locator('[title=下へ]').click();
  await t.click('#saveItems');
  await s.waitForFunction(() => settings.measurementItems[1].femaleModelF1 === 375);
  assert.equal(await s.locator('.measure').nth(1).locator('[data-hz="1"]').inputValue(), '301');
  await s.click('[data-group=female]');
  assert.deepEqual(await models(s), [['sheep', 'female', 375, 2740], legacy]);
  await s.click('#submitBtn');
  await s.waitForSelector('#studentStatus.success');
  await t.waitForFunction(() => snapshot.participantCount === 1);
  assert.deepEqual(await t.evaluate(() => snapshot.data.map((p) => [p.exampleWord, p.f1, p.f2])), [
    ['sheep', 301, 2398],
  ]);
  await t.reload();
  await t.waitForSelector('#teacherView');
  await t.selectOption('#sexFilter', 'both');
  assert.deepEqual(await models(t), [male2, male, ['sheep', 'female', 375, 2740], legacy]);
  await t.click('#editItems');
  await group(t, 'female');
  await pair(1, 283, 2330);
  await t.click('#saveItems');
  await t.waitForFunction(
    () => pointHitMaps.get($('teacherCanvas')).filter((h) => h.name === '男性・女性モデル').length === 2
  );
  await t.click('#editItems');
  await group(t, 'common');
  await pair(1, '', '');
  await pair(2, '', '');
  await t.click('#saveItems');
  await t.waitForFunction(() => settings.measurementItems.every((i) => !i.modelF1));
  assert(await t.isVisible('#modelSwitch'));
  await t.click('#editItems');
  assert.equal(await t.getAttribute('[data-model=male]', 'aria-pressed'), 'true');
  assert.equal(await field(1, 'maleModelF1').inputValue(), '283');
  await pair(0, '', '');
  await pair(1, '', '');
  await t.click('#saveItems');
  await t.waitForFunction(() => settings.measurementItems.every((i) => !i.maleModelF1));
  await s.waitForFunction(() => settings.measurementItems.every((i) => !i.maleModelF1));
  await t.selectOption('#sexFilter', 'male');
  await s.click('[data-group=male]');
  assert.deepEqual(await models(t), []);
  assert.deepEqual(await models(s), []);
  assert.match(await t.innerText('#hostModelKey'), /未設定/);
  await s.click('#f1f2LangToggle');
  assert.match(await s.innerText('#studentModelKey'), /No model/);
  await s.click('[data-group=both]');
  assert.deepEqual(await models(s), [['sheep', 'female', 283, 2330]]);
  await t.click('#editItems');
  assert.equal(await t.getAttribute('[data-model=female]', 'aria-pressed'), 'true');
  await pair(1, '', '');
  await t.click('#saveItems');
  await t.waitForSelector('#modelSwitch', { state: 'hidden' });
  await s.waitForSelector('#studentModelKey', { state: 'hidden' });
  assert.deepEqual(await models(s), []);
  assert.deepEqual(errors, []);
  console.log(
    'Same phoneme, reorder, student draft, model sync, missing and coincident models, reload, no model in class records'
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
    console.log('Errors', errors.slice(0, 4));
    throw e;
  } finally {
    await b.close();
  }
})();
