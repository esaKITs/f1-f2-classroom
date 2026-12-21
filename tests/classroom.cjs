// Local-only classroom regression. See TEST_REPORT.md for emulator setup.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const context = require('./emulator.cjs');
const site = 'http://127.0.0.1:4173/';
const out = process.env.TEST_OUTPUT_DIR;
const errors = [];
const assertView = async (p, name) => {
  await p.waitForTimeout(120);
  const overflow = await p.evaluate(() => [
    document.documentElement.scrollWidth - innerWidth,
    ...Array.from(
      document.querySelectorAll(
        'dialog[open] .modalContent,.entry-form,.student-plot,.control-rail:not([hidden])'
      ),
      (el) => el.scrollWidth - el.clientWidth
    ),
  ]);
  if (out) await p.screenshot({ path: out + '/' + name + '.png' });
  assert(
    overflow.every((n) => n <= 2),
    name + ' overflow ' + overflow
  );
};
function monitor(p) {
  p.setDefaultTimeout(8000);
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (msg) => {
    if (msg.type() === 'error') {
      console.log(
        'location',
        msg.location().url.split('?')[0],
        msg.location().lineNumber,
        msg.text().slice(0, 120)
      );
      errors.push(msg.text().slice(0, 100));
    }
  });
  p.on('dialog', (d) => d.accept());
  return p;
}
async function page(b, width = 1360, height = 900) {
  const c = await context(b, { viewport: { width, height }, permissions: ['clipboard-read', 'clipboard-write'] });
  return monitor(await c.newPage());
}
async function input(p, index, field, value) {
  await p
    .locator('.itemRow')
    .nth(index)
    .locator('[data-field=' + field + ']')
    .fill(String(value));
}
async function submit(p, id, sex, values) {
  await p.fill('#studentId', id);
  await p.selectOption('#studentSex', sex);
  for (const [j, v] of values.entries()) await p.locator('.pair input').nth(j).fill(String(v));
  await p.click('#submitBtn');
  await p.waitForSelector('#studentStatus.success');
}
async function download(p, id, ext) {
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#' + id)]);
  assert(dl.suggestedFilename().endsWith('.' + ext));
  if (out) await dl.saveAs(out + '/class.' + ext);
  return fs.readFile(await dl.path());
}
async function translation(p, where) {
  const dialog = p.locator('dialog[open]');
  const toggle = (await dialog.count()) ? dialog.locator('.dialogLang') : p.locator('#f1f2LangToggle');
  const scope = (await dialog.count()) ? dialog : p.locator('body');
  await toggle.click();
  await p.waitForTimeout(150);
  assert.equal(await p.locator('html').getAttribute('lang'), 'en');
  const missing = (await scope.innerText())
    .split('\n')
    .filter((x) => /[ぁ-龠]/.test(x) && x.trim() !== '日本語' && !x.includes('授業設定QA'));
  assert.deepEqual(missing, [], where + ' untranslated: ' + missing.join(' '));
  await assertView(p, 'en-' + where);
  await toggle.click();
  await p.waitForTimeout(80);
  assert.equal(await p.locator('html').getAttribute('lang'), 'ja');
}
async function downloadWithoutSave(p) {
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('#exportCsvBtn')]);
  return fs.readFile(await d.path(), 'utf8');
}
async function testSpeakerFocus(t, tablet, s) {
  const selected = () =>
    t.evaluate(() =>
      pointHitMaps
        .get($('teacherCanvas'))
        .filter((h) => h.focused)
        .map((h) => h.row.participantId)
    );
  const invariant = () =>
    t.evaluate(() => ({
      summary: $('summaryBody').textContent,
      ellipses: Array.from(
        new DOMParser()
          .parseFromString(buildSvgString(), 'image/svg+xml')
          .querySelectorAll('path[opacity="0.82"]'),
        (p) => p.getAttribute('d')
      ),
      measurements: exportRows(),
      means: pointHitMaps
        .get($('teacherCanvas'))
        .filter((h) => h.kind === 'mean')
        .map((h) => h.row),
      settings,
      settingsDirty,
    }));
  const before = await invariant();
  assert.equal(before.ellipses.length, 4);
  assert.deepEqual(await t.locator('#speakerSelect option').allTextContents(), [
    '話者を選ぶ',
    ...Array.from({ length: 10 }, (_, i) => 'ID ' + (i + 1)),
  ]);
  await t.click('#statusPanel');
  await t.click('#inputStatusBody .status-detail-btn >> nth=0');
  assert(await t.isVisible('.detail-row:not(.hidden)'));
  assert.deepEqual(await selected(), []);
  await assertView(t, 'speaker-roster');
  await t.locator('#inputStatusBody tr.selectable').first().locator('td').nth(2).click();
  await t.waitForSelector('#inputStatusDialog', { state: 'hidden' });
  assert.deepEqual(await selected(), Array(4).fill('1'));
  assert.deepEqual(await invariant(), before);
  assert(await t.isDisabled('#prevSpeaker'));
  assert.equal(await t.inputValue('#highlightId'), '1');
  assert.equal(await tablet.inputValue('#speakerSelect'), '');
  assert(await s.isHidden('#speakerControls'));
  assert(await s.evaluate(() => !focusedSpeakerKey && !snapshot.data.some((p) => !!p.speakerKey)));
  await assertView(t, 'speaker');
  await translation(t, 'speaker');
  // Verify output, including drawing operations, independent of the toolbar state.
  const marks = await t.evaluate(() => {
    const svg = new DOMParser().parseFromString(buildSvgString(), 'image/svg+xml');
    const paths = (query) => Array.from(svg.querySelectorAll(query));
    const hits = pointHitMaps.get($('teacherCanvas')).filter((h) => h.focused);
    const expected = hits.map((h) => getColor(h.row.vowelKey)).sort();
    const outlines = paths('path[stroke="#132b3d"]');
    const fills = outlines.map((p) => p.nextElementSibling.nextElementSibling);
    return {
      expected,
      colors: fills.map((p) => p.getAttribute('fill')).sort(),
      opaque: fills.every((p) => p.getAttribute('opacity') === '1'),
      shapes: hits.map((h) => itemMarker(h.row.vowelKey)),
      faded: paths('path[opacity="0.15"][stroke="none"]').length,
      leaked:
        svg.documentElement.innerHTML.includes(focusedSpeakerKey) ||
        JSON.stringify(exportRows()).includes(focusedSpeakerKey),
    };
  });
  assert.deepEqual(marks.colors, marks.expected);
  assert.equal(marks.opaque, true);
  assert.equal(marks.faded, 36);
  assert.equal(marks.leaked, false);
  assert(new Set(marks.shapes).size > 1);
  await t.click('#nextSpeaker');
  assert.deepEqual(await selected(), Array(4).fill('2'));
  await t.click('#prevSpeaker');
  assert.deepEqual(await selected(), Array(4).fill('1'));
  await t.click('#fullscreenBtn');
  await t.waitForFunction(() => document.fullscreenElement === $('teacherChart'));
  await t.selectOption('#speakerSelect', { label: 'ID 10' });
  assert(await t.isDisabled('#nextSpeaker'));
  await t.click('#prevSpeaker');
  assert.deepEqual(await selected(), Array(4).fill('9'));
  await assertView(t, 'speaker-fullscreen');
  await t.click('#fullscreenExitBtn');
  await t.waitForFunction(() => !document.fullscreenElement);
  await t.click('#allSpeakers');
  assert.deepEqual(await selected(), []);
  assert.deepEqual(await invariant(), before);
  await tablet.selectOption('#speakerSelect', { label: 'ID 3' });
  await assertView(tablet, 'speaker-tablet');
  await tablet.setViewportSize({ width: 390, height: 844 });
  await tablet.click('#nextSpeaker');
  await assertView(tablet, 'speaker-phone');
  await tablet.setViewportSize({ width: 820, height: 1180 });
  await tablet.click('#allSpeakers');
  await t.click('#f1f2LangToggle');
  await t.click('#statusPanel');
  await t.waitForSelector('#speakerRowHint:text("Select a row")');
  assert.equal(await t.locator('.speaker-id').first().getAttribute('title'), 'Highlight on chart');
  await t.keyboard.press('Escape');
  assert(await t.evaluate(() => document.activeElement === $('statusPanel')));
  await t.click('#f1f2LangToggle');
  await t.click('#statusPanel');
  await t.locator('.speaker-id').first().press('Enter');
  assert.deepEqual(await selected(), Array(4).fill('1'));
  // Resubmit with a duplicate ID. The selection stays with the same submission.
  const key = await t.evaluate(() => focusedSpeakerKey);
  await submit(s, '2', 'male', [324, 2311]);
  await t.waitForFunction(() => speakerChoices.filter((r) => r.id === '2').length === 2);
  assert.equal(await t.evaluate(() => focusedSpeakerKey), key);
  assert.deepEqual(await selected(), Array(4).fill('2'));
  assert(
    await t.evaluate(() => pointHitMaps.get($('teacherCanvas')).some((h) => h.focused && h.row.f1 === 324))
  );
  await t.click('#allSpeakers');
  await t.click('#analysisToggle');
  await t.fill('#highlightId', '2');
  assert.deepEqual(await selected(), []);
  assert((await t.innerText('#highlightHint')).includes('同じID'));
  await t.selectOption('#speakerSelect', { label: 'ID 2 (1/2)' });
  assert.deepEqual(await selected(), Array(4).fill('2'));
  const first = await t.evaluate(() => focusedSpeakerKey);
  await t.click('#nextSpeaker');
  assert.deepEqual(await selected(), Array(4).fill('2'));
  assert.notEqual(await t.evaluate(() => focusedSpeakerKey), first);
  await submit(s, '1', 'male', [303, 2400]);
  await t.waitForFunction(() => speakerChoices[0]?.id === '1');
  await t.fill('#highlightId', '3');
  assert.deepEqual(await selected(), Array(4).fill('3'));
  await t.uncheck('#showPoints');
  assert.deepEqual(await selected(), Array(4).fill('3'));
  await t.click('#allSpeakers');
  assert(await t.evaluate(() => !pointHitMaps.get($('teacherCanvas')).some((h) => h.kind === 'point')));
  await t.check('#showPoints');
  await t.click('#hideAnalysis');
  await t.selectOption('#speakerSelect', { label: 'ID 1' });
  await t.selectOption('#sexFilter', 'female');
  assert.deepEqual(await selected(), []);
  assert.equal(await t.locator('#speakerSelect option').count(), 6);
  await t.selectOption('#sexFilter', 'all');
  assert.deepEqual(await selected(), []);
  console.log(
    'Speaker row, keyboard, 1–10 order, fullscreen, tablet, phone, isolation, duplicate IDs, filters and SVG'
  );
}

async function run(b) {
  let t = await page(b);
  await t.goto(site);
  assert.equal(await t.title(), 'F1–F2 Classroom v1.4.0');
  assert(await t.isVisible('#home'));
  assert(!(await t.isVisible('#teacherView')));
  assert.equal(await t.evaluate(() => B1_FIREBASE_CONFIG.projectId), 'demo-classroom');
  await translation(t, 'home');
  await t.click('#createClass');
  for (const n of [0, 1, 2]) await t.locator('.presetRow .link').nth(n).click();
  assert.equal(await t.locator('.itemRow').count(), 16);
  await t.click('#setsToggle');
  await t.fill('#customSetName', '教師');
  await t.click('#saveCustomSetBtn');
  await t.click('#editor [data-close]');
  await t.click('#createClass');
  await t.click('#setsToggle');
  await t.selectOption('#savedSetSelect', '0');
  await t.click('#loadCustomSetBtn');
  assert.equal(await t.locator('.itemRow').count(), 16);
  await t.click('#deleteCustomSetBtn');
  await t.click('#editor [data-close]');
  console.log('All three presets, custom set save / load / delete');
  await t.click('#createClass');
  await t.click('#saveItems');
  assert(await t.isVisible('#editError'));
  await t.fill('#sessionName', 'English Phonetics 12/18');
  await t.click('#saveItems');
  assert.match(await t.innerText('#editError'), /追加/);
  await t.getByText('/iː/', { exact: true }).click();
  await input(t, 0, 'exampleWord', 'sheep');
  await t.getByText('/ɪ/', { exact: true }).click();
  await input(t, 1, 'exampleWord', 'ship');
  await t.locator('.grip').first().dragTo(t.locator('.itemRow').last());
  assert.equal(await t.locator('[data-field=exampleWord]').first().inputValue(), 'ship');
  await input(t, 1, 'modelF1', 300);
  await t.click('#saveItems');
  assert.match(await t.innerText('#editError'), /モデル/);
  await input(t, 1, 'modelF2', 2400);
  await translation(t, 'editor');
  await t.click('#saveItems');
  await t.waitForSelector('#teacherView');
  const sid = new URL(t.url()).searchParams.get('session');
  assert(sid);
  const history = await t.evaluate(() => stored(currentSession));
  for (const k of [
    'sessionId',
    'sessionName',
    'token',
    'hostUrl',
    'participantUrl',
    'createdAt',
    'lastOpenedAt',
    'status',
  ])
    assert(history[k]);
  await translation(t, 'teacher');
  await t.click('#inviteBtn');
  await t.waitForSelector('#qrcode img:visible');
  const url = await t.inputValue('#studentUrl');
  assert.equal(url, history.participantUrl);
  assert.equal(await t.getAttribute('#qrcode', 'title'), url);
  assert(!url.includes('host'));
  assert(!url.includes(history.token));
  assert(!(await t.inputValue('#hostUrl')));
  await t.click('#copyUrlBtn');
  assert.equal(await t.evaluate(() => navigator.clipboard.readText()), url);
  await assertView(t, 'qr');
  await translation(t, 'invite');
  await t.click('#invite [data-close]');
  const [preview] = await Promise.all([t.context().waitForEvent('page'), t.click('#openStudentBtn')]);
  await preview.waitForSelector('#hostBack:visible', { timeout: 6000 });
  assert.equal(preview.url(), url);
  await preview.close();
  const s = await page(b, 390, 844);
  await s.goto(url);
  await s.waitForSelector('#studentView');
  assert.deepEqual(await s.locator('.measure b').allInnerTexts(), ['ship', 'sheep']);
  assert(!(await s.isVisible('#hostBack')));
  assert(!(await s.inputValue('#hostUrl')));
  await s.click('#submitBtn');
  assert.match(await s.innerText('#studentStatus'), /ID/);
  await submit(s, '1', 'male', [430, 2020, 303, 2400]);
  await t.waitForFunction(() => $('participantCount').textContent === '1');
  assert.equal(await s.locator('.measure.done').count(), 2);
  assert.match(await t.innerText('#summaryBody'), /303\s+2400/);
  const hits = () => t.evaluate(() => pointHitMaps.get($('teacherCanvas')).map((h) => h.kind));
  assert((await hits()).includes('model') && (await hits()).includes('mean'));
  await t.uncheck('#showModel');
  assert(!(await hits()).includes('model'));
  await t.check('#showModel');
  await assertView(s, 'phone');
  await translation(s, 'student');
  const access = await s.evaluate(async () => {
    const r = firebase.database().ref('sessions/' + currentSession);
    const reject = async (fn) => {
      try {
        await fn();
        return false;
      } catch (e) {
        return /permission.denied/i.test(e.code || e.message);
      }
    };
    return Promise.all([
      reject(() => r.child('private').get()),
      reject(() => r.child('privateRoster').get()),
      reject(() => r.child('settings').set({ denied: true })),
      reject(() => r.child('meta/active').set(false)),
      reject(() => r.child('private/recoveryKey').set('invalid')),
      reject(() => r.child('publicPoints/not-me').set({ bad: true })),
      reject(() => r.child('private/ownerUid').set(firebase.auth().currentUser.uid)),
    ]);
  });
  assert(access.every(Boolean));
  console.log('A/E: create, drag, validation, models, invite, clipboard, preview, submit, student permissions');
  await s.locator('.pair input').nth(1).fill('2111');
  await t.click('#editItems');
  for (const word of ['beat', 'seat']) {
    await t.click('#freeItem');
    const n = (await t.locator('.itemRow').count()) - 1;
    await input(t, n, 'phoneme', '/i/');
    await input(t, n, 'exampleWord', word);
  }
  await t.locator('.itemRow').first().locator('[title=下へ]').click();
  await input(t, 0, 'exampleWord', 'sheep2');
  await t.click('#saveItems');
  await t.waitForSelector('#editor', { state: 'hidden' });
  await s.waitForFunction(() => document.querySelectorAll('.measure').length === 4);
  assert.deepEqual(await s.locator('.measure b').allInnerTexts(), ['sheep2', 'ship', 'beat', 'seat']);
  assert.equal(await s.locator('.pair input').nth(3).inputValue(), '2111');
  const items = await s.evaluate(() => settings.measurementItems);
  assert(
    items[2].itemId !== items[3].itemId && items[2].color === items[3].color && items[2].marker !== items[3].marker
  );
  await submit(s, '1', 'male', [303, 2400, 430, 2111, 315, 2499, 345, 2320]);
  await t.waitForFunction(() => snapshot.data.length === 4 && snapshot.data.some((r) => r.f1 === 345));
  assert.deepEqual(
    await t.evaluate(() =>
      settings.measurementItems.slice(2).map((i) => snapshot.data.find((r) => r.vowelKey === i.itemId).f1)
    ),
    [315, 345]
  );
  await t.click('#editItems');
  await t.getByText('/a/', { exact: true }).click();
  await t.click('#saveItems');
  await s.waitForFunction(() => document.querySelectorAll('.measure').length === 5);
  await t.click('#editItems');
  await t.locator('.itemRow').last().locator('[title=削除]').click();
  await t.click('#saveItems');
  await s.waitForFunction(() => document.querySelectorAll('.measure').length === 4);
  assert.equal(await s.locator('.pair input').nth(7).inputValue(), '2320');
  console.log('B: duplicate phoneme, item identity, marker, draft, add, rename, arrow reorder and remove');
  const original = t.context();
  await t.close();
  t = monitor(await original.newPage());
  await t.goto(site);
  await translation(t, 'history');
  await t.click('.openClass');
  await t.waitForSelector('#teacherView');
  assert.equal(await t.innerText('#topStat'), 'English Phonetics 12/18');
  await t.click('#management');
  await translation(t, 'management');
  await t.click('[data-reveal=hostUrl]');
  assert.equal(await t.getAttribute('#hostUrl', 'type'), 'text');
  await t.click('[data-reveal=recoveryKey]');
  assert.equal(await t.getAttribute('#recoveryKey', 'type'), 'text');
  await t.click('#copyHost');
  const hostURL = await t.inputValue('#hostUrl');
  assert.equal(await t.evaluate(() => navigator.clipboard.readText()), hostURL);
  const oldKey = await t.inputValue('#recoveryKey');
  assert(oldKey);
  await t.click('#manage [data-close]');
  const tablet = await page(b, 820, 1180);
  await tablet.goto(hostURL);
  await tablet.waitForSelector('#teacherView');
  assert(!tablet.url().includes('host='));
  assert(await tablet.evaluate(() => !!stored(currentSession)));
  await assertView(tablet, 'tablet');
  await tablet.click('#editItems');
  await assertView(tablet, 'tablet-items');
  await tablet.click('#editor [data-close]');
  await tablet.click('#classSettings');
  await translation(tablet, 'settings');
  await tablet.fill('#rename', '授業設定QA');
  await tablet.uncheck('#shareModels');
  await tablet.click('#saveClass');
  await s.waitForFunction(() => $('studentSessionName').textContent === '授業設定QA');
  await t.waitForFunction(() => $('topStat').textContent === '授業設定QA');
  await s.waitForFunction(() => !settings.shareModels);
  assert(!(await s.evaluate(() => pointHitMaps.get($('studentCanvas')).some((h) => h.kind === 'model'))));
  await tablet.click('#classSettings');
  await tablet.check('#shareModels');
  await tablet.click('#saveClass');
  await s.waitForFunction(() => settings.shareModels);
  console.log('C/D: tab recovery, host URL, tablet history, two active host contexts, class settings');
  // Independent anonymous users and non-collinear offsets for both distribution ellipses.
  for (let j = 1; j < 10; j++) {
    const other = await page(b, 390, 844);
    if (j === 1) {
      await other.goto(site);
      await other.fill('#studentJoinCode', sid);
      await other.click('#studentJoinBtn');
    } else await other.goto(url);
    await other.waitForSelector('#studentView');
    const sex = j < 5 ? 'male' : 'female',
      offset = sex === 'male' ? 0 : 80;
    const values = [
      300 + j * 4 + offset,
      2400 - j * j * 2,
      420 + j * 7 + offset,
      1950 + j * j * 4,
      310 + j * 6 + offset,
      2320 + j * j,
      380 + j * 3 + offset,
      2180 + j * j * 3,
    ];
    await submit(other, String(j + 1), sex, values);
    await other.context().close();
  }
  await s.waitForFunction(() => snapshot.participantCount === 10);
  await s.evaluate(() => {
    window.ellipses = [];
    const draw = drawEllipse;
    drawEllipse = (...a) => {
      window.ellipses.push([a[1].length, a[5]]);
      return draw(...a);
    };
  });
  for (const [group, total] of [
    ['all', 40],
    ['male', 4],
    ['female', 4],
    ['both', 8],
  ]) {
    await s.evaluate(() => (window.ellipses = []));
    await s.click('[data-group=' + group + ']');
    const state = await s.evaluate(() => ({
      hits: pointHitMaps.get($('studentCanvas')).map((h) => h.kind),
      ellipses: window.ellipses,
    }));
    if (group === 'all') assert.equal(state.hits.filter((h) => h === 'point').length, total);
    else {
      assert(!state.hits.includes('point'));
      assert.equal(state.hits.filter((h) => h === 'group').length, total);
      assert.equal(state.ellipses.length, total);
      assert(state.ellipses.every(([n, type]) => n === 5 && type === 'distribution'));
      assert.equal((await s.innerText('#groupStats')).match(/n=5/g).length, total);
    }
  }
  await s.locator('#groups').scrollIntoViewIfNeeded();
  await s.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await assertView(s, 'comparison');
  await translation(s, 'groups');
  await t.waitForFunction(
    () => snapshot.participantCount === 10 && snapshot.data.every((d) => d.participantId)
  );
  await testSpeakerFocus(t, tablet, s);
  await t.selectOption('#sexFilter', 'both');
  await t.selectOption('#speakerSelect', { label: 'ID 1' });
  assert.deepEqual(
    await t.evaluate(() => {
      const h = pointHitMaps.get($('teacherCanvas'));
      const svg = buildSvgString();
      return [
        h.filter((x) => x.focused).length,
        h.filter((x) => x.kind === 'group').length,
        h.filter((x) => x.kind === 'model').length,
        document.querySelectorAll('#pairedSummary tbody tr').length,
        svg.includes('<path') && !svg.includes('NaN'),
      ];
    }),
    [4, 8, 1, 4, true]
  );
  await assertView(t, 'host-compare');
  await translation(t, 'host-compare');
  await t.click('#allSpeakers');
  console.log('Host comparison, group means, focus, model, summary and SVG');
  await t.selectOption('#sexFilter', 'female');
  assert.equal(await t.evaluate(() => filteredData().length), 20);
  await t.selectOption('#sexFilter', 'all');
  await t.click('#analysisToggle');
  await t.selectOption('#ellipseMode', 'both');
  await t.click('#ellipseEquationBtn');
  assert.equal(await t.locator('.equation-card').count(), 8);
  await t.click('#closeEllipseEquationBtn');
  await t.setInputFiles('#refFile', {
    name: 'reference.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from('language,vowel,f1,f2\nen,/iː/,315,2360\nen,/ɪ/,412,2025\nen,/i/,302,2500'),
  });
  await t.waitForFunction(() => referenceData.length === 4 && $('showReference').checked);
  await t.selectOption('#polygonSourceA', 'maleMean');
  await t.selectOption('#polygonSourceB', 'femaleMean');
  await t.check('#polygonCompareEnabled');
  await t.check('#showLegend');
  await t.selectOption('#graphStyle', 'high-visibility');
  await t.selectOption('#speakerSelect', { label: 'ID 1' });
  await translation(t, 'analysis');
  await t.click('#saveSettingsBtn');
  await s.waitForFunction(() => settings.graphStyle === 'high-visibility');
  assert((await download(t, 'exportPngBtn', 'png')).subarray(1, 4).toString() === 'PNG');
  const svg = (await download(t, 'exportSvgBtn', 'svg')).toString();
  assert(svg.includes('</svg>') && svg.includes('stroke-dasharray') && svg.includes('<path'));
  assert(svg.includes('選択中の話者') && svg.includes('stroke="#132b3d"'));
  assert(await s.evaluate(() => !focusedSpeakerKey && !('highlightId' in settings)));
  const csv = (await download(t, 'exportCsvBtn', 'csv')).toString();
  assert(
    csv.includes('beat') && csv.includes('seat') && csv.includes(',10,') && csv.split('\r\n').length === 41
  );
  assert((await download(t, 'exportXlsxBtn', 'xlsx')).subarray(0, 2).toString() === 'PK');
  console.log(
    'F/G: 10 IDs, all four distributions, counts, private roster, filters, equations, references, polygon, exports and languages'
  );
  await t.click('#management');
  await t.click('#rotate');
  await t.waitForSelector('#manageFeedback.success');
  const newUrl = await t.inputValue('#hostUrl'),
    newKey = await t.inputValue('#recoveryKey');
  assert(newUrl !== hostURL && newKey !== oldKey);
  await tablet.waitForSelector('#globalStatus.error');
  await tablet.goto(hostURL);
  await tablet.waitForSelector('#globalStatus.error');
  assert(!(await tablet.isVisible('#teacherView')));
  await tablet.click('#recoverBtn');
  await translation(tablet, 'recovery');
  await tablet.fill('#code', sid);
  await tablet.fill('#key', oldKey);
  await tablet.click('#recoverClass');
  await tablet.waitForSelector('#recoverError.error');
  await tablet.fill('#key', newKey);
  await tablet.click('#recoverClass');
  await tablet.waitForSelector('#teacherView');
  await t.click('#endClass');
  await s.waitForSelector('#submitBtn:disabled');
  await tablet.waitForSelector('#statusPill:not(.active)');
  assert(
    await s.evaluate(async () => {
      try {
        await firebase
          .database()
          .ref('sessions/' + currentSession + '/publicPoints/' + firebase.auth().currentUser.uid + '/sex')
          .set('female');
        return false;
      } catch (e) {
        return /permission.denied/i.test(e.code);
      }
    })
  );
  await t.goto(site);
  assert.equal(await t.innerText('.openClass'), '結果を見る');
  await t.click('.openClass');
  await t.waitForSelector('#teacherView');
  assert.equal(await t.inputValue('#speakerSelect'), '');
  await t.selectOption('#speakerSelect', { label: 'ID 4' });
  assert.equal(await t.inputValue('#highlightId'), '4');
  await t.click('#analysisToggle');
  assert.equal((await download(t, 'exportCsvBtn', 'csv')).toString().split('\r\n').length, 41);
  await t.click('#management');
  await t.click('#endClass');
  await s.waitForSelector('#submitBtn:enabled');
  await t.goto(site);
  await t.click('.remove');
  assert.equal(await t.locator('.historyRow').count(), 0);
  await t.goto(newUrl);
  await t.waitForSelector('#teacherView');
  await t.click('#editItems');
  await t.locator('.itemRow').last().locator('[title=削除]').click();
  await t.click('#saveItems');
  await t.waitForSelector('#editor', { state: 'hidden' });
  await t.waitForSelector('#warning.warning');
  await t.click('#analysisToggle');
  const removed = await downloadWithoutSave(t);
  assert(removed.includes('seat') && removed.split('\r\n').length === 41);
  await t.click('#analysisToggle');
  await t.setViewportSize({ width: 390, height: 844 });
  await assertView(t, 'host-phone');
  await t.click('#analysisToggle');
  await assertView(t, 'phone-analysis');
  await t.click('#editItems');
  await assertView(t, 'phone-editor');
  await t.click('#editor [data-close]');
  console.log('Rotation, invalid link/key rejection, recovery, close, export, reopen, remove and re-register');
  const legacy = await page(b);
  await legacy.goto(site);
  await legacy.evaluate(async () => {
    const app = firebase.initializeApp(B1_FIREBASE_CONFIG);
    const uid = (await app.auth().signInAnonymously()).user.uid;
    await app
      .database()
      .ref('sessions/OLDABC')
      .set({
        private: { ownerUid: uid, recoveryKey: 'ABCDEFGHJKLM' },
        meta: { sessionId: 'OLDABC', sessionName: 'Old', version: '1.2.0', active: false },
        settings: {
          selectedVowels: ['en:iː', 'en:ɪ', 'custom:en:xyz', 'unknown:foo'],
          customVowels: { 'custom:en:xyz': { language: 'en', label: '/i/', example: 'seat' } },
        },
        publicPoints: { example: { sex: 'male', records: { 'en:iː': { vowelKey: 'en:iː', f1: 300, f2: 2350 } } } },
        privateRoster: { example: { participantId: 'OLD123' } },
      });
  });
  await legacy.goto(site + '?role=teacher&session=OLDABC');
  await legacy.waitForSelector('#teacherView');
  assert.match(await legacy.innerText('#summaryBody'), /2350/);
  assert(await legacy.isVisible('#warning'));
  assert.deepEqual(
    await legacy.evaluate(() => [
      settings.measurementItems.length,
      settings.measurementItems[2].exampleWord,
      snapshot.data[0].participantId,
      raw.meta.active,
    ]),
    [4, 'seat', 'OLD123', false]
  );
  assert.deepEqual(errors, []);
  console.log(
    'Legacy owner, keys, selectedVowels, custom example, closed results and migration warning. No console errors.'
  );
}
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    args: ['--disable-dev-shm-usage'],
  });
  try {
    await run(b);
  } catch (e) {
    console.log('Page errors', errors.slice(0, 5));
    for (const c of b.contexts().slice(0, 3))
      for (const p of c.pages()) {
        console.log(
          (
            await p
              .locator(
                '#globalStatus,#studentStatus,#manageFeedback,#teacherStatus,#editError,#recoverError,#classError'
              )
              .allTextContents()
          ).filter(Boolean)
        );
      }
    throw e;
  } finally {
    await b.close();
  }
})();
