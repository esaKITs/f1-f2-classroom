/* esaKITs — F1–F2 Classroom, v1.3.1. Apache License 2.0. */
const errors = {
  code: '授業コードを確認してください。',
  missing: '授業が見つかりません。授業コードを確認してください。',
  host: 'このホストURLまたは再開用キーは無効です。最新のものを使用してください。',
  busy: '別の端末で処理中です。少し待ってからもう一度お試しください。',
  offline: '接続できません。通信環境を確認してもう一度お試しください。',
  closed: '授業は終了しました。送信はできません。',
  name: '授業名を入力してください。',
  empty: '測定項目を1つ以上追加してください。',
  phoneme: '音素を入力してください。',
  models: 'モデル値はF1（100～2500 Hz）とF2（200～6000 Hz）を両方入力するか、両方空欄にしてください。',
  values: 'F1（100～2500 Hz）とF2（200～6000 Hz）を両方入力してください。',
  id: 'IDを入力してください。',
  changed: '測定項目が変更されました。最新の項目を確認してください。',
  set: 'セット名を入力してください。',
  storage: '履歴を保存できません。セッション管理からホストURLを控えてください。',
  csv: '列名と測定項目に一致する行を確認してください。',
  copy: 'コピーできませんでした。表示された内容を選択してコピーしてください。',
};
function showError(where, e) {
  setStatus(where, errors[e.message] || errors.offline, 'error');
}
const db = ClassroomDB;
const historyPrefix = 'f1f2:host:';
const baseUrl = () => location.origin + location.pathname;
const joinUrl = (sid) => baseUrl() + '?role=student&session=' + encodeURIComponent(sid);
const returnUrl = (sid) => baseUrl() + '?role=teacher&session=' + encodeURIComponent(sid);
const privateUrl = (sid, token) => returnUrl(sid) + '#host=' + token;
const cleaned = (value) =>
  String(value || '')
    .trim()
    .toUpperCase();
const show = (el, yes) => $(el).classList.toggle('hidden', !yes);
let raw = {},
  hostGrant = null,
  stopWatch,
  rosterTimer,
  rotating = false,
  refreshGeneration = 0;
let lastSettings = '',
  migrationWarning = false;
function stored(sid) {
  try {
    return JSON.parse(localStorage.getItem(historyPrefix + sid));
  } catch {
    return null;
  }
}
function storeHistory(opened = false) {
  if (!hostGrant || role !== 'teacher') return;
  const meta = raw.meta,
    previous = stored(currentSession);
  if (!opened && (!previous || previous.token !== hostGrant.token)) return;
  const entry = {
    sessionId: currentSession,
    sessionName: meta.sessionName,
    token: hostGrant.token,
    hostUrl: privateUrl(currentSession, hostGrant.token),
    participantUrl: joinUrl(currentSession),
    createdAt: meta.createdAt || previous?.createdAt || new Date().toISOString(),
    lastOpenedAt: opened ? new Date().toISOString() : previous.lastOpenedAt,
    status: meta.active ? 'active' : 'closed',
    participantCount: snapshot.participantCount || 0,
  };
  try {
    localStorage.setItem(historyPrefix + currentSession, JSON.stringify(entry));
  } catch {
    showError('storageWarning', Error('storage'));
  }
}
function pill(el, active) {
  el.textContent = active ? '授業中' : '終了済み';
  el.classList.toggle('active', !!active);
}
function historyList(refresh = false) {
  const list = $('historyList');
  list.replaceChildren();
  let entries = [];
  try {
    entries = Object.keys(localStorage)
      .filter((k) => k.startsWith(historyPrefix))
      .map((k) => stored(k.slice(historyPrefix.length)))
      .filter((h) => h?.sessionId && h.token)
      .sort((a, b) => b.lastOpenedAt.localeCompare(a.lastOpenedAt));
  } catch {
    showError('globalStatus', Error('storage'));
  }
  if (!entries.length) {
    list.innerHTML =
      '<div class="empty"><b>まだ授業はありません</b><p>作成した授業はここから再び開けます。</p></div>';
    return;
  }
  for (const entry of entries) {
    const sid = entry.sessionId,
      section = document.createElement('section');
    section.className = 'historyRow';
    section.innerHTML = `<div class="historyInfo"><h3 data-i18n-skip></h3><div class="row"><span class="pill"></span>
      <span><span>参加者</span> <b class="headcount"></b></span><time></time></div></div>
      <button class="openClass"></button><button class="remove link" aria-label="履歴から削除" title="履歴から削除"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M9 6V3h6v3m-9 0 1 15h10l1-15M10 10v7m4-7v7"/></svg></button>`;
    function update(h) {
      const active = h.status === 'active';
      section.querySelector('h3').textContent = h.sessionName;
      pill(section.querySelector('.pill'), active);
      section.querySelector('.headcount').textContent = h.participantCount;
      section.querySelector('time').textContent = new Date(h.createdAt).toLocaleDateString(
        document.documentElement.lang
      );
      section.querySelector('.openClass').textContent = active ? 'ホスト画面を開く' : '結果を見る';
      section.querySelector('.openClass').classList.toggle('soft', active);
    }
    update(entry);
    section.querySelector('.openClass').onclick = () => location.assign(returnUrl(sid));
    section.querySelector('.remove').onclick = () => {
      if (
        !confirm(
          'このブラウザーの履歴から削除しますか？ 授業と提出データは残ります。再度開くにはホストURLか再開用キーが必要です。'
        )
      )
        return;
      localStorage.removeItem(historyPrefix + sid);
      historyList();
    };
    list.append(section);
    if (refresh)
      db.summary(sid, entry.status === 'active')
        .then((summary) => {
          if (!summary || !section.isConnected || currentSession) return;
          const { meta, count } = summary;
          const h = stored(sid);
          if (!h || !meta || h.token !== entry.token) return;
          const next = {
            ...h,
            participantCount: count ?? h.participantCount,
            sessionName: meta.sessionName,
            status: meta.active ? 'active' : 'closed',
          };
          if (JSON.stringify(h) !== JSON.stringify(next))
            localStorage.setItem(historyPrefix + sid, JSON.stringify(next));
          update(next);
        })
        .catch(() => {});
  }
}
function home() {
  clearSpeakerSelection();
  role = 'home';
  currentSession = '';
  hostGrant = null;
  stopWatch?.();
  clearTimeout(rosterTimer);
  show('home', true);
  show('teacherView', false);
  show('studentView', false);
  show('homeLink', false);
  setSyncStat('');
  history.replaceState(null, '', baseUrl());
  historyList(true);
}
function invalidate() {
  for (const d of document.querySelectorAll('dialog[open]')) d.close();
  closeInputStatus();
  closeEllipseEquationDialog();
  mask();
  home();
  showError('globalStatus', Error('host'));
}
function assemble() {
  const data = [],
    unknown = new Set();
  let count = 0;
  for (const [uid, p] of Object.entries(raw.points || {})) {
    if (!p?.records) continue;
    count++;
    const pid =
      role === 'teacher'
        ? String(raw.roster?.[uid]?.participantId || '')
        : uid === raw.uid
          ? $('studentId').value.trim()
          : '';
    for (const [id, r] of Object.entries(p.records)) {
      if (!r || typeof r !== 'object') {
        unknown.add(id);
        continue;
      }
      const key = String(r.itemId || r.vowelKey || id),
        v = VOWELS[key];
      if (!v || !Number.isFinite(Number(r.f1)) || !Number.isFinite(Number(r.f2))) unknown.add(key);
      data.push({
        itemId: key,
        vowelKey: key,
        vowel: v?.phoneme || r.vowel || key,
        exampleWord: v?.example ?? r.exampleWord ?? settings.customVowels?.[key]?.example ?? '',
        participantId: pid,
        // Distinguish submissions with the same classroom ID, only in the host view.
        speakerKey: role === 'teacher' ? uid : undefined,
        own: uid === raw.uid,
        language: v?.language || r.language || '',
        sex: p.sex || 'noanswer',
        f1: Number(r.f1),
        f2: Number(r.f2),
        timestamp: r.timestamp || p.updatedAt || '',
      });
    }
  }
  snapshot = {
    data,
    participantCount: count,
    dataPointCount: data.length,
    settings,
    sessionName: raw.meta.sessionName || '',
  };
  const warning = migrationWarning
    ? '読み替えられない項目があります。元のデータは残っています。'
    : unknown.size && role === 'teacher'
      ? '現在の項目に対応しない記録があります。グラフの対象外ですが、書き出しには含まれます。'
      : '';
  setStatus(role === 'teacher' ? 'warning' : 'studentWarning', warning, 'warning');
}
function renderSession() {
  if (!currentSession) return;
  const serial = JSON.stringify(raw.settings);
  if (serial !== lastSettings) {
    const { items, warning } = readItems(raw.settings);
    migrationWarning = warning;
    lastSettings = serial;
    settings = normalizeSettings(raw.settings);
    settings.measurementItems = items;
    installItems(settings);
    settingsDirty = false;
    if (role === 'teacher') applySettingsToUI();
    else studentInputs();
  }
  assemble();
  const active = raw.meta.active !== false;
  if (role === 'teacher') {
    pill($('statusPill'), active);
    for (const id of ['inviteBtn', 'openStudentBtn', 'editItems', 'classSettings', 'saveSettingsBtn'])
      $(id).hidden = !active;
    $('modelSwitch').hidden = !settings.measurementItems.some((i) => i.modelF1 && i.modelF2);
    if (!active) {
      $('invite').close();
      $('editor').close();
      $('settingsDialog').close();
    }
    updateEndButton();
    storeHistory();
  } else {
    $('studentSessionName').textContent = snapshot.sessionName;
    pill($('studentState'), active);
    $('submitBtn').disabled = !active;
    if (!active) showError('studentStatus', Error('closed'));
    else if ($('studentStatus').dataset.closed === 'yes') setStatus('studentStatus', '');
    $('studentStatus').dataset.closed = active ? 'no' : 'yes';
  }
  renderAll();
}
function queueRoster() {
  clearTimeout(rosterTimer);
  const sid = currentSession,
    rev = ++refreshGeneration;
  rosterTimer = setTimeout(async () => {
    if (!hostGrant) return;
    try {
      const roster = await db.roster(sid, hostGrant.token);
      if (rev !== refreshGeneration || sid !== currentSession) return;
      raw.roster = roster;
      assemble();
      renderAll();
    } catch (e) {
      if (e.message === 'host' && !rotating) invalidate();
      else if (currentSession) queueRoster();
    }
  }, 400);
}
async function enter(data, teacher) {
  stopWatch?.();
  clearTimeout(rosterTimer);
  const sid = data.meta.sessionId;
  clearSpeakerSelection();
  currentSession = sid;
  role = teacher ? 'teacher' : 'student';
  const { token, key, ...session } = data;
  hostGrant = teacher ? { token, key, grantId: data.meta.grantId } : null;
  raw = session;
  lastSettings = '';
  history.replaceState(null, '', teacher ? returnUrl(sid) : joinUrl(sid));
  setStatus('globalStatus', '');
  show('home', false);
  show('homeLink', true);
  show('teacherView', teacher);
  show('studentView', !teacher);
  $('editor').close();
  $('recover').close();
  $('key').value = '';
  renderSession();
  if (teacher) storeHistory(true);
  else {
    const h = stored(sid);
    $('hostBack').hidden = true;
    if (h) verifyReturn(h);
    loadOwnValues();
  }
  stopWatch = await db.watch(
    sid,
    teacher,
    (field, val) => {
      if (!currentSession || sid !== currentSession) return;
      if (field === 'meta' && val.grantId !== raw.meta.grantId) {
        if (teacher && !rotating && hostGrant?.grantId !== val.grantId) return invalidate();
        if (!teacher) {
          $('hostBack').hidden = true;
          const h = stored(sid);
          if (h) verifyReturn(h);
        }
      }
      if (JSON.stringify(raw[field]) === JSON.stringify(val)) return;
      raw[field] = val;
      if (teacher && field === 'points') queueRoster();
      renderSession();
      markSyncSuccess();
    },
    (connected) => {
      if (connected) markSyncSuccess();
      else markSyncFailure();
    }
  );
}
async function verifyReturn(h) {
  const sid = currentSession;
  const valid = await db.check(sid, h.token).catch(() => false);
  if (currentSession === sid && role === 'student' && valid && stored(sid)?.token === h.token) {
    $('hostBack').href = returnUrl(sid);
    $('hostBack').hidden = false;
  }
}
async function task(btn, where, fn) {
  if (btn.disabled) return;
  btn.disabled = true;
  setStatus(where, '');
  try {
    await fn();
  } catch (e) {
    showError(where, e);
    if (e.message === 'host' && role === 'teacher') invalidate();
  } finally {
    btn.disabled = btn.id === 'submitBtn' && raw.meta?.active === false;
  }
}
async function saveItems() {
  if (editingExisting && JSON.stringify(settings.measurementItems) !== initialItems) throw Error('changed');
  const name = $('sessionName').value.trim();
  if (!editingExisting && !name) {
    $('sessionName').focus();
    throw Error('name');
  }
  const items = validateItems();
  if (editingExisting) {
    const removed = settings.measurementItems.filter((i) => !items.some((j) => j.itemId === i.itemId));
    if (
      removed.some((i) => snapshot.data.some((d) => d.vowelKey === i.itemId)) &&
      !confirm('提出済みの項目を表示から外しますか？ 記録は書き出しに残ります。')
    )
      return;
    await change({ settings: pack(settings, items) });
    $('editor').close();
    setStatus('teacherStatus', '測定項目を保存しました。', 'success');
  } else {
    const config = pack({ ...deepClone(DEFAULT_SETTINGS), showLegend: false, shareModels: true }, items);
    setStatus('editError', '授業を作成しています…', 'info');
    const data = await db.create(name, config);
    await enter({ ...data, settings: config, points: {}, roster: {} }, true);
  }
}
async function change(patch) {
  if (role !== 'teacher' || !hostGrant) throw Error('host');
  if (
    patch.settings &&
    migrationWarning &&
    !confirm('読み替えられない項目があります。元の記録を残して設定を保存しますか？')
  )
    throw Error('changed');
  await db.update(currentSession, hostGrant.token, deepClone(patch));
  markSyncSuccess();
}
function syncSettingsIfSession() {
  // Preview analysis edits locally. Only the explicit apply action publishes them.
  settingsDirty = true;
}
function updateEndButton() {
  const active = raw.meta.active;
  $('endClass').textContent = active ? '授業を終了' : '送信受付を再開';
  $('endClass').className = active ? 'danger' : 'primary';
  $('endNote').textContent = active
    ? '終了すると学生の送信が止まります。結果の閲覧と書き出しは続けられます。'
    : '同じ参加者URLで学生の送信を再び受け付けます。';
}
function invite() {
  const url = joinUrl(currentSession);
  $('inviteName').textContent = raw.meta.sessionName;
  $('sessionCode').textContent = currentSession;
  $('studentUrl').value = url;
  setStatus('inviteFeedback', '');
  $('qrcode').replaceChildren();
  $('invite').showModal();
  try {
    new QRCode($('qrcode'), { text: url, width: 360, height: 360, correctLevel: QRCode.CorrectLevel.M });
  } catch {
    $('qrcode').textContent = 'QRコードを表示できません。参加者URLを共有してください。';
  }
}
function manage() {
  if (!hostGrant || role !== 'teacher') return;
  $('managedCode').textContent = currentSession;
  $('hostUrl').value = privateUrl(currentSession, hostGrant.token);
  $('recoveryKey').value = hostGrant.key;
  setStatus('manageFeedback', '');
  updateEndButton();
  if (!$('manage').open) $('manage').showModal();
}
function mask() {
  for (const b of document.querySelectorAll('[data-reveal]')) {
    const el = $(b.dataset.reveal);
    el.type = 'password';
    el.value = '';
    b.textContent = '表示する';
  }
}
function analysisPanel(open) {
  $('analysis').hidden = !open;
  document.querySelector('.teacher-workspace').classList.toggle('split', open);
  $('analysisToggle').setAttribute('aria-expanded', String(open));
  renderAll();
  if (open && innerWidth < 1010) $('analysis').scrollIntoView({ block: 'start' });
}
function bindHost() {
  $('createClass').onclick = () => showEditor(false);
  $('editItems').onclick = () => showEditor(true);
  $('saveItems').onclick = (e) => task(e.currentTarget, 'editError', saveItems);
  $('classSettings').onclick = () => {
    $('rename').value = raw.meta.sessionName;
    $('shareModels').checked = !!settings.shareModels;
    setStatus('classError', '');
    $('settingsDialog').showModal();
  };
  $('saveClass').onclick = (e) =>
    task(e.currentTarget, 'classError', async () => {
      const name = $('rename').value.trim();
      if (!name) throw Error('name');
      await change({ name, settings: { ...settings, shareModels: $('shareModels').checked } });
      $('settingsDialog').close();
    });
  $('saveSettingsBtn').onclick = (e) =>
    task(e.currentTarget, 'teacherStatus', async () => {
      readSettingsFromUI();
      await change({ settings });
      settingsDirty = false;
      renderTeacher();
      setStatus('teacherStatus', '設定を保存しました。', 'success');
    });
  $('analysisToggle').onclick = () => analysisPanel($('analysis').hidden);
  $('hideAnalysis').onclick = () => analysisPanel(false);
  $('showModel').onchange = renderAll;
  $('inviteBtn').onclick = invite;
  $('openStudentBtn').onclick = () => window.open(joinUrl(currentSession), '_blank', 'noopener,noreferrer');
  $('management').onclick = manage;
  $('recover').addEventListener('close', () => {
    $('key').value = '';
  });
  $('manage').addEventListener('close', mask);
  for (const b of document.querySelectorAll('[data-reveal]')) {
    b.onclick = () => {
      const field = $(b.dataset.reveal),
        visible = field.type === 'text';
      field.type = visible ? 'password' : 'text';
      b.textContent = visible ? '表示する' : '隠す';
      if (!visible) field.select();
    };
  }
  for (const [button, input] of [
    ['copyHost', 'hostUrl'],
    ['copyKey', 'recoveryKey'],
    ['copyUrlBtn', 'studentUrl'],
  ]) {
    const status = input === 'studentUrl' ? 'inviteFeedback' : 'manageFeedback';
    $(button).onclick = async () => {
      const value = $(input).value;
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        setStatus(status, 'コピーしました。', 'success');
      } catch {
        showError(status, Error('copy'));
      }
    };
  }
  $('rotate').onclick = (e) =>
    task(e.currentTarget, 'manageFeedback', async () => {
      if (
        !confirm('ホストURLと再開用キーを再発行しますか？ ほかの端末を含め、以前のURLとキーは使えなくなります。')
      )
        return;
      rotating = true;
      try {
        const next = await db.rotate(currentSession, hostGrant.token);
        hostGrant = next;
        raw.meta.grantId = next.grantId;
        mask();
        storeHistory(true);
        manage();
        setStatus('manageFeedback', '再発行しました。新しいURLをお使いください。', 'success');
      } finally {
        rotating = false;
      }
    });
  $('endClass').onclick = (e) =>
    task(e.currentTarget, 'manageFeedback', async () => {
      const active = raw.meta.active;
      if (!confirm(active ? '授業を終了し、学生の送信を停止しますか？' : '学生の送信受付を再開しますか？')) return;
      await change({ active: !active });
      $('manage').close();
      setStatus(
        'teacherStatus',
        active ? '授業を終了しました。結果は「詳細分析・書き出し」から保存できます。' : '送信受付を再開しました。',
        'success'
      );
    });
  $('recoverBtn').onclick = () => {
    setStatus('recoverError', '');
    $('recover').showModal();
  };
  $('recoverClass').onclick = (e) =>
    task(e.currentTarget, 'recoverError', async () => {
      if (!$('key').value.trim()) throw Error('host');
      await enter(await db.recover(cleaned($('code').value), $('key').value), true);
    });
}

const inputRows = new Map();
let studentGroup = 'all';
function readPair(i) {
  const row = inputRows.get(i.itemId),
    fields = row.querySelectorAll('input');
  const [a, b] = Array.from(fields, (x) => x.value.trim());
  const f1 = Number(a),
    f2 = Number(b);
  const complete = f1 >= 100 && f1 <= 2500 && f2 >= 200 && f2 <= 6000;
  return { row, fields, complete, empty: !a && !b, record: { ...i, vowelKey: i.itemId, f1, f2 } };
}
function markRow(i) {
  const { row, complete } = readPair(i);
  row.classList.toggle('done', complete);
  row.querySelector('small').textContent = complete ? '✓ 入力済み' : '';
}
function studentInputs() {
  const box = $('studentInputs');
  const focused = document.activeElement;
  // Reuse the actual input controls. Detached rows stay in memory until the page
  // closes, so an item that returns with the same ID also recovers its draft.
  let next = box.firstElementChild;
  for (const i of settings.measurementItems) {
    let row = inputRows.get(i.itemId);
    if (!row) {
      row = document.createElement('section');
      row.className = 'measure';
      row.dataset.id = i.itemId;
      row.innerHTML = `<div class="row"><strong data-i18n-skip></strong><b data-i18n-skip></b><small></small></div>
       <div class="pair">${[1, 2].map((n) => `<label>F${n} (Hz)<input type="text" inputmode="decimal" maxlength="10" autocomplete="off" data-hz="${n}"></label>`).join('')}</div>`;
      inputRows.set(i.itemId, row);
      row.oninput = () => {
        markRow(i);
        if (raw.meta.active) setStatus('studentStatus', '');
        renderStudent();
      };
    }
    row.querySelector('strong').textContent = `${i.order + 1}. ${i.phoneme}`;
    row.querySelector('b').textContent = i.exampleWord;
    row.style.setProperty('--tone', getColor(i.itemId));
    if (row !== next) box.insertBefore(row, next);
    next = row.nextElementSibling;
    markRow(i);
  }
  while (next) {
    const discard = next;
    next = next.nextElementSibling;
    discard.remove();
  }
  if (focused?.isConnected && box.contains(focused) && document.activeElement !== focused)
    focused.focus({ preventScroll: true });
}
function loadOwnValues() {
  const own = raw.points?.[raw.uid];
  if (!own) return;
  $('studentSex').value = own.sex || 'noanswer';
  for (const i of settings.measurementItems) {
    const row = readPair(i),
      r = own.records?.[i.itemId];
    if (!row.empty || !r) continue;
    row.fields[0].value = r.f1;
    row.fields[1].value = r.f2;
    markRow(i);
  }
  renderStudent();
}
async function submitStudent() {
  const id = $('studentId').value.trim();
  if (!id) {
    $('studentId').focus();
    throw Error('id');
  }
  const records = [];
  for (const i of settings.measurementItems) {
    const pair = readPair(i);
    if (pair.empty) continue;
    if (!pair.complete) {
      pair.fields[Number(pair.record.f1 >= 100 && pair.record.f1 <= 2500)].focus();
      throw Error('values');
    }
    records.push(pair.record);
  }
  if (!records.length) throw Error('values');
  setStatus('studentStatus', '送信中…', 'info');
  await db.submit(currentSession, id, $('studentSex').value, records);
  setStatus('studentStatus', records.length + '件を送信しました。', 'success');
  markSyncSuccess();
}
const sexGroups = [
  { sex: 'male', name: '男性平均', symbol: '●', shape: 'circle', dash: 'solid' },
  { sex: 'female', name: '女性平均', symbol: '▲', shape: 'triangle', dash: 'dashed' },
];
function drawGroups(c, groups, X, Y, hits) {
  for (const g of groups) {
    for (const [key, arr] of Object.entries(g.byItem)) {
      const color = getColor(key);
      drawEllipse(c, arr, X, Y, color, 'distribution', { lineStyle: g.dash, lineWidth: 2, fillAlpha: 0.065 });
      const mu = mean(arr),
        x = X(mu.f2),
        y = Y(mu.f1);
      drawMarker(c, x, y, g.shape, color, 1, 6);
      c.save();
      markerPath(c, x, y, g.shape, 6);
      c.strokeStyle = '#162e40';
      c.lineWidth = 1;
      c.stroke();
      c.restore();
      hits.push({
        kind: 'group',
        name: g.name,
        row: { vowelKey: key, f1: mu.f1, f2: mu.f2, n: arr.length },
        x,
        y,
      });
    }
  }
}
function renderStudent() {
  const official = filteredData(),
    id = $('studentId').value.trim();
  const options = { showGrid: settings.showGrid, ellipseMode: settings.ellipseMode };
  drawLegend('studentLegend');
  $('groupStats').replaceChildren();
  if (studentGroup === 'all') {
    let points = official.map((x) => ({ ...x, participantId: x.own ? id : '' }));
    if (id)
      for (const i of settings.measurementItems) {
        const pair = readPair(i);
        if (!pair.complete) continue;
        points = points.filter((x) => !(x.own && x.vowelKey === i.itemId));
        points.push({ ...pair.record, participantId: id });
      }
    drawChart($('studentCanvas'), points, id, {
      ...options,
      showPoints: true,
      showMean: true,
      aggregateData: official,
    });
    $('studentNote').textContent = '★ 自分　薄い記号は個々の測定値、大きな記号はクラス平均です。';
  } else {
    const groups = sexGroups
      .filter((g) => studentGroup === 'both' || studentGroup === g.sex)
      .map((g) => ({ ...g, byItem: groupByKey(official.filter((x) => x.sex === g.sex)) }));
    // Pass no individual points to the renderer or its hover map in group modes.
    drawChart($('studentCanvas'), [], '', { ...options, compare: groups, showPoints: false });
    $('studentNote').textContent =
      studentGroup === 'both'
        ? '● 男性平均（実線）　▲ 女性平均（破線）　95%分布楕円は各群5人以上で表示します。'
        : studentGroup === 'male'
          ? '● 男性平均　95%分布楕円は5人以上で表示します。'
          : '▲ 女性平均　95%分布楕円は5人以上で表示します。';
    $('groupStats').innerHTML =
      `<table class="table"><thead><tr><th>測定項目</th>${groups.map((g) => `<th><span>${g.name}</span><br>F1 / F2 (Hz)</th>`).join('')}</tr></thead><tbody>${settings.measurementItems
        .map(
          (i) => `<tr>
      <td data-i18n-skip>${i.order + 1}. ${esc(VOWELS[i.itemId].full)}</td>${groups
        .map((g) => {
          const rows = g.byItem[i.itemId] || [],
            m = mean(rows);
          return `<td>${m ? Math.round(m.f1) + ' / ' + Math.round(m.f2) : '—'}<br><small>n=${rows.length}</small></td>`;
        })
        .join('')}</tr>`
        )
        .join('')}</tbody></table>`;
  }
  if (settings.shareModels && settings.measurementItems.some((i) => i.modelF1 && i.modelF2)) {
    const label = document.createElement('span');
    label.textContent = '◇ モデル値';
    $('studentLegend').append(label);
  }
}
function bindStudents() {
  $('joinForm').onsubmit = (e) => {
    e.preventDefault();
    task($('studentJoinBtn'), 'globalStatus', async () => {
      const sid = cleaned($('studentJoinCode').value);
      await enter(await db.publicData(sid), false);
    });
  };
  $('studentId').oninput = () => renderStudent();
  $('submitBtn').onclick = (e) => task(e.currentTarget, 'studentStatus', submitStudent);
  for (const b of $('groups').children) {
    b.onclick = () => {
      studentGroup = b.dataset.group;
      for (const other of $('groups').children) other.setAttribute('aria-pressed', String(other === b));
      hidePointTooltip();
      renderStudent();
    };
  }
}
async function start() {
  const search = qparams(),
    sid = cleaned(search.get('session')),
    student = search.get('role') === 'student';
  const supplied = student
    ? null
    : (new URLSearchParams(location.hash.slice(1)).get('host') ?? search.get('host'));
  if (location.hash || search.has('host') || search.has('token'))
    history.replaceState(null, '', student ? joinUrl(sid) : returnUrl(sid));
  for (const top of document.querySelectorAll('dialog .modalTop')) {
    const b = document.createElement('button');
    b.className = 'dialogLang';
    b.dataset.i18nSkip = '';
    const label = () => {
      b.textContent = F1F2_I18N.language === 'en' ? '日本語' : 'EN';
      b.ariaLabel = F1F2_I18N.language === 'en' ? 'Switch to Japanese' : '英語に切り替え';
    };
    b.onclick = () => $('f1f2LangToggle').click();
    label();
    window.addEventListener('f1f2languagechange', label);
    top.insertBefore(b, top.lastElementChild);
  }
  bindEvents();
  bindWorkspaceResizing();
  bindEditor();
  bindHost();
  bindStudents();
  for (const b of document.querySelectorAll('[data-close]')) b.onclick = () => b.closest('dialog').close();
  window.addEventListener('resize', renderAll);
  window.addEventListener('storage', (e) => {
    if (!e.key?.startsWith(historyPrefix)) return;
    if (!currentSession) historyList();
    else if (role === 'student' && e.key === historyPrefix + currentSession) {
      const h = stored(currentSession);
      if (!h) $('hostBack').hidden = true;
      else if ($('hostBack').hidden) verifyReturn(h);
    }
  });
  window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    if (role === 'teacher') location.reload();
    else if (role === 'home') historyList(true);
  });
  if (!sid) {
    home();
    if (student) $('studentJoinCode').focus();
    return;
  }
  show('homeLink', true);
  setStatus('globalStatus', '授業を開いています…', 'info');
  try {
    if (student) {
      await enter(await db.publicData(sid), false);
      return;
    }
    const token = supplied ?? stored(sid)?.token;
    await enter(token != null ? await db.open(sid, token) : await db.recover(sid, ''), true);
  } catch (e) {
    home();
    showError('globalStatus', e);
  }
}
start();
