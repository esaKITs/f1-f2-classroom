/* esaKITs — F1–F2 Classroom, v1.4.1. Apache License 2.0. */
const palette = ['#0067ac', '#bc4700', '#007963', '#83479b', '#9e3767', '#866000', '#315197', '#3b7831'];
const symbols = { circle: '●', square: '■', triangle: '▲', diamond: '◆' };
const markerNames = Object.keys(symbols);
const validColor = (c) => /^#[0-9a-f]{6}$/i.test(c || '');
const validKey = (k) =>
  typeof k === 'string' && k && !/[.#$[\]/\u0000-\u001f]/.test(k) && !Object.hasOwn(Object.prototype, k);
const newId = () => 'm_' + crypto.randomUUID();
const normalizeSound = (s) =>
  String(s ?? '')
    .trim()
    .replace(/^\/+|\/+$/g, '')
    .trim();
const labelSound = (s) => (normalizeSound(s) ? '/' + normalizeSound(s) + '/' : '');
function nextColor(n) {
  if (n < palette.length) return palette[n];
  const angle = n * 2.39996;
  return (
    '#' +
    [0, 2, 4]
      .map((a) =>
        Math.round(98 + 83 * Math.cos(angle + a))
          .toString(16)
          .padStart(2, '0')
      )
      .join('')
  );
}
function styleItems(items) {
  const colors = new Map(),
    counts = new Map(),
    used = new Set();
  for (const i of items)
    if (validColor(i.color)) {
      colors.set(i.phoneme, i.color);
      used.add(i.color);
    }
  let n = 0;
  return items.map((i, order) => {
    if (!colors.has(i.phoneme)) {
      while (used.has(nextColor(n))) n++;
      colors.set(i.phoneme, nextColor(n));
      used.add(nextColor(n++));
    }
    const count = counts.get(i.phoneme) || 0;
    counts.set(i.phoneme, count + 1);
    const occupied = items.filter((x) => x.phoneme === i.phoneme && x !== i).map((x) => x.marker);
    const idx = (Array.from(colors.keys()).indexOf(i.phoneme) + count) % markerNames.length;
    let marker = markerNames[idx];
    if (occupied.includes(marker)) marker = markerNames.find((x) => !occupied.includes(x)) || marker;
    return {
      ...i,
      order,
      marker: Object.hasOwn(symbols, i.marker) ? i.marker : marker,
      color: validColor(i.color) ? i.color : colors.get(i.phoneme),
    };
  });
}
// Common values retain the original field names for existing classes and saved sets.
const modelGroups = {
  common: { prefix: 'model', label: '共通', name: '共通モデル' },
  male: { prefix: 'maleModel', label: '男性', name: '男性モデル' },
  female: { prefix: 'femaleModel', label: '女性', name: '女性モデル' },
};
const modelFields = (group) => [1, 2].map((n) => modelGroups[group].prefix + 'F' + n);
function modelValues(source) {
  const result = {};
  for (const group of Object.keys(modelGroups))
    for (const field of modelFields(group)) result[field] = source[field] ?? null;
  return result;
}
function hasModel(item, group) {
  const [f1, f2] = modelFields(group).map((k) => Number(item[k]));
  return f1 >= 100 && f1 <= 2500 && f2 >= 200 && f2 <= 6000;
}
function readItems(raw) {
  let warning = false;
  // Retain legacy keys verbatim. They are also the keys of existing RTDB records.
  const source = Array.isArray(raw.measurementItems)
    ? [...raw.measurementItems].sort((a, b) => a.order - b.order)
    : (raw.selectedVowels || []).map((key) => {
        const v = raw.customVowels?.[key] || BASE_VOWELS[key];
        if (!v) warning = true;
        return {
          itemId: key,
          language: v?.language || String(key).split(':')[0],
          phoneme: v?.label || String(key).split(':').pop(),
          exampleWord: v?.example || '',
          color: raw.vowelColors?.[key],
          marker: raw.languageShapes?.[v?.language],
        };
      });
  const ids = new Set(),
    items = [];
  for (const i of source) {
    if (!validKey(i?.itemId) || ids.has(i.itemId) || !normalizeSound(i.phoneme)) {
      warning = true;
      continue;
    }
    ids.add(i.itemId);
    items.push({
      itemId: i.itemId,
      language: i.language === 'ja' ? 'ja' : 'en',
      phoneme: labelSound(i.phoneme),
      exampleWord: String(i.exampleWord ?? i.itemLabel ?? ''),
      ...modelValues(i),
      color: i.color,
      marker: i.marker,
    });
  }
  return { items: styleItems(items), warning: warning || !items.length };
}
function pack(base, items) {
  const measurementItems = styleItems(items);
  const vowelColors = {},
    customVowels = { ...base.customVowels };
  for (const i of measurementItems) {
    vowelColors[i.itemId] = i.color;
    customVowels[i.itemId] = { label: i.phoneme, example: i.exampleWord, language: i.language, group: 'custom' };
  }
  return {
    ...base,
    measurementItems,
    selectedVowels: measurementItems.map((i) => i.itemId),
    customVowels,
    vowelColors,
  };
}
function installItems(config) {
  const items = config.measurementItems;
  Object.assign(config, pack(config, items));
  VOWELS = Object.create(null);
  for (const i of items) {
    const repeated = items.filter((j) => j.phoneme === i.phoneme).length > 1;
    const suffix = repeated ? ' ' + (i.order + 1) : '';
    VOWELS[i.itemId] = {
      ...i,
      label: i.phoneme + suffix,
      example: i.exampleWord,
      full: i.phoneme + (i.exampleWord ? ' · ' + i.exampleWord : repeated ? suffix : ''),
    };
  }
}
function itemMarker(key) {
  const i = VOWELS[key];
  return (settings.colorMode === 'language' ? settings.languageShapes[i?.language] : i?.marker) || 'circle';
}
function drawLegend(id) {
  $(id).innerHTML = settings.measurementItems
    .map(
      (i) =>
        `<span class="legend-item" data-i18n-skip><strong style="color:${getColor(i.itemId)}">${symbols[itemMarker(i.itemId)]} ${i.order + 1}</strong> ${esc(VOWELS[i.itemId].full)}</span>`
    )
    .join('');
}
function renderVowelColorSettings() {
  const box = $('vowelColorSettings');
  box.replaceChildren();
  for (const i of settings.measurementItems) {
    const row = document.createElement('div');
    row.className = 'styleRow';
    row.innerHTML = `<span data-i18n-skip>${esc(VOWELS[i.itemId].full)}</span>
      <input type="color" aria-label="色" value="${i.color}"><select aria-label="形">${markerNames.map((m) => `<option value="${m}">${symbols[m]}</option>`).join('')}</select>`;
    row.querySelector('select').value = i.marker;
    row.onchange = () => {
      i.marker = row.querySelector('select').value;
      settings.vowelColors[i.itemId] = i.color = row.querySelector('input').value;
      VOWELS[i.itemId].marker = i.marker;
      settingsDirty = true;
      renderAll();
    };
    box.append(row);
  }
}
function parseReferenceCsv(text) {
  const lines = text
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .filter((x) => x.trim());
  const head = csvLine(lines.shift() || '').map((x) => x.trim().toLowerCase());
  if (!['vowel', 'f1', 'f2'].every((n) => head.includes(n))) throw Error('csv');
  const result = [];
  let skipped = false;
  for (const line of lines) {
    const row = csvLine(line),
      field = (n) => String(row[head.indexOf(n)] || '').trim();
    const phoneme = labelSound(field('vowel')),
      word = field('example') || field('exampleword');
    const lang = /^(ja|jp|japanese|日本語)$/i.test(field('language')) ? 'ja' : 'en';
    const f1 = Number(field('f1')),
      f2 = Number(field('f2'));
    const matched = settings.measurementItems.filter(
      (i) =>
        i.phoneme === phoneme &&
        (!field('language') || i.language === lang) &&
        (!word || word === i.exampleWord) &&
        (!field('itemid') || i.itemId === field('itemid'))
    );
    if (!matched.length || !(f1 >= 100 && f1 <= 2500 && f2 >= 200 && f2 <= 6000)) {
      skipped = true;
      continue;
    }
    for (const i of matched)
      result.push({
        participantId: 'reference',
        sex: 'unspecified',
        language: i.language,
        vowelKey: i.itemId,
        vowel: phoneme,
        f1,
        f2,
      });
  }
  if (!result.length) throw Error('csv');
  setStatus('teacherStatus', skipped ? '一致しない行や範囲外の行を除いて読み込みました。' : '', 'warning');
  return result;
}
// Selection follows the displayed group, independent of a participant's answer.
// No group model is inferred from a class mean or from the other group.
function modelLayer() {
  const items = settings.measurementItems;
  const view = role === 'student' ? studentGroup : $('sexFilter').value;
  const enabled = role === 'student' ? settings.shareModels : $('showModel').checked;
  const bySex = items.some((i) => hasModel(i, 'male') || hasModel(i, 'female'));
  const values = [];
  if (enabled) {
    for (const item of items) {
      const common = hasModel(item, 'common');
      const separate = ['male', 'female'].filter((key) => hasModel(item, key));
      const groups =
        common && (view === 'all' || !separate.length)
          ? ['common']
          : separate.filter((key) => view === 'all' || view === 'both' || key === view);
      for (const key of groups) {
        const [first, second] = modelFields(key);
        values.push({
          key,
          vowelKey: item.itemId,
          f1: Number(item[first]),
          f2: Number(item[second]),
        });
      }
    }
  }
  const symbols = { common: bySex ? '✦' : '★', male: '★', female: '☆' };
  const labels = Object.keys(modelGroups)
    .filter((key) => values.some((v) => v.key === key))
    .map((key) => symbols[key] + ' ' + F1F2_I18N.t(bySex ? modelGroups[key].name : 'モデル値'));
  const missing = enabled && bySex && !values.length;
  return { values, labels, symbols, bySex, missing };
}
function showModelKey(id, layer) {
  const box = $(id);
  box.replaceChildren();
  if (role === 'teacher') {
    $('modelSwitch').hidden = !layer.bySex && !settings.measurementItems.some((i) => hasModel(i, 'common'));
    $('modelSwitch').querySelector('.modelStar').hidden = layer.bySex;
  }
  if (layer.missing) {
    box.hidden = false;
    box.textContent = F1F2_I18N.t('この表示のモデル値は未設定です。');
    return;
  }
  box.hidden = !layer.labels.length || (role === 'teacher' && !layer.bySex);
  if (box.hidden) return;
  for (const label of layer.labels) {
    const entry = document.createElement('span');
    entry.textContent = label;
    box.append(entry);
  }
}
function drawModels(c, X, Y, L, R, T, B, hits, layer) {
  const size = c.canvas?.clientWidth < 540 ? 8.5 : 11;
  for (const row of layer.values) {
    const x = X(row.f2),
      y = Y(row.f1);
    if (x < L || x > R || y < T || y > B) continue;
    // Male is drawn first. If the two values coincide, nest the stars at the true coordinates.
    const previous =
      row.key === 'female' &&
      hits.find(
        (h) =>
          h.kind === 'model' &&
          h.row.vowelKey === row.vowelKey &&
          h.row.key === 'male' &&
          h.row.f1 === row.f1 &&
          h.row.f2 === row.f2
      );
    if (previous) {
      previous.name = '男性・女性モデル';
      drawStar(c, x, y, size * 1.32, getColor(row.vowelKey), '☆');
      drawStar(c, x, y, size * 0.65, getColor(row.vowelKey));
    } else drawStar(c, x, y, size, getColor(row.vowelKey), layer.symbols[row.key]);
    hits.push({
      kind: 'model',
      name: previous ? '男性・女性モデル' : layer.bySex ? modelGroups[row.key].name : 'モデル値',
      row,
      x,
      y,
    });
  }
}

let modelGroup = 'common';
function updateModelGroups() {
  $('modelEditor').hidden = !editing.length;
  for (const button of $('modelGroups').children) {
    const group = button.dataset.model;
    button.setAttribute('aria-pressed', String(group === modelGroup));
    const count = editing.filter((item) => hasModel(item, group)).length;
    button.querySelector('b').textContent = count;
  }
}
function selectModelGroup(group) {
  modelGroup = group;
  updateModelGroups();
  // Switch only these two fields. Keep phonemes, labels and the item order intact.
  for (const [j, row] of Array.from($('itemRows').children).entries()) {
    const item = editing[j];
    modelFields(group).forEach((field, index) => {
      const label = row.querySelectorAll('.modelField')[index];
      label.querySelector('span span').textContent = modelGroups[group].label;
      const input = label.querySelector('input');
      input.dataset.field = field;
      input.value = item[field] ?? '';
    });
  }
}
let editing = [],
  editingExisting = false,
  dragId = null,
  initialItems = '';
function showEditor(existing) {
  editingExisting = existing;
  editing = existing ? deepClone(settings.measurementItems) : [];
  initialItems = JSON.stringify(editing);
  modelGroup = Object.keys(modelGroups).find((key) => editing.some((i) => hasModel(i, key))) || 'common';
  $('editorTitle').textContent = existing ? '測定項目' : '新しい授業を作る';
  $('saveItems').textContent = existing ? '変更を保存' : '授業を開始';
  $('nameStep').hidden = $('second').hidden = existing;
  $('customSets').hidden = true;
  setStatus('editError', '');
  setStatus('setStatus', '');
  renderSavedSetOptions();
  listItems();
  $('editor').showModal();
  $('editor').querySelector('.modalContent').scrollTop = 0;
  if (!existing) $('sessionName').focus();
}
function appendItems(list) {
  const first = editing.length;
  editing = styleItems([
    ...editing,
    ...list.map((v) => ({
      itemId: newId(),
      language: v.language || 'en',
      phoneme: v.phoneme || v.label || '',
      exampleWord: v.exampleWord || '',
      ...modelValues(v),
      color: v.color,
      marker: v.marker,
    })),
  ]);
  listItems();
  const row = $('itemRows').children[first];
  if (row && list.length === 1) {
    const target = row.querySelector(
      editing[first].phoneme ? '[data-field="exampleWord"]' : '[data-field="phoneme"]'
    );
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'nearest' });
  }
}
function moveItem(from, to) {
  if (from < 0 || to < 0 || to >= editing.length || to === from) return;
  editing.splice(to, 0, editing.splice(from, 1)[0]);
  listItems();
  const row = $('itemRows').children[to];
  row.scrollIntoView({ block: 'nearest' });
  row.querySelector('button:not(:disabled)')?.focus({ preventScroll: true });
}
function listItems() {
  const rows = $('itemRows');
  $('emptyEditor').hidden = !!editing.length;
  $('itemCount').textContent = editing.length;
  updateModelGroups();
  rows.replaceChildren();
  for (const [j, i] of editing.entries()) {
    const row = document.createElement('div');
    row.className = 'itemRow';
    row.dataset.id = i.itemId;
    row.innerHTML = `<div class="ordinal"><span class="grip" title="ドラッグして移動" draggable="true">⠿</span>${j + 1}</div>
      <label><span>言語</span><select data-field="language"><option value="en">英語</option><option value="ja">日本語</option></select></label>
      <label><span>音素</span><input type="text" maxlength="24" placeholder="/i/" data-field="phoneme"></label>
      <label class="word"><span>語・項目</span><input type="text" maxlength="80" data-field="exampleWord"></label>
      ${modelFields(modelGroup)
        .map(
          (field, index) => `<label class="modelField">
        <span><span>${modelGroups[modelGroup].label}</span> F${index + 1} (Hz)</span>
        <input type="text" inputmode="decimal" maxlength="10" data-field="${field}"></label>`
        )
        .join('')}
      <div class="arrows"><button aria-label="上へ" title="上へ" ${j === 0 ? 'disabled' : ''}>↑</button><button aria-label="下へ" title="下へ" ${j === editing.length - 1 ? 'disabled' : ''}>↓</button><button aria-label="削除" title="削除">×</button></div>`;
    row.querySelectorAll('[data-field]').forEach((el) => {
      const field = el.dataset.field;
      el.value = i[field] ?? '';
      el.oninput = () => {
        i[el.dataset.field] = el.value;
        if (el.closest('.modelField')) updateModelGroups();
        setStatus('editError', '');
      };
    });
    const [up, down, remove] = row.querySelectorAll('button');
    up.onclick = () => moveItem(j, j - 1);
    down.onclick = () => moveItem(j, j + 1);
    remove.onclick = () => {
      editing.splice(j, 1);
      listItems();
    };
    row.ondragstart = (e) => {
      dragId = i.itemId;
      e.dataTransfer.setData('text/plain', dragId);
      e.dataTransfer.effectAllowed = 'move';
    };
    row.ondragend = () => {
      dragId = null;
      rows.querySelectorAll('.over').forEach((el) => el.classList.remove('over'));
    };
    row.ondragover = (e) => {
      if (dragId) {
        e.preventDefault();
        row.classList.add('over');
      }
    };
    row.ondragleave = () => row.classList.remove('over');
    row.ondrop = (e) => {
      if (!dragId) return;
      e.preventDefault();
      moveItem(
        editing.findIndex((x) => x.itemId === dragId),
        j
      );
      dragId = null;
      row.classList.remove('over');
    };
    rows.append(row);
  }
}
function validateItems() {
  if (!editing.length) throw Error('empty');
  return styleItems(
    editing.map((i, j) => {
      const phoneme = labelSound(i.phoneme);
      function invalid(field, msg) {
        $('itemRows').children[j].querySelector(`[data-field="${field}"]`).focus();
        throw Error(msg);
      }
      if (!phoneme) invalid('phoneme', 'phoneme');
      const models = {};
      for (const group of Object.keys(modelGroups)) {
        const [first, second] = modelFields(group);
        const f1 = String(i[first] ?? '').trim();
        const f2 = String(i[second] ?? '').trim();
        if ((f1 || f2) && !hasModel(i, group)) {
          selectModelGroup(group);
          invalid(Number(f1) >= 100 && Number(f1) <= 2500 ? second : first, 'models');
        }
        models[first] = f1 ? Number(f1) : null;
        models[second] = f2 ? Number(f2) : null;
      }
      const original = settings.measurementItems?.find((o) => o.itemId === i.itemId);
      const changed = !original || phoneme !== original.phoneme;
      return {
        ...i,
        phoneme,
        exampleWord: i.exampleWord.trim(),
        ...models,
        ...(changed ? { color: null, marker: null } : {}),
      };
    })
  );
}
function bindEditor() {
  for (const button of $('modelGroups').children) {
    button.onclick = () => {
      selectModelGroup(button.dataset.model);
      setStatus('editError', '');
    };
  }
  for (const [group, name] of Object.entries({
    ja: '日本語5母音',
    'en-short': '米国英語・短母音',
    'en-long': '米国英語・長母音',
  })) {
    const div = document.createElement('div');
    div.className = 'presetRow';
    div.innerHTML = `<b>${name}</b><div class="choices"></div><button class="link">すべて追加</button>`;
    const list = GROUPS[group].map((k) => BASE_VOWELS[k]);
    for (const v of list) {
      const button = document.createElement('button');
      button.textContent = v.label;
      button.onclick = () => appendItems([v]);
      div.querySelector('.choices').append(button);
    }
    div.querySelector('.link').onclick = () => appendItems(list);
    $('presets').append(div);
  }
  $('freeItem').onclick = () => appendItems([{}]);
  $('setsToggle').onclick = () => {
    $('customSets').hidden = !$('customSets').hidden;
  };
  $('saveCustomSetBtn').onclick = () => {
    try {
      const name = $('customSetName').value.trim();
      if (!name) throw Error('set');
      const sets = readCustomSets().filter((s) => s.name !== name);
      sets.push({ name, measurementItems: validateItems() });
      if (!writeCustomSets(sets)) throw Error('storage');
      renderSavedSetOptions();
      $('savedSetSelect').value = String(sets.length - 1);
      setStatus('setStatus', '保存しました。', 'success');
    } catch (e) {
      showError('editError', e);
    }
  };
  $('loadCustomSetBtn').onclick = () => {
    const entry = readCustomSets()[$('savedSetSelect').value];
    if (!entry) return setStatus('setStatus', '読み込むセットを選んでください。', 'warning');
    const { items, warning } = readItems(entry);
    if (warning) setStatus('setStatus', '読み替えられない項目があります。元のデータは残っています。', 'warning');
    appendItems(items);
  };
  $('deleteCustomSetBtn').onclick = () => {
    const sets = readCustomSets(),
      n = $('savedSetSelect').value;
    if (n !== '' && sets[n] && confirm('このセットを削除しますか？')) {
      sets.splice(Number(n), 1);
      writeCustomSets(sets);
      renderSavedSetOptions();
      $('savedSetSelect').value = '';
      setStatus('setStatus', '削除しました。', 'success');
    }
  };
}
