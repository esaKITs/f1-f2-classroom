/* esaKITs — F1–F2 Classroom. Copyright 2026 Tetsuya Esaki / esaKITs.
 * Apache License 2.0. v1.3.1 adds local speaker selection to host charts and image exports.
 */
const BASE_VOWELS = {
  'ja:i': { language: 'ja', label: '/i/', group: 'ja' },
  'ja:e': { language: 'ja', label: '/e/', group: 'ja' },
  'ja:a': { language: 'ja', label: '/a/', group: 'ja' },
  'ja:o': { language: 'ja', label: '/o/', group: 'ja' },
  'ja:u': { language: 'ja', label: '/u/', group: 'ja' },
  'en:ɪ': { language: 'en', label: '/ɪ/', group: 'en-short' },
  'en:ɛ': { language: 'en', label: '/ɛ/', group: 'en-short' },
  'en:æ': { language: 'en', label: '/æ/', group: 'en-short' },
  'en:ɑs': { language: 'en', label: '/ɑ/', group: 'en-short' },
  'en:ʌ': { language: 'en', label: '/ʌ/', group: 'en-short' },
  'en:ʊ': { language: 'en', label: '/ʊ/', group: 'en-short' },
  'en:iː': { language: 'en', label: '/iː/', group: 'en-long' },
  'en:ɑː': { language: 'en', label: '/ɑː/', group: 'en-long' },
  'en:ɒː': { language: 'en', label: '/ɒː/', group: 'en-long' },
  'en:uː': { language: 'en', label: '/uː/', group: 'en-long' },
  'en:ɚː': { language: 'en', label: '/ɚː/', group: 'en-long' },
};
let VOWELS = { ...BASE_VOWELS };
const GROUPS = {
  ja: ['ja:i', 'ja:e', 'ja:a', 'ja:o', 'ja:u'],
  'en-short': ['en:ɪ', 'en:ɛ', 'en:æ', 'en:ɑs', 'en:ʌ', 'en:ʊ'],
  'en-long': ['en:iː', 'en:ɑː', 'en:ɒː', 'en:uː', 'en:ɚː'],
};
const PRESET = { ja5: GROUPS.ja, 'en-short': GROUPS['en-short'], 'en-long': GROUPS['en-long'] };
const DEFAULT_COLORS = {
  'en:ɑs': '#dc2626',
  'en:iː': '#2563eb',
  'en:ɑː': '#dc2626',
  'en:ɒː': '#d97706',
  'en:uː': '#16a34a',
  'en:ɚː': '#9333ea',
  'ja:i': '#2563eb',
  'ja:e': '#7c3aed',
  'ja:a': '#ef4444',
  'ja:o': '#f59e0b',
  'ja:u': '#16a34a',
  'en:ɪ': '#0284c7',
  'en:ɛ': '#7c3aed',
  'en:æ': '#e11d48',
  'en:ʌ': '#be123c',
  'en:ʊ': '#22c55e',
  'en:i': '#2563eb',
  'en:ɑ': '#dc2626',
  'en:ɔ': '#d97706',
  'en:u': '#16a34a',
  'en:ɝ': '#9333ea',
};
let settings = {
  graphStyle: 'elegant',
  pointSize: 3.5,
  pointAlpha: 0.4,
  meanSize: 6.5,
  gridAlpha: 1,
  gridColor: '#e2e8f0',
  gridLineWidth: 1,
  tickColor: '#526071',
  tickAlpha: 1,
  f1TickStep: 200,
  f2TickStep: 500,
  phonemeBadgeStyle: 'badge',
  preset: 'ja5',
  selectedVowels: [...GROUPS.ja],
  customVowels: {},
  colorMode: 'vowel',
  languageShapes: { ja: 'circle', en: 'square' },
  vowelColors: { ...DEFAULT_COLORS },
  languageColors: { ja: '#2563eb', en: '#dc2626' },
  showPoints: true,
  showMean: true,
  showLegend: true,
  showGrid: true,
  valueLabelMode: 'off',
  valueLabelFields: 'both',
  connectMode: 'none',
  referenceArrows: false,
  meanLineColor: '#334155',
  meanLineStyle: 'solid',
  meanLineWidth: 2,
  highlightLineColor: '#2563eb',
  highlightLineStyle: 'dashed',
  highlightLineWidth: 2,
  referenceArrowColor: '#64748b',
  referenceArrowStyle: 'dotted',
  referenceArrowWidth: 1.5,
  meanMarkerFillMode: 'linked',
  meanMarkerFillColor: '#334155',
  meanMarkerOutline: true,
  meanMarkerOutlineColor: '#111827',
  meanMarkerOutlineWidth: 1.5,
  polygonCompareEnabled: false,
  polygonSourceA: 'visibleMean',
  polygonSourceB: 'referenceMean',
  polygonAStyle: { color: '#2563eb', lineStyle: 'solid', lineWidth: 2.5, fillAlpha: 0.1 },
  polygonBStyle: { color: '#dc2626', lineStyle: 'dashed', lineWidth: 2.5, fillAlpha: 0.1 },
  polygonShowVertices: true,
  polygonShowLabels: true,
  polygonVertexSize: 5,
  polygonConnectors: false,
  polygonConnectorColor: '#94a3b8',
  polygonConnectorStyle: 'dotted',
  polygonConnectorWidth: 1,
  legendPosition: 'bottom-left',
  ellipseMode: 'distribution',
  ellipseStyles: {
    distribution: { colorMode: 'linked', color: '#64748b', lineStyle: 'solid', lineWidth: 2, fillAlpha: 0.12 },
    confidence: { colorMode: 'linked', color: '#64748b', lineStyle: 'dashed', lineWidth: 2, fillAlpha: 0 },
  },
  phonemeFont: 'Yu Gothic, YuGothic, sans-serif',
  phonemeFontSize: 15,
  plotTitle: '',
  titleX: 0.5,
  titleY: 0.06,
  titleFont: 'Yu Gothic, YuGothic, sans-serif',
  titleFontSize: 18,
  tickFont: 'Yu Gothic, YuGothic, sans-serif',
  tickFontSize: 12,
  unitFont: 'Yu Gothic, YuGothic, sans-serif',
  unitFontSize: 13,
  f2LabelX: 0.5,
  f2LabelY: -0.07,
  f1LabelX: 1.06,
  f1LabelY: 0.5,
  f1Min: 200,
  f1Max: 1200,
  f2Min: 500,
  f2Max: 3500,
};
let snapshot = { data: [], participantCount: 0, dataPointCount: 0, sessionName: '', settings };
let pointHitMaps = new WeakMap();
let referenceData = [],
  currentSession = '',
  role = 'home',
  settingsDirty = false,
  pollFailures = 0,
  lastSyncAt = null;
const $ = (id) => document.getElementById(id);
function qparams() {
  return new URLSearchParams(location.search);
}
function esc(s) {
  return String(s ?? '').replace(
    /[&<>"']/g,
    (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]
  );
}
function setStatus(id, msg, type = '') {
  const el = $(id);
  if (!el) return;
  el.className = msg ? 'notice ' + (type || 'info') : '';
  el.textContent = msg || '';
}
function langName(x) {
  return x === 'ja' ? '日本語' : '英語';
}
function deepClone(x) {
  return JSON.parse(JSON.stringify(x));
}
const DEFAULT_SETTINGS = deepClone(settings);
function normalizeSettings(incoming) {
  const x = incoming && typeof incoming === 'object' ? incoming : {};
  const out = { ...deepClone(DEFAULT_SETTINGS), ...deepClone(x) };
  out.selectedVowels = Array.isArray(x.selectedVowels)
    ? [...x.selectedVowels]
    : [...DEFAULT_SETTINGS.selectedVowels];
  out.customVowels = { ...DEFAULT_SETTINGS.customVowels, ...(x.customVowels || {}) };
  out.languageShapes = { ...DEFAULT_SETTINGS.languageShapes, ...(x.languageShapes || {}) };
  out.vowelColors = { ...DEFAULT_SETTINGS.vowelColors, ...(x.vowelColors || {}) };
  out.languageColors = { ...DEFAULT_SETTINGS.languageColors, ...(x.languageColors || {}) };
  const xe = x.ellipseStyles || {};
  out.ellipseStyles = {
    distribution: { ...DEFAULT_SETTINGS.ellipseStyles.distribution, ...(xe.distribution || {}) },
    confidence: { ...DEFAULT_SETTINGS.ellipseStyles.confidence, ...(xe.confidence || {}) },
  };
  out.polygonAStyle = { ...DEFAULT_SETTINGS.polygonAStyle, ...(x.polygonAStyle || {}) };
  out.polygonBStyle = { ...DEFAULT_SETTINGS.polygonBStyle, ...(x.polygonBStyle || {}) };
  return out;
}
function setSyncStat(text, type = '') {
  const el = $('syncStat');
  if (!el) return;
  el.className = 'syncstat' + (type ? ' ' + type : '');
  el.textContent = text || '';
}
function syncTimeLabel(value) {
  const d = value ? new Date(value) : new Date();
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}
function markSyncSuccess(value) {
  pollFailures = 0;
  lastSyncAt = value || new Date().toISOString();
  setSyncStat('同期 ' + syncTimeLabel(lastSyncAt), 'ok');
}
function markSyncFailure() {
  pollFailures = Math.min(5, pollFailures + 1);
  setSyncStat('再接続中', 'warn');
}
function bindEvents() {
  $('graphStyle').addEventListener('change', () => applyGraphStyle($('graphStyle').value));
  [
    'valueLabelMode',
    'valueLabelFields',
    'connectMode',
    'polygonSourceA',
    'polygonSourceB',
    'meanLineStyle',
    'highlightLineStyle',
    'referenceArrowStyle',
    'meanMarkerFillMode',
    'polygonALineStyle',
    'polygonBLineStyle',
    'polygonConnectorStyle',
  ].forEach((id) =>
    $(id).addEventListener('change', () => {
      readComparisonSettingsFromUI();
      settingsDirty = true;
      renderAll();
      syncSettingsIfSession();
    })
  );
  [
    'referenceArrows',
    'polygonCompareEnabled',
    'polygonConnectors',
    'meanMarkerOutline',
    'polygonShowVertices',
    'polygonShowLabels',
  ].forEach((id) =>
    $(id).addEventListener('change', () => {
      readComparisonSettingsFromUI();
      settingsDirty = true;
      renderAll();
      syncSettingsIfSession();
    })
  );
  [
    'meanLineColor',
    'highlightLineColor',
    'referenceArrowColor',
    'meanMarkerFillColor',
    'meanMarkerOutlineColor',
    'polygonAColor',
    'polygonBColor',
    'polygonConnectorColor',
    'meanLineWidth',
    'highlightLineWidth',
    'referenceArrowWidth',
    'meanMarkerOutlineWidth',
    'polygonALineWidth',
    'polygonBLineWidth',
    'polygonVertexSize',
    'polygonConnectorWidth',
  ].forEach((id) =>
    $(id).addEventListener('change', () => {
      readComparisonSettingsFromUI();
      settingsDirty = true;
      renderAll();
      syncSettingsIfSession();
    })
  );
  ['polygonAFillAlpha', 'polygonBFillAlpha'].forEach((id) =>
    $(id).addEventListener('input', () => {
      readComparisonSettingsFromUI();
      settingsDirty = true;
      renderAll();
    })
  );
  $('exportPngBtn').addEventListener('click', exportPng);
  $('exportSvgBtn').addEventListener('click', exportSvg);
  $('copyChartBtn').addEventListener('click', copyChartToClipboard);
  $('ellipseEquationBtn').addEventListener('click', openEllipseEquationDialog);
  $('closeEllipseEquationBtn').addEventListener('click', closeEllipseEquationDialog);
  $('copyEllipseEquationsBtn').addEventListener('click', copyEllipseEquations);
  $('ellipseEquationDialog').addEventListener('click', (e) => {
    if (e.target === $('ellipseEquationDialog')) closeEllipseEquationDialog();
  });
  ['gridAlpha', 'gridLineWidth', 'tickAlpha'].forEach((id) =>
    $(id).addEventListener('input', () => {
      readGridTickSettingsFromUI();
      markGraphStyleCustom();
      settingsDirty = true;
      renderAll();
    })
  );
  ['gridColor', 'tickColor', 'f1TickStep', 'f2TickStep'].forEach((id) =>
    $(id).addEventListener('change', () => {
      readGridTickSettingsFromUI();
      markGraphStyleCustom();
      settingsDirty = true;
      renderAll();
      syncSettingsIfSession();
    })
  );
  ['pointSize', 'pointAlpha', 'meanSize', 'distributionFillAlpha'].forEach((id) =>
    $(id).addEventListener('input', () => {
      ensureEllipseStyles();
      settings.pointSize = Number($('pointSize').value);
      settings.pointAlpha = Number($('pointAlpha').value);
      settings.meanSize = Number($('meanSize').value);
      settings.ellipseStyles.distribution.fillAlpha = Number($('distributionFillAlpha').value);
      markGraphStyleCustom();
      applyGraphStyleToUI();
      updateEllipseStylePreviews();
      settingsDirty = true;
      renderAll();
    })
  );
  $('phonemeBadgeStyle').addEventListener('change', () => {
    settings.phonemeBadgeStyle = $('phonemeBadgeStyle').value;
    markGraphStyleCustom();
    settingsDirty = true;
    renderAll();
    syncSettingsIfSession();
  });

  [
    'colorMode',
    'shapeJa',
    'shapeEn',
    'langColorJa',
    'langColorEn',
    'legendPosition',
    'titleFont',
    'titleFontSize',
    'tickFont',
    'tickFontSize',
    'unitFont',
    'unitFontSize',
    'phonemeFont',
    'phonemeFontSize',
    'f1Min',
    'f1Max',
    'f2Min',
    'f2Max',
  ].forEach((id) =>
    $(id).addEventListener('change', () => {
      readSettingsFromUI();
      settingsDirty = true;
      renderAll();
    })
  );
  $('highlightId').addEventListener('input', () => {
    focusedSpeakerKey = '';
    renderAll();
  });
  ['sexFilter', 'showPoints', 'showMean', 'showReference', 'showLegend', 'showGrid'].forEach((id) =>
    $(id).addEventListener('change', () => {
      readSettingsFromUI();
      if (['showPoints', 'showMean', 'showLegend', 'showGrid'].includes(id)) settingsDirty = true;
      renderAll();
    })
  );
  $('ellipseMode').addEventListener('change', () => {
    settings.ellipseMode = $('ellipseMode').value;
    settingsDirty = true;
    renderAll();
  });
  $('exportCsvBtn').addEventListener('click', exportCsv);
  $('exportXlsxBtn').addEventListener('click', exportXlsx);
  $('refFile').addEventListener('change', loadReferenceFile);
  $('plotTitle').addEventListener('input', () => {
    settings.plotTitle = $('plotTitle').value;
    settingsDirty = true;
    renderAll();
  });
  $('resetTitlePositionBtn').addEventListener('click', () => {
    settings.titleX = 0.5;
    settings.titleY = 0.06;
    settings.f2LabelX = 0.5;
    settings.f2LabelY = -0.07;
    settings.f1LabelX = 1.06;
    settings.f1LabelY = 0.5;
    settingsDirty = true;
    renderAll();
  });
  $('resetStyleBtn').addEventListener('click', resetDisplayStyle);
  [
    'distributionColorMode',
    'distributionColor',
    'distributionLineStyle',
    'confidenceColorMode',
    'confidenceColor',
    'confidenceLineStyle',
  ].forEach((id) =>
    $(id).addEventListener('change', () => {
      readEllipseStylesFromUI();
      markGraphStyleCustom();
      updateEllipseStylePreviews();
      settingsDirty = true;
      renderAll();
      syncSettingsIfSession();
    })
  );
  ['distributionLineWidth', 'confidenceLineWidth'].forEach((id) =>
    $(id).addEventListener('input', () => {
      readEllipseStylesFromUI();
      markGraphStyleCustom();
      updateEllipseStylePreviews();
      settingsDirty = true;
      renderAll();
    })
  );
  $('ellipseInfoBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    $('ellipseInfoPopup').classList.toggle('hidden');
  });
  $('ellipseInfoCloseBtn').addEventListener('click', () => $('ellipseInfoPopup').classList.add('hidden'));
  document.addEventListener('click', (e) => {
    if (
      !$('ellipseInfoPopup').classList.contains('hidden') &&
      !$('ellipseInfoPopup').contains(e.target) &&
      e.target !== $('ellipseInfoBtn')
    )
      $('ellipseInfoPopup').classList.add('hidden');
  });
  $('fullscreenBtn').addEventListener('click', enterFullscreen);
  $('fullscreenExitBtn').addEventListener('click', exitFullscreen);
  document.addEventListener('fullscreenchange', () => {
    // Keep tooltips inside the fullscreen element.
    (document.fullscreenElement || document.body).append($('pointTooltip'));
    hidePointTooltip();
    renderAll();
  });
  $('speakerSelect').addEventListener('change', (e) =>
    selectSpeaker(speakerChoices[e.target.selectedIndex - 1])
  );
  $('prevSpeaker').addEventListener('click', () => stepSpeaker(-1));
  $('nextSpeaker').addEventListener('click', () => stepSpeaker(1));
  $('allSpeakers').addEventListener('click', () => {
    selectSpeaker(null);
    $('speakerSelect').focus({ preventScroll: true });
  });
  $('statusPanel').addEventListener('click', openInputStatus);
  $('statusDetailsBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    openInputStatus();
  });
  $('closeStatusDialogBtn').addEventListener('click', closeInputStatus);
  $('inputStatusDialog').addEventListener('click', (e) => {
    if (e.target === $('inputStatusDialog')) closeInputStatus();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('recordingDialog').open && !$('inputStatusDialog').classList.contains('hidden'))
      closeInputStatus();
  });
  bindTitleDragging();
}

function bindWorkspaceResizing() {
  const ws = document.querySelector('.teacher-workspace'),
    vr = $('workspaceResizer'),
    cr = $('chartResizer'),
    chart = $('teacherChartShell');
  if (vr && ws) {
    vr.addEventListener('pointerdown', (e) => {
      if (window.innerWidth <= 980) return;
      vr.classList.add('dragging');
      vr.setPointerCapture(e.pointerId);
    });
    vr.addEventListener('pointermove', (e) => {
      if (!vr.classList.contains('dragging')) return;
      const r = ws.getBoundingClientRect();
      let rail = r.right - e.clientX;
      rail = Math.max(320, Math.min(580, rail));
      ws.style.setProperty('--rail-width', rail + 'px');
      renderAll();
    });
    const end = () => vr.classList.remove('dragging');
    vr.addEventListener('pointerup', end);
    vr.addEventListener('pointercancel', end);
    vr.addEventListener('dblclick', () => {
      ws.style.setProperty('--rail-width', '400px');
      renderAll();
    });
  }
  if (cr && chart) {
    cr.addEventListener('pointerdown', (e) => {
      cr.classList.add('dragging');
      cr.setPointerCapture(e.pointerId);
    });
    cr.addEventListener('pointermove', (e) => {
      if (!cr.classList.contains('dragging')) return;
      const r = chart.getBoundingClientRect();
      let h = e.clientY - r.top;
      h = Math.max(360, Math.min(900, h));
      chart.style.height = h + 'px';
      renderAll();
    });
    const end = () => cr.classList.remove('dragging');
    cr.addEventListener('pointerup', end);
    cr.addEventListener('pointercancel', end);
    cr.addEventListener('dblclick', () => {
      chart.style.height = '650px';
      renderAll();
    });
  }
}

function applyGridTickSettingsToUI() {
  if (!$('gridColor')) return;
  $('gridColor').value = settings.gridColor || '#e2e8f0';
  $('gridAlpha').value = settings.gridAlpha ?? 1;
  $('gridAlphaValue').textContent = Math.round((settings.gridAlpha ?? 1) * 100) + '%';
  $('gridLineWidth').value = settings.gridLineWidth ?? 1;
  $('gridLineWidthValue').textContent = (settings.gridLineWidth ?? 1) + ' px';
  $('tickColor').value = settings.tickColor || '#526071';
  $('tickAlpha').value = settings.tickAlpha ?? 1;
  $('tickAlphaValue').textContent = Math.round((settings.tickAlpha ?? 1) * 100) + '%';
  $('f1TickStep').value = settings.f1TickStep || 200;
  $('f2TickStep').value = settings.f2TickStep || 500;
}
function readGridTickSettingsFromUI() {
  settings.gridColor = $('gridColor').value;
  settings.gridAlpha = Math.max(0, Math.min(1, Number($('gridAlpha').value)));
  settings.gridLineWidth = Math.max(0.5, Math.min(3, Number($('gridLineWidth').value) || 1));
  settings.tickColor = $('tickColor').value;
  settings.tickAlpha = Math.max(0.2, Math.min(1, Number($('tickAlpha').value)));
  settings.f1TickStep = Math.max(50, Math.min(500, Number($('f1TickStep').value) || 200));
  settings.f2TickStep = Math.max(100, Math.min(1000, Number($('f2TickStep').value) || 500));
  applyGridTickSettingsToUI();
}
function applyGraphStyle(name, markDirty = true) {
  settings.graphStyle = name;
  ensureEllipseStyles();
  if (name === 'elegant') {
    settings.pointSize = 3.5;
    settings.pointAlpha = 0.4;
    settings.meanSize = 6.5;
    settings.gridAlpha = 1;
    settings.gridColor = '#e2e8f0';
    settings.gridLineWidth = 1;
    settings.tickColor = '#526071';
    settings.tickAlpha = 1;
    settings.f1TickStep = 200;
    settings.f2TickStep = 500;
    settings.phonemeBadgeStyle = 'badge';
    settings.ellipseStyles.distribution.lineWidth = 2;
    settings.ellipseStyles.distribution.lineStyle = 'solid';
    settings.ellipseStyles.distribution.fillAlpha = 0.12;
    settings.ellipseStyles.confidence.lineWidth = 2;
    settings.ellipseStyles.confidence.lineStyle = 'dashed';
    settings.ellipseStyles.confidence.fillAlpha = 0;
  } else if (name === 'high-visibility') {
    settings.pointSize = 5;
    settings.pointAlpha = 0.78;
    settings.meanSize = 8;
    settings.gridAlpha = 1;
    settings.gridColor = '#cbd5e1';
    settings.gridLineWidth = 1.5;
    settings.tickColor = '#344054';
    settings.tickAlpha = 1;
    settings.f1TickStep = 200;
    settings.f2TickStep = 500;
    settings.phonemeBadgeStyle = 'badge';
    settings.ellipseStyles.distribution.lineWidth = 2.5;
    settings.ellipseStyles.distribution.lineStyle = 'solid';
    settings.ellipseStyles.distribution.fillAlpha = 0.18;
    settings.ellipseStyles.confidence.lineWidth = 3;
    settings.ellipseStyles.confidence.lineStyle = 'dashed';
    settings.ellipseStyles.confidence.fillAlpha = 0;
  } else if (name === 'simple') {
    settings.pointSize = 4;
    settings.pointAlpha = 0.58;
    settings.meanSize = 7;
    settings.gridAlpha = 0.55;
    settings.gridColor = '#e2e8f0';
    settings.gridLineWidth = 1;
    settings.tickColor = '#526071';
    settings.tickAlpha = 0.9;
    settings.f1TickStep = 200;
    settings.f2TickStep = 500;
    settings.phonemeBadgeStyle = 'text';
    settings.ellipseStyles.distribution.lineWidth = 1.5;
    settings.ellipseStyles.distribution.lineStyle = 'solid';
    settings.ellipseStyles.distribution.fillAlpha = 0;
    settings.ellipseStyles.confidence.lineWidth = 1.5;
    settings.ellipseStyles.confidence.lineStyle = 'dashed';
    settings.ellipseStyles.confidence.fillAlpha = 0;
  }
  if (markDirty) settingsDirty = true;
  applyGraphStyleToUI();
  applyEllipseStylesToUI();
  updateEllipseStylePreviews();
  renderAll();
  if (markDirty) syncSettingsIfSession();
}
function applyGraphStyleToUI() {
  if ($('graphStyle')) $('graphStyle').value = settings.graphStyle || 'elegant';
  if ($('pointSize')) {
    $('pointSize').value = settings.pointSize ?? 3.5;
    $('pointSizeValue').textContent = String(settings.pointSize ?? 3.5);
  }
  if ($('pointAlpha')) {
    $('pointAlpha').value = settings.pointAlpha ?? 0.4;
    $('pointAlphaValue').textContent = Math.round((settings.pointAlpha ?? 0.4) * 100) + '%';
  }
  if ($('meanSize')) {
    $('meanSize').value = settings.meanSize ?? 6.5;
    $('meanSizeValue').textContent = String(settings.meanSize ?? 6.5);
  }
  if ($('phonemeBadgeStyle')) $('phonemeBadgeStyle').value = settings.phonemeBadgeStyle || 'badge';
  if ($('distributionFillAlpha')) {
    $('distributionFillAlpha').value = settings.ellipseStyles?.distribution?.fillAlpha ?? 0.12;
    $('distributionFillAlphaValue').textContent =
      Math.round((settings.ellipseStyles?.distribution?.fillAlpha ?? 0.12) * 100) + '%';
  }
  applyGridTickSettingsToUI();
}
function markGraphStyleCustom() {
  settings.graphStyle = 'custom';
  if ($('graphStyle')) $('graphStyle').value = 'custom';
}

function resetDisplayStyle() {
  settings.colorMode = 'vowel';
  settings.languageShapes = { ja: 'circle', en: 'square' };
  settings.languageColors = { ja: '#2563eb', en: '#dc2626' };
  settings.measurementItems = styleItems(
    settings.measurementItems.map((i) => ({ ...i, color: null, marker: null }))
  );
  installItems(settings);
  settings.ellipseStyles = {
    distribution: { colorMode: 'linked', color: '#64748b', lineStyle: 'solid', lineWidth: 2, fillAlpha: 0.12 },
    confidence: { colorMode: 'linked', color: '#64748b', lineStyle: 'dashed', lineWidth: 2, fillAlpha: 0 },
  };
  settings.phonemeFont = 'Yu Gothic, YuGothic, sans-serif';
  settings.phonemeFontSize = 15;
  settingsDirty = true;
  applySettingsToUI();
  renderAll();
  syncSettingsIfSession();
}
function ensureEllipseStyles() {
  if (!settings.ellipseStyles) settings.ellipseStyles = {};
  if (!settings.ellipseStyles.distribution)
    settings.ellipseStyles.distribution = {
      colorMode: 'linked',
      color: '#64748b',
      lineStyle: 'solid',
      lineWidth: 2,
    };
  if (!settings.ellipseStyles.confidence)
    settings.ellipseStyles.confidence = {
      colorMode: 'linked',
      color: '#64748b',
      lineStyle: 'dashed',
      lineWidth: 2,
    };
}
function applyEllipseStylesToUI() {
  ensureEllipseStyles();
  ['distribution', 'confidence'].forEach((k) => {
    const x = settings.ellipseStyles[k];
    $(k + 'ColorMode').value = x.colorMode || 'linked';
    $(k + 'Color').value = x.color || '#64748b';
    $(k + 'Color').disabled = (x.colorMode || 'linked') === 'linked';
    $(k + 'LineStyle').value = x.lineStyle || (k === 'distribution' ? 'solid' : 'dashed');
    $(k + 'LineWidth').value = x.lineWidth || 2;
  });
}
function readEllipseStylesFromUI() {
  ensureEllipseStyles();
  ['distribution', 'confidence'].forEach((k) => {
    settings.ellipseStyles[k] = {
      colorMode: $(k + 'ColorMode').value,
      color: $(k + 'Color').value,
      lineStyle: $(k + 'LineStyle').value,
      lineWidth: Math.max(1, Math.min(5, Number($(k + 'LineWidth').value) || 2)),
      fillAlpha:
        k === 'distribution' ? Math.max(0, Math.min(0.3, Number($('distributionFillAlpha')?.value) || 0)) : 0,
    };
    $(k + 'Color').disabled = settings.ellipseStyles[k].colorMode === 'linked';
  });
}
function updateEllipseStylePreviews() {
  if ($('distributionFillAlphaValue'))
    $('distributionFillAlphaValue').textContent =
      Math.round((settings.ellipseStyles?.distribution?.fillAlpha ?? 0.12) * 100) + '%';
  ensureEllipseStyles();
  ['distribution', 'confidence'].forEach((k) => {
    const x = settings.ellipseStyles[k],
      p = $(k + 'LinePreview'),
      o = $(k + 'LineWidthValue');
    if (o) o.textContent = (Number(x.lineWidth) || 2) + ' px';
    if (p) {
      p.style.borderTopWidth = (Number(x.lineWidth) || 2) + 'px';
      p.style.borderTopStyle = x.lineStyle === 'dashed' ? 'dashed' : x.lineStyle === 'dotted' ? 'dotted' : 'solid';
      p.style.borderTopColor = x.colorMode === 'custom' ? x.color || '#475467' : '#475467';
    }
  });
}
function applySettingsToUI() {
  if (!settings.graphStyle) settings.graphStyle = 'elegant';
  if (settings.pointSize == null) settings.pointSize = 3.5;
  if (settings.pointAlpha == null) settings.pointAlpha = 0.4;
  if (settings.meanSize == null) settings.meanSize = 6.5;
  if (!settings.phonemeBadgeStyle) settings.phonemeBadgeStyle = 'badge';
  if (settings.gridAlpha == null) settings.gridAlpha = 1;
  if (!settings.gridColor) settings.gridColor = '#e2e8f0';
  if (settings.gridLineWidth == null) settings.gridLineWidth = 1;
  if (!settings.tickColor) settings.tickColor = '#526071';
  if (settings.tickAlpha == null) settings.tickAlpha = 1;
  if (!settings.f1TickStep) settings.f1TickStep = 200;
  if (!settings.f2TickStep) settings.f2TickStep = 500;
  ensureEllipseStyles();
  if (settings.ellipseStyles.distribution.fillAlpha == null) settings.ellipseStyles.distribution.fillAlpha = 0.12;
  if (!settings.valueLabelMode) settings.valueLabelMode = 'off';
  if (!settings.valueLabelFields) settings.valueLabelFields = 'both';
  if (!settings.connectMode) settings.connectMode = 'none';
  if (settings.referenceArrows == null) settings.referenceArrows = false;
  if (!settings.meanLineColor) settings.meanLineColor = '#334155';
  if (!settings.meanLineStyle) settings.meanLineStyle = 'solid';
  if (!settings.meanLineWidth) settings.meanLineWidth = 2;
  if (!settings.highlightLineColor) settings.highlightLineColor = '#2563eb';
  if (!settings.highlightLineStyle) settings.highlightLineStyle = 'dashed';
  if (!settings.highlightLineWidth) settings.highlightLineWidth = 2;
  if (!settings.referenceArrowColor) settings.referenceArrowColor = '#64748b';
  if (!settings.referenceArrowStyle) settings.referenceArrowStyle = 'dotted';
  if (!settings.referenceArrowWidth) settings.referenceArrowWidth = 1.5;
  if (!settings.meanMarkerFillMode) settings.meanMarkerFillMode = 'linked';
  if (!settings.meanMarkerFillColor) settings.meanMarkerFillColor = '#334155';
  if (settings.meanMarkerOutline == null) settings.meanMarkerOutline = true;
  if (!settings.meanMarkerOutlineColor) settings.meanMarkerOutlineColor = '#111827';
  if (!settings.meanMarkerOutlineWidth) settings.meanMarkerOutlineWidth = 1.5;
  if (settings.polygonCompareEnabled == null) settings.polygonCompareEnabled = false;
  if (!settings.polygonSourceA) settings.polygonSourceA = 'visibleMean';
  if (!settings.polygonSourceB) settings.polygonSourceB = 'referenceMean';
  settings.polygonAStyle = { ...DEFAULT_SETTINGS.polygonAStyle, ...(settings.polygonAStyle || {}) };
  settings.polygonBStyle = { ...DEFAULT_SETTINGS.polygonBStyle, ...(settings.polygonBStyle || {}) };
  if (settings.polygonShowVertices == null) settings.polygonShowVertices = true;
  if (settings.polygonShowLabels == null) settings.polygonShowLabels = true;
  if (!settings.polygonVertexSize) settings.polygonVertexSize = 5;
  if (settings.polygonConnectors == null) settings.polygonConnectors = false;
  if (!settings.polygonConnectorColor) settings.polygonConnectorColor = '#94a3b8';
  if (!settings.polygonConnectorStyle) settings.polygonConnectorStyle = 'dotted';
  if (!settings.polygonConnectorWidth) settings.polygonConnectorWidth = 1;

  $('colorMode').value = settings.colorMode;
  $('shapeJa').value = settings.languageShapes.ja;
  $('shapeEn').value = settings.languageShapes.en;
  $('langColorJa').value = settings.languageColors.ja;
  $('langColorEn').value = settings.languageColors.en;
  $('ellipseMode').value = settings.ellipseMode || 'distribution';
  $('showPoints').checked = settings.showPoints !== false;
  $('showMean').checked = settings.showMean !== false;
  $('showLegend').checked = settings.showLegend !== false;
  $('showGrid').checked = settings.showGrid !== false;
  $('legendPosition').value = settings.legendPosition || 'bottom-left';
  $('plotTitle').value = settings.plotTitle || '';
  $('titleFont').value = settings.titleFont || 'Yu Gothic, YuGothic, sans-serif';
  $('titleFontSize').value = settings.titleFontSize || 18;
  $('tickFont').value = settings.tickFont || 'Yu Gothic, YuGothic, sans-serif';
  $('tickFontSize').value = settings.tickFontSize || 12;
  $('unitFont').value = settings.unitFont || 'Yu Gothic, YuGothic, sans-serif';
  $('unitFontSize').value = settings.unitFontSize || 13;
  $('phonemeFont').value = settings.phonemeFont || 'Yu Gothic, YuGothic, sans-serif';
  $('phonemeFontSize').value = settings.phonemeFontSize || 15;
  $('f1Min').value = settings.f1Min;
  $('f1Max').value = settings.f1Max;
  $('f2Min').value = settings.f2Min;
  $('f2Max').value = settings.f2Max;
  applyComparisonSettingsToUI();
  renderVowelColorSettings();
  applyEllipseStylesToUI();
  applyGraphStyleToUI();
  applyGridTickSettingsToUI();
  updateEllipseStylePreviews();
}
function readSettingsFromUI() {
  readComparisonSettingsFromUI();
  settings.colorMode = $('colorMode').value;
  settings.ellipseMode = $('ellipseMode').value;
  settings.languageShapes = { ja: $('shapeJa').value, en: $('shapeEn').value };
  settings.languageColors = { ja: $('langColorJa').value, en: $('langColorEn').value };
  settings.showPoints = $('showPoints').checked;
  settings.showMean = $('showMean').checked;
  settings.showLegend = $('showLegend').checked;
  settings.showGrid = $('showGrid').checked;
  settings.legendPosition = $('legendPosition').value;
  settings.plotTitle = $('plotTitle').value;
  settings.titleFont = $('titleFont').value;
  settings.titleFontSize = Math.max(10, Math.min(48, Number($('titleFontSize').value) || 18));
  settings.tickFont = $('tickFont').value;
  settings.tickFontSize = Math.max(8, Math.min(32, Number($('tickFontSize').value) || 12));
  settings.unitFont = $('unitFont').value;
  settings.unitFontSize = Math.max(8, Math.min(32, Number($('unitFontSize').value) || 13));
  settings.phonemeFont = $('phonemeFont').value;
  settings.phonemeFontSize = Math.max(10, Math.min(32, Number($('phonemeFontSize').value) || 15));
  const a = Number($('f1Min').value),
    b = Number($('f1Max').value),
    c = Number($('f2Min').value),
    d = Number($('f2Max').value);
  if (Number.isFinite(a) && Number.isFinite(b) && a < b) {
    settings.f1Min = a;
    settings.f1Max = b;
  }
  if (Number.isFinite(c) && Number.isFinite(d) && c < d) {
    settings.f2Min = c;
    settings.f2Max = d;
  }
}
const CUSTOM_SET_STORAGE = 'b1-f1f2-custom-sets-v1';
function readCustomSets() {
  try {
    return JSON.parse(localStorage.getItem(CUSTOM_SET_STORAGE) || '[]');
  } catch (_) {
    return [];
  }
}
function writeCustomSets(x) {
  try {
    localStorage.setItem(CUSTOM_SET_STORAGE, JSON.stringify(x));
    return true;
  } catch (_) {
    return false;
  }
}
function renderSavedSetOptions() {
  const sel = $('savedSetSelect');
  if (!sel) return;
  const cur = sel.value;
  sel.innerHTML = '<option value="">保存済みセット</option>';
  readCustomSets().forEach((x, i) => {
    const o = document.createElement('option');
    o.value = String(i);
    o.dataset.i18nSkip = '';
    o.textContent = x.name;
    sel.appendChild(o);
  });
  if ([...sel.options].some((o) => o.value === cur)) sel.value = cur;
}
function applyComparisonSettingsToUI() {
  if (!$('valueLabelMode')) return;
  $('valueLabelMode').value = settings.valueLabelMode || 'off';
  $('valueLabelFields').value = settings.valueLabelFields || 'both';
  $('connectMode').value = settings.connectMode || 'none';
  $('referenceArrows').checked = !!settings.referenceArrows;
  $('meanLineColor').value = settings.meanLineColor || '#334155';
  $('meanLineStyle').value = settings.meanLineStyle || 'solid';
  $('meanLineWidth').value = settings.meanLineWidth || 2;
  $('highlightLineColor').value = settings.highlightLineColor || '#2563eb';
  $('highlightLineStyle').value = settings.highlightLineStyle || 'dashed';
  $('highlightLineWidth').value = settings.highlightLineWidth || 2;
  $('referenceArrowColor').value = settings.referenceArrowColor || '#64748b';
  $('referenceArrowStyle').value = settings.referenceArrowStyle || 'dotted';
  $('referenceArrowWidth').value = settings.referenceArrowWidth || 1.5;
  $('meanMarkerFillMode').value = settings.meanMarkerFillMode || 'linked';
  $('meanMarkerFillColor').value = settings.meanMarkerFillColor || '#334155';
  $('meanMarkerFillColor').disabled = (settings.meanMarkerFillMode || 'linked') === 'linked';
  $('meanMarkerOutline').checked = settings.meanMarkerOutline !== false;
  $('meanMarkerOutlineColor').value = settings.meanMarkerOutlineColor || '#111827';
  $('meanMarkerOutlineWidth').value = settings.meanMarkerOutlineWidth || 1.5;
  $('meanMarkerOutlineColor').disabled = settings.meanMarkerOutline === false;
  $('meanMarkerOutlineWidth').disabled = settings.meanMarkerOutline === false;
  $('polygonCompareEnabled').checked = !!settings.polygonCompareEnabled;
  $('polygonSourceA').value = settings.polygonSourceA || 'visibleMean';
  $('polygonSourceB').value = settings.polygonSourceB || 'referenceMean';
  $('polygonConnectors').checked = !!settings.polygonConnectors;
  const a = settings.polygonAStyle || DEFAULT_SETTINGS.polygonAStyle,
    b = settings.polygonBStyle || DEFAULT_SETTINGS.polygonBStyle;
  $('polygonAColor').value = a.color || '#2563eb';
  $('polygonALineStyle').value = a.lineStyle || 'solid';
  $('polygonALineWidth').value = a.lineWidth || 2.5;
  $('polygonAFillAlpha').value = a.fillAlpha ?? 0.1;
  $('polygonAFillAlphaValue').textContent = Math.round(Number(a.fillAlpha ?? 0.1) * 100) + '%';
  $('polygonBColor').value = b.color || '#dc2626';
  $('polygonBLineStyle').value = b.lineStyle || 'dashed';
  $('polygonBLineWidth').value = b.lineWidth || 2.5;
  $('polygonBFillAlpha').value = b.fillAlpha ?? 0.1;
  $('polygonBFillAlphaValue').textContent = Math.round(Number(b.fillAlpha ?? 0.1) * 100) + '%';
  $('polygonShowVertices').checked = settings.polygonShowVertices !== false;
  $('polygonShowLabels').checked = settings.polygonShowLabels !== false;
  $('polygonVertexSize').value = settings.polygonVertexSize || 5;
  $('polygonConnectorColor').value = settings.polygonConnectorColor || '#94a3b8';
  $('polygonConnectorStyle').value = settings.polygonConnectorStyle || 'dotted';
  $('polygonConnectorWidth').value = settings.polygonConnectorWidth || 1;
}
function readComparisonSettingsFromUI() {
  settings.valueLabelMode = $('valueLabelMode').value;
  settings.valueLabelFields = $('valueLabelFields').value;
  settings.connectMode = $('connectMode').value;
  settings.referenceArrows = $('referenceArrows').checked;
  settings.meanLineColor = $('meanLineColor').value;
  settings.meanLineStyle = $('meanLineStyle').value;
  settings.meanLineWidth = Math.max(0.5, Math.min(6, Number($('meanLineWidth').value) || 2));
  settings.highlightLineColor = $('highlightLineColor').value;
  settings.highlightLineStyle = $('highlightLineStyle').value;
  settings.highlightLineWidth = Math.max(0.5, Math.min(6, Number($('highlightLineWidth').value) || 2));
  settings.referenceArrowColor = $('referenceArrowColor').value;
  settings.referenceArrowStyle = $('referenceArrowStyle').value;
  settings.referenceArrowWidth = Math.max(0.5, Math.min(6, Number($('referenceArrowWidth').value) || 1.5));
  settings.meanMarkerFillMode = $('meanMarkerFillMode').value;
  settings.meanMarkerFillColor = $('meanMarkerFillColor').value;
  settings.meanMarkerOutline = $('meanMarkerOutline').checked;
  settings.meanMarkerOutlineColor = $('meanMarkerOutlineColor').value;
  settings.meanMarkerOutlineWidth = Math.max(0.5, Math.min(6, Number($('meanMarkerOutlineWidth').value) || 1.5));
  $('meanMarkerFillColor').disabled = settings.meanMarkerFillMode === 'linked';
  $('meanMarkerOutlineColor').disabled = !settings.meanMarkerOutline;
  $('meanMarkerOutlineWidth').disabled = !settings.meanMarkerOutline;
  settings.polygonCompareEnabled = $('polygonCompareEnabled').checked;
  settings.polygonSourceA = $('polygonSourceA').value;
  settings.polygonSourceB = $('polygonSourceB').value;
  settings.polygonConnectors = $('polygonConnectors').checked;
  settings.polygonAStyle = {
    color: $('polygonAColor').value,
    lineStyle: $('polygonALineStyle').value,
    lineWidth: Math.max(0.5, Math.min(6, Number($('polygonALineWidth').value) || 2.5)),
    fillAlpha: Math.max(0, Math.min(0.35, Number($('polygonAFillAlpha').value) || 0)),
  };
  settings.polygonBStyle = {
    color: $('polygonBColor').value,
    lineStyle: $('polygonBLineStyle').value,
    lineWidth: Math.max(0.5, Math.min(6, Number($('polygonBLineWidth').value) || 2.5)),
    fillAlpha: Math.max(0, Math.min(0.35, Number($('polygonBFillAlpha').value) || 0)),
  };
  settings.polygonShowVertices = $('polygonShowVertices').checked;
  settings.polygonShowLabels = $('polygonShowLabels').checked;
  settings.polygonVertexSize = Math.max(2, Math.min(10, Number($('polygonVertexSize').value) || 5));
  settings.polygonConnectorColor = $('polygonConnectorColor').value;
  settings.polygonConnectorStyle = $('polygonConnectorStyle').value;
  settings.polygonConnectorWidth = Math.max(0.5, Math.min(4, Number($('polygonConnectorWidth').value) || 1));
  $('polygonAFillAlphaValue').textContent = Math.round(settings.polygonAStyle.fillAlpha * 100) + '%';
  $('polygonBFillAlphaValue').textContent = Math.round(settings.polygonBStyle.fillAlpha * 100) + '%';
}
function valueLabelText(f1, f2) {
  const mode = settings.valueLabelFields || 'both';
  if (mode === 'f1') return `F1 ${Math.round(Number(f1))}`;
  if (mode === 'f2') return `F2 ${Math.round(Number(f2))}`;
  return `${Math.round(Number(f1))} / ${Math.round(Number(f2))}`;
}
function drawSmallValueLabel(c, x, y, text, color = '#344054') {
  c.save();
  c.font = `600 10px ${settings.tickFont || 'Yu Gothic, YuGothic, sans-serif'}`;
  const w = c.measureText(text).width + 8,
    h = 17;
  c.fillStyle = 'rgba(255,255,255,.88)';
  c.strokeStyle = 'rgba(148,163,184,.55)';
  c.lineWidth = 0.7;
  c.beginPath();
  c.roundRect(x + 7, y + 5, w, h, 4);
  c.fill();
  c.stroke();
  c.fillStyle = color;
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.fillText(text, x + 11, y + 13.5);
  c.restore();
}
function drawPointValueLabels(c, points, groups, highlightId, X, Y, L, R, T, B) {
  const mode = settings.valueLabelMode || 'off';
  if (mode === 'off') return;
  if (mode === 'mean') {
    Object.entries(groups).forEach(([key, arr]) => {
      const m = mean(arr);
      if (!m) return;
      const x = X(m.f2),
        y = Y(m.f1);
      if (x >= L && x <= R && y >= T && y <= B)
        drawSmallValueLabel(c, x, y + 8, valueLabelText(m.f1, m.f2), getColor(key));
    });
    return;
  }
  const list =
    mode === 'highlight' ? (highlightId ? points.filter((p) => isHighlighted(p, highlightId)) : []) : points;
  list.forEach((p) => {
    const x = X(Number(p.f2)),
      y = Y(Number(p.f1));
    if (x >= L && x <= R && y >= T && y <= B)
      drawSmallValueLabel(c, x, y, valueLabelText(p.f1, p.f2), getColor(p.vowelKey));
  });
}
function lineDashForStyle(style) {
  return style === 'dashed' ? [7, 5] : style === 'dotted' ? [2, 4] : [];
}
function drawPolyline(c, arr, color, width, lineStyle, alpha = 0.82) {
  if (arr.length < 2) return;
  c.save();
  c.strokeStyle = color;
  c.lineWidth = width;
  c.globalAlpha = alpha;
  c.setLineDash(lineDashForStyle(lineStyle));
  c.beginPath();
  arr.forEach((p, i) => {
    if (i) c.lineTo(p.x, p.y);
    else c.moveTo(p.x, p.y);
  });
  if (arr.length >= 3) c.closePath();
  c.stroke();
  c.restore();
}
function drawArrow(c, a, b, color, width, lineStyle = 'dotted') {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    len = Math.hypot(dx, dy);
  if (len < 5) return;
  const ux = dx / len,
    uy = dy / len,
    ex = b.x - ux * 7,
    ey = b.y - uy * 7;
  c.save();
  c.strokeStyle = color;
  c.fillStyle = color;
  c.lineWidth = width;
  c.globalAlpha = 0.75;
  c.setLineDash(lineDashForStyle(lineStyle));
  c.beginPath();
  c.moveTo(a.x, a.y);
  c.lineTo(ex, ey);
  c.stroke();
  c.setLineDash([]);
  const ang = Math.atan2(dy, dx),
    r = 7;
  c.beginPath();
  c.moveTo(b.x, b.y);
  c.lineTo(b.x - Math.cos(ang - 0.5) * r, b.y - Math.sin(ang - 0.5) * r);
  c.lineTo(b.x - Math.cos(ang + 0.5) * r, b.y - Math.sin(ang + 0.5) * r);
  c.closePath();
  c.fill();
  c.restore();
}
function selectedSourceRecords(source, visiblePoints, highlightId) {
  const keys = settings.selectedVowels || [],
    all = (snapshot.data || []).filter(
      (p) => keys.includes(p.vowelKey) && Number.isFinite(Number(p.f1)) && Number.isFinite(Number(p.f2))
    );
  if (source === 'visibleMean') return visiblePoints;
  if (source === 'classMean') return all;
  if (source === 'maleMean') return all.filter((p) => p.sex === 'male');
  if (source === 'femaleMean') return all.filter((p) => p.sex === 'female');
  if (source === 'noanswerMean')
    return all.filter((p) => p.sex === 'noanswer' || p.sex === 'unspecified' || !p.sex);
  if (source === 'highlight') return highlightId ? all.filter((p) => isHighlighted(p, highlightId)) : [];
  if (source === 'referenceMean') return referenceData.filter((p) => keys.includes(p.vowelKey));
  return [];
}
function polygonSourceMap(source, visiblePoints, highlightId) {
  const records = selectedSourceRecords(source, visiblePoints, highlightId),
    by = groupByKey(records),
    out = {};
  (settings.selectedVowels || []).forEach((k) => {
    const m = mean(by[k] || []);
    if (m) out[k] = { key: k, f1: m.f1, f2: m.f2, n: (by[k] || []).length };
  });
  return out;
}
function drawPolygonShape(c, seq, style) {
  if (seq.length < 2) return;
  c.save();
  c.lineWidth = Number(style.lineWidth) || 2;
  c.strokeStyle = style.color || '#2563eb';
  c.setLineDash(lineDashForStyle(style.lineStyle || 'solid'));
  if (seq.length >= 3 && (Number(style.fillAlpha) || 0) > 0) {
    c.beginPath();
    seq.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)));
    c.closePath();
    c.fillStyle = style.color || '#2563eb';
    c.globalAlpha = Math.max(0, Math.min(0.35, Number(style.fillAlpha) || 0));
    c.fill();
  }
  c.globalAlpha = 0.92;
  c.beginPath();
  seq.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)));
  if (seq.length >= 3) c.closePath();
  c.stroke();
  c.restore();
}
function drawPolygonVertex(c, p, color, size) {
  c.save();
  c.beginPath();
  c.arc(p.x, p.y, size, 0, Math.PI * 2);
  c.fillStyle = color;
  c.globalAlpha = 0.95;
  c.fill();
  c.lineWidth = 1.3;
  c.strokeStyle = '#fff';
  c.stroke();
  c.restore();
}
function polygonSourceLabel(source) {
  return (
    {
      visibleMean: '表示中の平均',
      classMean: 'クラス全体平均',
      maleMean: '男性平均',
      femaleMean: '女性平均',
      noanswerMean: '回答しない平均',
      highlight: '強調ID',
      referenceMean: '参照データ平均',
    }[source] || source
  );
}
function drawPolygonComparison(c, visiblePoints, highlightId, X, Y, L, R, T, B) {
  if (!settings.polygonCompareEnabled) return;
  const inside = (p) => p && p.x >= L && p.x <= R && p.y >= T && p.y <= B,
    keys = settings.selectedVowels || [],
    aMap = polygonSourceMap(settings.polygonSourceA, visiblePoints, highlightId),
    bMap = polygonSourceMap(settings.polygonSourceB, visiblePoints, highlightId),
    toSeq = (map) =>
      keys.map((k) => (map[k] ? { ...map[k], x: X(map[k].f2), y: Y(map[k].f1) } : null)).filter(inside),
    a = toSeq(aMap),
    b = toSeq(bMap),
    aStyle = settings.polygonAStyle || DEFAULT_SETTINGS.polygonAStyle,
    bStyle = settings.polygonBStyle || DEFAULT_SETTINGS.polygonBStyle;
  if (settings.polygonConnectors) {
    c.save();
    c.strokeStyle = settings.polygonConnectorColor || '#94a3b8';
    c.lineWidth = Number(settings.polygonConnectorWidth) || 1;
    c.globalAlpha = 0.65;
    c.setLineDash(lineDashForStyle(settings.polygonConnectorStyle || 'dotted'));
    keys.forEach((k) => {
      const x = aMap[k],
        y = bMap[k];
      if (!x || !y) return;
      const p = { x: X(x.f2), y: Y(x.f1) },
        q = { x: X(y.f2), y: Y(y.f1) };
      if (!inside(p) || !inside(q)) return;
      c.beginPath();
      c.moveTo(p.x, p.y);
      c.lineTo(q.x, q.y);
      c.stroke();
    });
    c.restore();
  }
  drawPolygonShape(c, a, aStyle);
  drawPolygonShape(c, b, bStyle);
  if (settings.polygonShowVertices !== false) {
    a.forEach((p) => drawPolygonVertex(c, p, aStyle.color || '#2563eb', Number(settings.polygonVertexSize) || 5));
    b.forEach((p) => drawPolygonVertex(c, p, bStyle.color || '#dc2626', Number(settings.polygonVertexSize) || 5));
  }
  if (settings.polygonShowLabels !== false) {
    const labelMap = Object.create(null);
    keys.forEach((k) => {
      const p = aMap[k] || bMap[k];
      if (!p) return;
      const q = { x: X(p.f2), y: Y(p.f1) };
      if (inside(q)) labelMap[k] = q;
    });
    const items = Object.entries(labelMap).map(([k, p]) => ({
      ...p,
      text: VOWELS[k]?.full || k,
      color: getColor(k),
    }));
    labelMeasurements(c, items, [...a, ...b], { L, R, T, B });
  }
  const status = $('polygonCompareStatus');
  if (status) {
    const common = keys.filter((k) => aMap[k] && bMap[k]).length;
    status.textContent = `${polygonSourceLabel(settings.polygonSourceA)}：${a.length}頂点 ／ ${polygonSourceLabel(settings.polygonSourceB)}：${b.length}頂点 ／ 共通 ${common}母音`;
  }
}
function drawComparisonLines(c, groups, points, highlightId, X, Y, L, R, T, B, opts) {
  const mode = settings.connectMode || 'none',
    keys = settings.selectedVowels || [];
  const inside = (p) => p && p.x >= L && p.x <= R && p.y >= T && p.y <= B;
  if ((mode === 'mean' || mode === 'both') && opts.showMean !== false) {
    const seq = keys
      .map((k) => {
        const m = mean(groups[k] || []);
        return m ? { x: X(m.f2), y: Y(m.f1), key: k } : null;
      })
      .filter(inside);
    drawPolyline(
      c,
      seq,
      settings.meanLineColor || '#334155',
      Number(settings.meanLineWidth) || 2,
      settings.meanLineStyle || 'solid'
    );
  }
  if ((mode === 'highlight' || mode === 'both') && highlightId && opts.showPoints !== false) {
    const by = Object.create(null);
    points.filter((p) => isHighlighted(p, highlightId)).forEach((p) => (by[p.vowelKey] = p));
    const seq = keys
      .map((k) => (by[k] ? { x: X(Number(by[k].f2)), y: Y(Number(by[k].f1)), key: k } : null))
      .filter(inside);
    drawPolyline(
      c,
      seq,
      settings.highlightLineColor || '#2563eb',
      Number(settings.highlightLineWidth) || 2,
      settings.highlightLineStyle || 'dashed'
    );
  }
  if (settings.referenceArrows && opts.showReference && referenceData.length) {
    const rg = groupByKey(referenceData.filter((p) => keys.includes(p.vowelKey)));
    const own = {};
    if (highlightId)
      points.filter((p) => isHighlighted(p, highlightId)).forEach((p) => (own[p.vowelKey] = p));
    keys.forEach((k) => {
      const target = mean(rg[k] || []);
      if (!target) return;
      let src = own[k] || mean(groups[k] || []);
      if (!src) return;
      const a = { x: X(Number(src.f2)), y: Y(Number(src.f1)) },
        b = { x: X(Number(target.f2)), y: Y(Number(target.f1)) };
      if (inside(a) && inside(b))
        drawArrow(
          c,
          a,
          b,
          settings.referenceArrowColor || '#64748b',
          Number(settings.referenceArrowWidth) || 1.5,
          settings.referenceArrowStyle || 'dotted'
        );
    });
  }
}
function ellipseStats(arr, mode) {
  const k = ellipseScale95(mode, arr.length);
  if (!k || arr.length < 2) return null;
  const m = mean(arr);
  let s11 = 0,
    s22 = 0,
    s12 = 0;
  arr.forEach((p) => {
    const x = Number(p.f2) - m.f2,
      y = Number(p.f1) - m.f1;
    s11 += x * x;
    s22 += y * y;
    s12 += x * y;
  });
  const d = arr.length - 1;
  s11 /= d;
  s22 /= d;
  s12 /= d;
  const det = s11 * s22 - s12 * s12;
  if (!(det > 1e-12)) return null;
  const i11 = s22 / det,
    i12 = -s12 / det,
    i22 = s11 / det;
  const A = i11,
    B = 2 * i12,
    C = i22,
    D = -2 * i11 * m.f2 - 2 * i12 * m.f1,
    E = -2 * i22 * m.f1 - 2 * i12 * m.f2,
    F = i11 * m.f2 * m.f2 + 2 * i12 * m.f2 * m.f1 + i22 * m.f1 * m.f1 - k * k;
  return { A, B, C, D, E, F, m, k, n: arr.length };
}
function fmtCoeff(x) {
  if (!Number.isFinite(x)) return '—';
  const a = Math.abs(x);
  if (a === 0) return '0';
  if (a >= 1e4 || a < 1e-4) return x.toExponential(6);
  return Number(x.toPrecision(7)).toString();
}
function equationText(st) {
  return `${fmtCoeff(st.A)} x² ${st.B < 0 ? '−' : '+'} ${fmtCoeff(Math.abs(st.B))} xy ${st.C < 0 ? '−' : '+'} ${fmtCoeff(Math.abs(st.C))} y² ${st.D < 0 ? '−' : '+'} ${fmtCoeff(Math.abs(st.D))} x ${st.E < 0 ? '−' : '+'} ${fmtCoeff(Math.abs(st.E))} y ${st.F < 0 ? '−' : '+'} ${fmtCoeff(Math.abs(st.F))} = 0`;
}
function visibleEllipseModes() {
  return settings.ellipseMode === 'both'
    ? ['distribution', 'confidence']
    : settings.ellipseMode === 'distribution'
      ? ['distribution']
      : settings.ellipseMode === 'confidence'
        ? ['confidence']
        : [];
}
function buildEllipseEquationItems() {
  const groups = groupByKey(filteredData()),
    out = [];
  visibleEllipseModes().forEach((mode) =>
    (settings.selectedVowels || []).forEach((key) => {
      const arr = groups[key] || [],
        st = ellipseStats(arr, mode);
      if (st) out.push({ mode, key, label: VOWELS[key]?.label || key, st, text: equationText(st) });
    })
  );
  return out;
}
function openEllipseEquationDialog() {
  const d = $('ellipseEquationDialog'),
    box = $('ellipseEquationList');
  box.innerHTML = '';
  const items = buildEllipseEquationItems();
  if (!visibleEllipseModes().length)
    box.innerHTML =
      '<div class="notice info">現在は楕円を表示していません。楕円モードを選ぶと式を表示できます。</div>';
  else if (!items.length)
    box.innerHTML =
      '<div class="notice info">式を求められる楕円がありません。各音素で n≥5 かつ共分散行列が正則である必要があります。</div>';
  else
    items.forEach((x) => {
      const card = document.createElement('div');
      card.className = 'equation-card';
      card.innerHTML = `<b>${esc(x.label)} — ${x.mode === 'distribution' ? '95%分布楕円' : '95%信頼楕円'}</b><div class="tiny">n=${x.st.n}　中心：F2=${Math.round(x.st.m.f2)} Hz, F1=${Math.round(x.st.m.f1)} Hz</div><div class="equation-formula">${esc(x.text)}</div>`;
      box.appendChild(card);
    });
  d.classList.remove('hidden');
  d.style.display = 'flex';
  document.body.style.overflow = 'hidden';
}
function closeEllipseEquationDialog() {
  const d = $('ellipseEquationDialog');
  d.classList.add('hidden');
  d.style.display = 'none';
  document.body.style.overflow = '';
}
function copyEllipseEquations() {
  const items = buildEllipseEquationItems();
  if (!items.length) {
    setStatus('teacherStatus', 'コピーできる楕円式がありません。', 'warning');
    return;
  }
  const text = [
    'F1–F2 Classroom 楕円式',
    'x = F2 (Hz), y = F1 (Hz)',
    ...items.map(
      (x) => `${x.label} ${x.mode === 'distribution' ? '95%分布楕円' : '95%信頼楕円'} (n=${x.st.n})\n${x.text}`
    ),
  ].join('\n\n');
  copyPlainText(text, '楕円式をコピーしました。');
}
function copyPlainText(text, msg) {
  if (navigator.clipboard?.writeText)
    navigator.clipboard
      .writeText(text)
      .then(() => setStatus('teacherStatus', msg, 'success'))
      .catch(() => setStatus('teacherStatus', 'コピーできませんでした。', 'warning'));
  else setStatus('teacherStatus', 'このブラウザでは自動コピーできません。', 'warning');
}
function exportChartOpts(background, pixelRatio) {
  return {
    ...teacherGroups(filteredData()),
    exportImage: true,
    showMean: settings.showMean,
    ellipseMode: settings.ellipseMode,
    showReference: $('showReference').checked,
    showLegend: settings.showLegend,
    showGrid: settings.showGrid,
    legendPosition: settings.legendPosition,
    plotTitle: settings.plotTitle,
    background,
    pixelRatio,
  };
}
function makeExportCanvas(scale) {
  const src = $('teacherCanvas').getBoundingClientRect(),
    cv = document.createElement('canvas');
  cv.style.position = 'fixed';
  cv.style.left = '-10000px';
  cv.style.top = '0';
  cv.style.width = Math.max(640, Math.round(src.width)) + 'px';
  cv.style.height = Math.max(420, Math.round(src.height)) + 'px';
  document.body.appendChild(cv);
  drawChart(cv, filteredData(), focusedSpeakerKey, exportChartOpts($('exportBackground').value, scale));
  return cv;
}
function exportPng() {
  const scale = Number($('exportScale').value) || 3,
    cv = makeExportCanvas(scale);
  cv.toBlob((blob) => {
    cv.remove();
    if (!blob) {
      setStatus('teacherStatus', 'PNGを作成できませんでした。', 'error');
      return;
    }
    downloadBlob(blob, `F1F2_${currentSession || 'classroom'}_${scale}x.png`);
    setStatus('teacherStatus', '高解像度PNGを保存しました。', 'success');
  }, 'image/png');
}
function copyChartToClipboard() {
  const cv = makeExportCanvas(2);
  cv.toBlob(async (blob) => {
    cv.remove();
    if (!blob) return setStatus('teacherStatus', '図を作成できませんでした。', 'error');
    try {
      if (!navigator.clipboard?.write || typeof ClipboardItem === 'undefined') throw new Error('unsupported');
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      setStatus('teacherStatus', '図をクリップボードにコピーしました。', 'success');
    } catch (_) {
      setStatus(
        'teacherStatus',
        'このブラウザ／接続方法では画像コピーを利用できません。PNG保存をご利用ください。',
        'warning'
      );
    }
  }, 'image/png');
}
class SvgContext {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.parts = [];
    this.fillStyle = '#000';
    this.strokeStyle = '#000';
    this.lineWidth = 1;
    this.globalAlpha = 1;
    this.font = '10px sans-serif';
    this.textAlign = 'start';
    this.textBaseline = 'alphabetic';
    this._dash = [];
    this._path = [];
    this._stack = [];
    this._transform = '';
    this._measure = document.createElement('canvas').getContext('2d');
  }
  setTransform() {}
  clearRect() {}
  save() {
    this._stack.push({
      fillStyle: this.fillStyle,
      strokeStyle: this.strokeStyle,
      lineWidth: this.lineWidth,
      globalAlpha: this.globalAlpha,
      font: this.font,
      textAlign: this.textAlign,
      textBaseline: this.textBaseline,
      _dash: [...this._dash],
      _transform: this._transform,
    });
  }
  restore() {
    const state = this._stack.pop();
    if (state) Object.assign(this, state);
  }
  translate(x, y) {
    this._transform += ` translate(${x} ${y})`;
  }
  rotate(a) {
    this._transform += ` rotate(${(a * 180) / Math.PI})`;
  }
  beginPath() {
    this._path = [];
  }
  moveTo(x, y) {
    this._path.push(`M ${x} ${y}`);
  }
  lineTo(x, y) {
    this._path.push(`L ${x} ${y}`);
  }
  closePath() {
    this._path.push('Z');
  }
  rect(x, y, w, h) {
    this._path.push(`M ${x} ${y} h ${w} v ${h} h ${-w} Z`);
  }
  roundRect(x, y, w, h, r) {
    r = Array.isArray(r) ? r[0] : r;
    this._path.push(
      `M ${x + r} ${y} H ${x + w - r} Q ${x + w} ${y} ${x + w} ${y + r} V ${y + h - r} Q ${x + w} ${y + h} ${x + w - r} ${y + h} H ${x + r} Q ${x} ${y + h} ${x} ${y + h - r} V ${y + r} Q ${x} ${y} ${x + r} ${y} Z`
    );
  }
  arc(cx, cy, r, a0, a1) {
    if (Math.abs(a1 - a0 - Math.PI * 2) < 0.01) {
      this._path.push(`M ${cx + r} ${cy} A ${r} ${r} 0 1 0 ${cx - r} ${cy} A ${r} ${r} 0 1 0 ${cx + r} ${cy}`);
    } else {
      const x0 = cx + r * Math.cos(a0),
        y0 = cy + r * Math.sin(a0),
        x1 = cx + r * Math.cos(a1),
        y1 = cy + r * Math.sin(a1),
        large = Math.abs(a1 - a0) > Math.PI ? 1 : 0;
      this._path.push(`M ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1}`);
    }
  }
  _esc(x) {
    return String(x).replace(
      /[&<>\"]/g,
      (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;' })[m] || m
    );
  }
  _style(kind) {
    const color = kind === 'fill' ? this.fillStyle : this.strokeStyle;
    const dash = this._dash.length ? ` stroke-dasharray="${this._dash.join(' ')}"` : '';
    return `${kind}="${this._esc(color)}" opacity="${this.globalAlpha}"${kind === 'stroke' ? ` stroke-width="${this.lineWidth}"${dash}` : ''}`;
  }
  fill() {
    if (this._path.length)
      this.parts.push(
        `<path d="${this._path.join(' ')}" ${this._style('fill')} stroke="none"${this._transform ? ` transform="${this._transform.trim()}"` : ''}/>`
      );
  }
  stroke() {
    if (this._path.length)
      this.parts.push(
        `<path d="${this._path.join(' ')}" fill="none" ${this._style('stroke')}${this._transform ? ` transform="${this._transform.trim()}"` : ''}/>`
      );
  }
  fillRect(x, y, w, h) {
    this.parts.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" ${this._style('fill')}/>`);
  }
  setLineDash(x) {
    this._dash = [...(x || [])];
  }
  measureText(t) {
    this._measure.font = this.font;
    return this._measure.measureText(String(t));
  }
  fillText(text, x, y) {
    const anchor =
      this.textAlign === 'center'
        ? 'middle'
        : this.textAlign === 'right' || this.textAlign === 'end'
          ? 'end'
          : 'start';
    const base =
      this.textBaseline === 'middle'
        ? 'central'
        : this.textBaseline === 'top'
          ? 'hanging'
          : this.textBaseline === 'bottom'
            ? 'text-after-edge'
            : 'alphabetic';
    this.parts.push(
      `<text x="${x}" y="${y}" text-anchor="${anchor}" dominant-baseline="${base}" style="font:${this._esc(this.font)}" ${this._style('fill')}${this._transform ? ` transform="${this._transform.trim()}"` : ''}>${this._esc(text)}</text>`
    );
  }
  toSvg() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${this.w}" height="${this.h}" viewBox="0 0 ${this.w} ${this.h}">${this.parts.join('')}</svg>`;
  }
}
function buildSvgString() {
  const src = $('teacherCanvas').getBoundingClientRect(),
    w = Math.max(640, Math.round(src.width)),
    h = Math.max(420, Math.round(src.height)),
    ctx = new SvgContext(w, h),
    fake = {
      style: {},
      dataset: {},
      width: w,
      height: h,
      getBoundingClientRect: () => ({ width: w, height: h }),
      getContext: () => ctx,
      addEventListener: () => {},
    };
  drawChart(fake, filteredData(), focusedSpeakerKey, exportChartOpts($('exportBackground').value, 1));
  return ctx.toSvg();
}
function exportSvg() {
  try {
    const svg = buildSvgString();
    downloadBlob(
      new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }),
      `F1F2_${currentSession || 'classroom'}.svg`
    );
    setStatus('teacherStatus', 'SVGを保存しました。', 'success');
  } catch (err) {
    console.error(err);
    setStatus('teacherStatus', 'SVGを作成できませんでした。', 'error');
  }
}

function isHighlighted(point, key) {
  return !!key && (role === 'teacher' ? point.speakerKey : point.participantId) === key;
}
function filteredData() {
  let d = (snapshot.data || []).filter((x) => settings.selectedVowels.includes(x.vowelKey));
  if (role === 'teacher') {
    const sf = $('sexFilter').value;
    if (sf === 'both') d = d.filter((x) => x.sex === 'male' || x.sex === 'female');
    else if (sf !== 'all') d = d.filter((x) => x.sex === sf);
  }
  return d;
}
function renderAll() {
  if (!currentSession) return;
  if (role === 'teacher') renderTeacher();
  else renderStudent();
}
function ellipseLabel() {
  return settings.ellipseMode === 'both'
    ? '95%分布楕円＋95%信頼楕円'
    : settings.ellipseMode === 'confidence'
      ? '95%信頼楕円'
      : settings.ellipseMode === 'distribution'
        ? '95%分布楕円'
        : '楕円なし';
}
function updateEllipseHelp() {
  const h = $('ellipseHelp');
  if (h)
    h.textContent =
      settings.ellipseMode === 'both'
        ? '個々のデータの広がりと、平均値の推定範囲を同時表示（n≥5）'
        : settings.ellipseMode === 'confidence'
          ? '平均F1・F2の95%信頼領域（n≥5）'
          : settings.ellipseMode === 'distribution'
            ? '個々のF1・F2の広がり（n≥5）'
            : '楕円を表示しません';
  const n = $('teacherPlotNote');
  if (n) {
    n.replaceChildren();
    if ($('sexFilter').value === 'both') {
      n.textContent =
        '男女比較では、男性平均を●、女性平均を▲で示します。95%分布楕円は男性が実線、女性が破線です。';
      return;
    }
    for (const text of [
      focusedSpeakerKey
        ? '輪郭を二重にした記号が選択中の話者です。平均と楕円は表示対象全体のものです。'
        : '薄い記号は個々の測定値、大きな記号は平均、中抜きの記号は参照データです。',
      '点や平均にカーソルを合わせると値が表示されます。',
      ellipseLabel(),
    ]) {
      const span = document.createElement('span');
      span.textContent = text;
      n.append(span, document.createTextNode(' '));
    }
  }
}
function renderTeacher() {
  $('saveSettingsBtn').classList.toggle('pending', settingsDirty);
  drawLegend('hostLegend');
  const fd = filteredData();
  const rows = inputStatusRows();
  const visible = new Set(
    fd
      .filter(
        (p) =>
          p.f1 >= settings.f1Min && p.f1 <= settings.f1Max && p.f2 >= settings.f2Min && p.f2 <= settings.f2Max
      )
      .map((p) => p.speakerKey)
  );
  syncSpeakerControls(rows, visible);
  if (!$('inputStatusDialog').classList.contains('hidden')) buildInputStatusTable(rows);
  updateEllipseHelp();
  $('participantCount').textContent = snapshot.participantCount || 0;
  $('dataPointCount').textContent = snapshot.dataPointCount || 0;
  $('visibleDataCount').textContent = fd.length;
  $('topStat').textContent = currentSession ? snapshot.sessionName || '' : '';
  const view = teacherGroups(fd);
  const models = modelLayer();
  showModelKey('hostModelKey', models);
  drawChart($('teacherCanvas'), fd, focusedSpeakerKey, {
    ...view,
    models,
    showMean: settings.showMean,
    ellipseMode: settings.ellipseMode,
    showReference: $('showReference').checked,
    showLegend: settings.showLegend,
    showGrid: settings.showGrid,
    legendPosition: settings.legendPosition,
    plotTitle: settings.plotTitle,
  });
  renderGroupSummary(view.compare, fd);
}
function getColor(key) {
  const v = VOWELS[key] || { language: key.startsWith('ja:') ? 'ja' : 'en' };
  return settings.colorMode === 'language'
    ? settings.languageColors[v.language] || '#64748b'
    : settings.vowelColors[key] || DEFAULT_COLORS[key] || '#64748b';
}

function hidePointTooltip() {
  const t = $('pointTooltip');
  if (t) t.classList.add('hidden');
}
function showPointTooltip(evt, hit) {
  const t = $('pointTooltip');
  if (!t || !hit) return;
  const v = VOWELS[hit.row.vowelKey];
  if (hit.kind === 'model' || hit.kind === 'group') {
    t.innerHTML =
      '<b>' +
      esc(v?.full) +
      ' · ' +
      esc(F1F2_I18N.t(hit.name)) +
      '</b><br>F1: ' +
      Math.round(hit.row.f1) +
      ' Hz<br>F2: ' +
      Math.round(hit.row.f2) +
      ' Hz' +
      (hit.row.n ? '<br>n = ' + hit.row.n : '');
  } else if (hit.kind === 'mean') {
    t.innerHTML = `<b>${esc(v?.full || hit.row.vowelKey || '')} の平均</b><br>平均F1: ${Math.round(Number(hit.row.f1))} Hz<br>平均F2: ${Math.round(Number(hit.row.f2))} Hz<br>n = ${hit.row.n}`;
  } else {
    t.innerHTML = `<b>${esc(v?.full || hit.row.vowel || hit.row.vowelKey || '')}</b><br>F1: ${esc(hit.row.f1)} Hz<br>F2: ${esc(hit.row.f2)} Hz`;
  }
  t.classList.remove('hidden');
  const pad = 12,
    tw = t.offsetWidth || 120,
    th = t.offsetHeight || 58;
  let x = evt.clientX + 14,
    y = evt.clientY + 14;
  if (x + tw + pad > window.innerWidth) x = evt.clientX - tw - 14;
  if (y + th + pad > window.innerHeight) y = evt.clientY - th - 14;
  t.style.left = Math.max(pad, x) + 'px';
  t.style.top = Math.max(pad, y) + 'px';
}
function bindPointHover(canvas) {
  if (!canvas || canvas.dataset.pointHoverBound === '1') return;
  canvas.dataset.pointHoverBound = '1';
  canvas.addEventListener('pointermove', (e) => {
    const hits = pointHitMaps.get(canvas) || [];
    const r = canvas.getBoundingClientRect(),
      x = e.clientX - r.left,
      y = e.clientY - r.top;
    let best = null,
      bestD = Infinity;
    for (const h of hits) {
      const d = Math.hypot(h.x - x, h.y - y);
      const limit = h.kind === 'mean' ? 12 : 9;
      if (d <= limit && (d < bestD || (d === bestD && h.focused && !best?.focused))) {
        best = h;
        bestD = d;
      }
    }
    if (best) showPointTooltip(e, best);
    else hidePointTooltip();
  });
  canvas.addEventListener('pointerleave', hidePointTooltip);
}

function drawChart(canvas, data, highlightId, opts) {
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  if (rect.width < 20 || rect.height < 20) return;
  const dpr = Number(opts.pixelRatio) || window.devicePixelRatio || 1;
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  const c = canvas.getContext('2d');
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const W = rect.width,
    H = rect.height;
  c.clearRect(0, 0, W, H);
  if ((opts.background || 'white') !== 'transparent') {
    c.fillStyle = '#fff';
    c.fillRect(0, 0, W, H);
  }
  const models = opts.models || modelLayer();
  const keyOnImage = opts.exportImage && models.bySex && models.labels.length;
  if (keyOnImage) {
    c.save();
    c.fillStyle = '#172c40';
    c.font = '600 14px sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(models.labels.join('     '), W / 2, H - 14);
    c.restore();
  }
  const m = W < 540 ? { l: 20, r: 58, t: 55, b: 20 } : { l: 34, r: 88, t: 66, b: 28 };
  const L = m.l,
    R = W - m.r,
    T = m.t,
    B = H - m.b - (keyOnImage ? 24 : 0);
  const f1Min = settings.f1Min,
    f1Max = settings.f1Max,
    f2Min = settings.f2Min,
    f2Max = settings.f2Max;
  const X = (f2) => L + ((f2Max - f2) / (f2Max - f2Min)) * (R - L);
  const Y = (f1) => T + ((f1 - f1Min) / (f1Max - f1Min)) * (B - T);
  c.font = `${settings.tickFontSize || 12}px ${settings.tickFont || 'Yu Gothic, YuGothic, sans-serif'}`;
  c.strokeStyle = settings.gridColor || '#e2e8f0';
  c.lineWidth = Number(settings.gridLineWidth ?? 1);
  c.fillStyle = settings.tickColor || '#526071';
  const gridAlpha = Number(settings.gridAlpha ?? 1),
    tickAlpha = Number(settings.tickAlpha ?? 1),
    f2TickStep = Math.max(W < 450 ? 1000 : 0, Number(settings.f2TickStep) || 500),
    f1TickStep = Number(settings.f1TickStep) || 200;
  niceTicks(f2Min, f2Max, f2TickStep)
    .slice()
    .reverse()
    .forEach((v) => {
      const x = X(v);
      if (opts.showGrid !== false) {
        c.globalAlpha = gridAlpha;
        c.beginPath();
        c.moveTo(x, T);
        c.lineTo(x, B);
        c.stroke();
      }
      c.globalAlpha = tickAlpha;
      c.textAlign = 'center';
      c.textBaseline = 'bottom';
      // At phone widths a partial end interval can crowd the next F2 label.
      const gap = c.measureText(String(v)).width + 9;
      if (v === f2Min || v === f2Max || Math.min(x - L, R - x) >= gap) c.fillText(String(v), x, T - 8);
    });
  niceTicks(f1Min, f1Max, f1TickStep).forEach((v) => {
    const y = Y(v);
    if (opts.showGrid !== false) {
      c.globalAlpha = gridAlpha;
      c.beginPath();
      c.moveTo(L, y);
      c.lineTo(R, y);
      c.stroke();
    }
    c.globalAlpha = tickAlpha;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillText(String(v), R + 11, y);
  });
  c.globalAlpha = 1;
  c.strokeStyle = '#667085';
  c.lineWidth = 1.4;
  c.beginPath();
  c.moveTo(L, T);
  c.lineTo(R, T);
  c.stroke();
  c.beginPath();
  c.moveTo(R, T);
  c.lineTo(R, B);
  c.stroke();
  c.fillStyle = '#172033';
  c.font = `700 ${settings.unitFontSize || 13}px ${settings.unitFont || 'Yu Gothic, YuGothic, sans-serif'}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  const f2lx = L + (R - L) * (settings.f2LabelX ?? 0.5),
    f2ly = T + (settings.f2LabelY === -0.07 ? -37 : (B - T) * (settings.f2LabelY ?? -0.07));
  c.fillText('F2 (Hz)', f2lx, f2ly);
  let f2w = c.measureText('F2 (Hz)').width;
  teacherF2LabelHit = {
    x: f2lx - f2w / 2 - 8,
    y: f2ly - (settings.unitFontSize || 13) / 2 - 8,
    w: f2w + 16,
    h: (settings.unitFontSize || 13) + 16,
    L,
    R,
    T,
    B,
  };
  const f1lx = settings.f1LabelX === 1.06 ? R + (W < 540 ? 48 : 60) : L + (R - L) * (settings.f1LabelX ?? 1.06),
    f1ly = T + (B - T) * (settings.f1LabelY ?? 0.5);
  c.save();
  c.translate(f1lx, f1ly);
  c.rotate(Math.PI / 2);
  c.fillText('F1 (Hz)', 0, 0);
  c.restore();
  f2w = c.measureText('F1 (Hz)').width;
  teacherF1LabelHit = {
    x: f1lx - (settings.unitFontSize || 13) / 2 - 8,
    y: f1ly - f2w / 2 - 8,
    w: (settings.unitFontSize || 13) + 16,
    h: f2w + 16,
    L,
    R,
    T,
    B,
  };
  drawPlotTitle(c, L, R, T, B);
  const points = data.filter((p) => Number.isFinite(Number(p.f1)) && Number.isFinite(Number(p.f2)));
  const focusing = role === 'teacher' && !!highlightId;
  const highlighted = points.filter((p) => isHighlighted(p, highlightId));
  const hoverHits = (opts.showPoints ? points : focusing ? highlighted : [])
    .map((p) => ({
      kind: 'point',
      row: p,
      x: X(Number(p.f2)),
      y: Y(Number(p.f1)),
      focused: focusing && isHighlighted(p, highlightId),
    }))
    .filter((h) => h.x >= L && h.x <= R && h.y >= T && h.y <= B);
  bindPointHover(canvas);
  const aggregatePoints = (opts.aggregateData || points).filter(
    (p) => Number.isFinite(Number(p.f1)) && Number.isFinite(Number(p.f2))
  );
  const groups = groupByKey(aggregatePoints);
  Object.entries(groups).forEach(([key, arr]) => {
    const mu = mean(arr);
    if (mu) {
      const x = X(mu.f2),
        y = Y(mu.f1);
      if (x >= L && x <= R && y >= T && y <= B)
        hoverHits.push({ kind: 'mean', row: { vowelKey: key, f1: mu.f1, f2: mu.f2, n: arr.length }, x, y });
    }
  });
  pointHitMaps.set(canvas, hoverHits);
  if (opts.ellipseMode && opts.ellipseMode !== 'none')
    Object.entries(groups).forEach(([key, arr]) => {
      if (opts.ellipseMode === 'both') {
        drawEllipse(c, arr, X, Y, getColor(key), 'distribution');
        drawEllipse(c, arr, X, Y, getColor(key), 'confidence');
      } else drawEllipse(c, arr, X, Y, getColor(key), opts.ellipseMode);
    });
  if (role === 'teacher') drawPolygonComparison(c, aggregatePoints, highlightId, X, Y, L, R, T, B);
  if (role === 'teacher') drawComparisonLines(c, groups, points, highlightId, X, Y, L, R, T, B, opts);
  if (opts.showPoints)
    points.forEach((p) => {
      const x = X(Number(p.f2)),
        y = Y(Number(p.f1));
      if (x < L || x > R || y < T || y > B) return;
      if (!isHighlighted(p, highlightId))
        drawMarker(
          c,
          x,
          y,
          itemMarker(p.vowelKey),
          getColor(p.vowelKey),
          focusing ? Math.min(0.15, settings.pointAlpha ?? 0.4) : Number(settings.pointAlpha ?? 0.4),
          Number(settings.pointSize ?? 3.5)
        );
    });
  if (opts.compare) {
    const labels = drawGroups(c, opts.compare, X, Y, hoverHits);
    drawModels(c, X, Y, L, R, T, B, hoverHits, models);
    const obstacles = hoverHits.filter((h) => h.kind !== 'point' || h.focused);
    if (role === 'student') {
      const badges = hoverHits
        .filter((h) => h.kind === 'group')
        .map((h) => ({
          ...h,
          color: getColor(h.row.vowelKey),
          text: String(VOWELS[h.row.vowelKey].order + 1),
        }));
      labelMeasurements(c, badges, obstacles, { L, R, T, B }, true);
    } else labelMeasurements(c, labels, obstacles, { L, R, T, B }, false, true);
    if (focusing) drawFocusedSpeaker(c, hoverHits);
    return;
  }
  if (role === 'teacher') drawPointValueLabels(c, points, groups, highlightId, X, Y, L, R, T, B);
  const meanLabels = [];
  if (opts.showMean)
    Object.entries(groups).forEach(([key, arr]) => {
      const mu = mean(arr);
      if (!mu) return;
      const x = X(mu.f2),
        y = Y(mu.f1),
        v = VOWELS[key] || { language: 'ja', label: key };
      if (x < L || x > R || y < T || y > B) return;
      c.save();
      // Keep the aggregate visible, with less emphasis than the individual.
      if (focusing) c.globalAlpha = 0.5;
      drawMeanMarker(c, x, y, itemMarker(key), getColor(key));
      c.restore();
      meanLabels.push({ x, y, color: getColor(key), text: v.label });
    });
  if (opts.showReference && referenceData.length)
    referenceData
      .filter((p) => settings.selectedVowels.includes(p.vowelKey))
      .forEach((p) => {
        const x = X(p.f2),
          y = Y(p.f1);
        if (x < L || x > R || y < T || y > B) return;
        drawOutlineMarker(c, x, y, itemMarker(p.vowelKey), getColor(p.vowelKey), 5);
      });
  drawModels(c, X, Y, L, R, T, B, hoverHits, models);
  if (!(settings.polygonCompareEnabled && settings.polygonShowLabels && role === 'teacher'))
    labelMeasurements(
      c,
      meanLabels,
      hoverHits.filter((h) => h.kind !== 'point' || h.focused),
      { L, R, T, B },
      false,
      focusing
    );
  if (opts.showLegend) drawCanvasLegend(c, L, R, T, B, opts.legendPosition || 'bottom-left', focusing);
  if (!focusing && opts.showPoints)
    highlighted.forEach((p) => {
      const x = X(Number(p.f2)),
        y = Y(Number(p.f1));
      if (x >= L && x <= R && y >= T && y <= B)
        drawSpeakerMarker(c, x, y, itemMarker(p.vowelKey), getColor(p.vowelKey), 5);
    });
  if (focusing) drawFocusedSpeaker(c, hoverHits);
}
// Paint last, so a mean or model at the same coordinates cannot hide the selection.
function drawFocusedSpeaker(c, hoverHits) {
  const scale = c.canvas?.clientWidth < 540 ? 1.18 : 1.5;
  for (const hit of hoverHits) {
    if (!hit.focused) continue;
    const key = hit.row.vowelKey;
    drawSpeakerMarker(c, hit.x, hit.y, itemMarker(key), getColor(key), scale * (settings.pointSize ?? 3.5));
  }
}
let teacherTitleHit = null,
  teacherF1LabelHit = null,
  teacherF2LabelHit = null,
  draggingPlotLabel = null;
function drawPlotTitle(c, L, R, T, B) {
  const title = String(settings.plotTitle || '').trim();
  teacherTitleHit = null;
  if (!title) return;
  const x = L + (R - L) * Math.max(-0.12, Math.min(1.12, settings.titleX ?? 0.5));
  const y = T + (B - T) * Math.max(-0.15, Math.min(1.15, settings.titleY ?? 0.06));
  c.save();
  c.fillStyle = '#172033';
  c.font = `700 ${settings.titleFontSize || 18}px ${settings.titleFont || 'Yu Gothic, YuGothic, sans-serif'}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  (c.__f1f2FillText || c.fillText).call(c, title, x, y);
  const w = c.measureText(title).width;
  teacherTitleHit = {
    x: x - w / 2 - 8,
    y: y - (settings.titleFontSize || 18) / 2 - 8,
    w: w + 16,
    h: (settings.titleFontSize || 18) + 16,
    L,
    R,
    T,
    B,
  };
  c.restore();
}
function drawCanvasLegend(c, L, R, T, B, pos, focusing) {
  const items = settings.selectedVowels.map((key) => ({ key, v: VOWELS[key] })).filter((x) => x.v);
  if (!items.length) return;
  c.save();
  const fs = Number(settings.phonemeFontSize) || 15,
    ff = settings.phonemeFont || 'Yu Gothic, YuGothic, sans-serif';
  c.font = `700 ${fs}px ${ff}`;
  const lineH = Math.max(22, fs + 7),
    pad = 8;
  const speakerLabel = focusing ? F1F2_I18N.t('選択中の話者') : '';
  const maxLabel = Math.max(
    ...items.map((x) => c.measureText(x.v.full).width),
    c.measureText(speakerLabel).width,
    108
  );
  const polyRows = settings.polygonCompareEnabled ? 2 : 0;
  const boxW = Math.max(maxLabel + 40, polyRows ? 220 : 0),
    boxH = pad * 2 + (items.length + Number(focusing)) * lineH + polyRows * 22;
  let x = L + 10,
    y = B - boxH - 10;
  if (pos === 'bottom-right') {
    x = R - boxW - 10;
    y = B - boxH - 10;
  } else if (pos === 'top-left') {
    x = L + 10;
    y = T + 10;
  } else if (pos === 'top-right') {
    x = R - boxW - 10;
    y = T + 10;
  }
  if (boxH > B - T || boxW > R - L) {
    c.restore();
    return;
  }
  c.fillStyle = 'rgba(255,255,255,.92)';
  c.strokeStyle = '#d0d5dd';
  c.lineWidth = 1;
  c.beginPath();
  c.roundRect(x, y, boxW, boxH, 9);
  c.fill();
  c.stroke();
  items.forEach((it, i) => {
    const yy = y + pad + lineH / 2 + i * lineH,
      color = getColor(it.key);
    drawMarker(c, x + 14, yy, itemMarker(it.key), color, 1, 4);
    c.fillStyle = '#344054';
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillText(it.v.full, x + 25, yy);
  });
  let sy = y + pad + items.length * lineH;
  if (focusing) {
    drawSpeakerMarker(c, x + 14, sy + lineH / 2, 'circle', '#475467', 4);
    c.fillStyle = '#344054';
    c.font = `500 ${Math.max(11, fs - 2)}px ${ff}`;
    c.fillText(speakerLabel, x + 25, sy + lineH / 2);
    sy += lineH;
  }
  if (settings.polygonCompareEnabled) {
    const rows = [
      [settings.polygonAStyle || DEFAULT_SETTINGS.polygonAStyle, polygonSourceLabel(settings.polygonSourceA)],
      [settings.polygonBStyle || DEFAULT_SETTINGS.polygonBStyle, polygonSourceLabel(settings.polygonSourceB)],
    ];
    rows.forEach((r, i) => {
      const yy = sy + 22 * i + 11,
        st = r[0];
      c.save();
      c.strokeStyle = st.color || '#2563eb';
      c.lineWidth = Math.max(1.5, Number(st.lineWidth) || 2);
      c.setLineDash(lineDashForStyle(st.lineStyle || 'solid'));
      c.beginPath();
      c.moveTo(x + 7, yy);
      c.lineTo(x + 29, yy);
      c.stroke();
      c.restore();
      c.fillStyle = '#344054';
      c.font = `600 ${Math.max(10, fs - 3)}px ${ff}`;
      c.textAlign = 'left';
      c.textBaseline = 'middle';
      c.fillText((i === 0 ? 'A：' : 'B：') + r[1], x + 36, yy);
    });
  }
  c.restore();
}
function enterFullscreen() {
  const el = $('teacherChart');
  if (el?.requestFullscreen)
    el.requestFullscreen().catch(() =>
      setStatus('teacherStatus', '全画面表示を開始できませんでした。', 'warning')
    );
  else setStatus('teacherStatus', 'このブラウザでは全画面表示を利用できません。', 'warning');
}
function exitFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen();
}
function bindTitleDragging() {
  const cv = $('teacherCanvas');
  if (!cv) return;
  const hitAt = (x, y) => {
    for (const [kind, h] of [
      ['title', teacherTitleHit],
      ['f1', teacherF1LabelHit],
      ['f2', teacherF2LabelHit],
    ]) {
      if (h && x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return { kind, h };
    }
    return null;
  };
  cv.addEventListener('pointerdown', (e) => {
    const r = cv.getBoundingClientRect(),
      x = e.clientX - r.left,
      y = e.clientY - r.top,
      hit = hitAt(x, y);
    if (!hit) return;
    draggingPlotLabel = hit.kind;
    cv.setPointerCapture(e.pointerId);
    cv.style.cursor = 'grabbing';
  });
  cv.addEventListener('pointermove', (e) => {
    const r = cv.getBoundingClientRect(),
      x = e.clientX - r.left,
      y = e.clientY - r.top;
    if (draggingPlotLabel) {
      const h =
        draggingPlotLabel === 'title'
          ? teacherTitleHit
          : draggingPlotLabel === 'f1'
            ? teacherF1LabelHit
            : teacherF2LabelHit;
      if (!h) return;
      const nx = (x - h.L) / (h.R - h.L),
        ny = (y - h.T) / (h.B - h.T);
      if (draggingPlotLabel === 'title') {
        settings.titleX = Math.max(-0.12, Math.min(1.12, nx));
        settings.titleY = Math.max(-0.15, Math.min(1.15, ny));
      } else if (draggingPlotLabel === 'f1') {
        settings.f1LabelX = Math.max(-0.12, Math.min(1.16, nx));
        settings.f1LabelY = Math.max(-0.15, Math.min(1.15, ny));
      } else {
        settings.f2LabelX = Math.max(-0.12, Math.min(1.12, nx));
        settings.f2LabelY = Math.max(-0.15, Math.min(1.15, ny));
      }
      settingsDirty = true;
      renderAll();
      return;
    }
    cv.style.cursor = hitAt(x, y) ? 'grab' : 'default';
  });
  cv.addEventListener('pointerup', (e) => {
    draggingPlotLabel = null;
    cv.style.cursor = 'default';
    try {
      cv.releasePointerCapture(e.pointerId);
    } catch (_) {}
  });
}
function sexLabel(x) {
  return x === 'male' ? '男性' : x === 'female' ? '女性' : '回答しない';
}
function formatTimestamp(x) {
  if (!x) return '—';
  const d = new Date(x);
  if (Number.isNaN(d.getTime())) return String(x);
  return d.toLocaleString('ja-JP', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
}
// Local to the host tab. A displayed ID can belong to more than one submission.
let focusedSpeakerKey = '';
let speakerChoices = [];
const speakerOrder = new Intl.Collator('ja', { numeric: true });
function clearSpeakerSelection() {
  focusedSpeakerKey = '';
  speakerChoices = [];
  $('highlightId').value = '';
  $('highlightHint').textContent = '';
  $('speakerAnnouncement').textContent = '';
  const select = $('speakerSelect');
  select.replaceChildren(select.options[0]);
  select.disabled = true;
  select.removeAttribute('title');
  for (const id of ['prevSpeaker', 'nextSpeaker', 'allSpeakers']) $(id).disabled = true;
  $('inputStatusBody').replaceChildren();
}
function selectSpeaker(row) {
  focusedSpeakerKey = row?.key || '';
  $('highlightId').value = row?.id || '';
  hidePointTooltip();
  renderAll();
}
function stepSpeaker(delta) {
  const index = speakerChoices.findIndex((row) => row.key === focusedSpeakerKey);
  if (index >= 0 && speakerChoices[index + delta]) selectSpeaker(speakerChoices[index + delta]);
}
function syncSpeakerControls(rows, visible) {
  const select = $('speakerSelect');
  const choices = rows.filter((row) => visible.has(row.key));
  // Leave the native select intact across live refreshes when only values change.
  if (
    choices.length !== speakerChoices.length ||
    choices.some((r, i) => r.key !== speakerChoices[i].key || r.label !== speakerChoices[i].label)
  ) {
    select.replaceChildren(select.options[0]);
    choices.forEach((row, index) => {
      const option = new Option('ID ' + row.label, String(index));
      option.dataset.i18nSkip = '';
      select.add(option);
    });
  }
  speakerChoices = choices;
  select.disabled = !choices.length;
  if (select.disabled) select.title = '強調できる測定点がありません。';
  else select.removeAttribute('title');
  const input = $('highlightId');
  const typed = input.value.trim();
  let hint = '';
  if (focusedSpeakerKey) {
    // Never transfer focus to a different submission when a filter or ID changes.
    const current = choices.find((row) => row.key === focusedSpeakerKey);
    if (!current) focusedSpeakerKey = input.value = '';
    else if (typed !== current.id) input.value = current.id;
  } else if (typed) {
    const matches = rows.filter((row) => row.id === typed);
    if (matches.length > 1) hint = '同じIDが複数あります。グラフ上の一覧から選んでください。';
    else if (matches.length && visible.has(matches[0].key)) focusedSpeakerKey = matches[0].key;
    else hint = 'このIDは現在の表示対象にありません。';
  }
  $('highlightHint').textContent = hint;
  const index = choices.findIndex((row) => row.key === focusedSpeakerKey);
  if (select.selectedIndex !== index + 1) select.selectedIndex = index + 1;
  // Keep all controls in place when the current speaker falls outside a group.
  $('allSpeakers').disabled = index < 0;
  $('prevSpeaker').disabled = index <= 0;
  $('nextSpeaker').disabled = index < 0 || index >= choices.length - 1;
  const message = index < 0 ? '' : F1F2_I18N.t('選択中の話者') + ' ID ' + choices[index].label;
  if ($('speakerAnnouncement').textContent !== message) $('speakerAnnouncement').textContent = message;
}
function inputStatusRows() {
  const selected = settings.selectedVowels || [];
  const by = new Map();
  for (const r of snapshot.data || []) {
    const id = String(r.participantId || '').trim();
    const key = r.speakerKey;
    if (!id || !key) continue;
    if (!by.has(key))
      by.set(key, { key, id, sex: r.sex || 'noanswer', records: Object.create(null), last: '' });
    const row = by.get(key);
    if (selected.includes(r.vowelKey) && Number.isFinite(r.f1) && Number.isFinite(r.f2))
      row.records[r.vowelKey] = r;
    if (r.timestamp && (!row.last || new Date(r.timestamp) > new Date(row.last))) row.last = r.timestamp;
  }
  const rows = Array.from(by.values()).sort(
    (a, b) => speakerOrder.compare(a.id, b.id) || a.id.localeCompare(b.id) || a.key.localeCompare(b.key)
  );
  const counts = new Map(),
    seen = new Map();
  for (const row of rows) counts.set(row.id, (counts.get(row.id) || 0) + 1);
  for (const row of rows) {
    seen.set(row.id, (seen.get(row.id) || 0) + 1);
    row.label =
      counts.get(row.id) > 1 ? row.id + ' (' + seen.get(row.id) + '/' + counts.get(row.id) + ')' : row.id;
    row.done = Object.keys(row.records).length;
    row.total = selected.length;
    row.complete = row.total > 0 && row.done === row.total;
    row.missing = selected.filter((k) => !row.records[k]).map((k) => VOWELS[k]?.full || k);
  }
  return rows;
}
let statusOpener;
function closeInputStatus() {
  const d = $('inputStatusDialog');
  if (!d || d.classList.contains('hidden')) return;
  d.classList.add('hidden');
  d.style.display = 'none';
  document.body.style.overflow = '';
  statusOpener?.focus({ preventScroll: true });
}
function openInputStatus() {
  statusOpener = document.activeElement;
  const d = $('inputStatusDialog');
  if (!d) return;
  d.classList.remove('hidden');
  d.style.display = 'flex';
  d.style.zIndex = '2147483600';
  document.body.style.overflow = 'hidden';
  try {
    buildInputStatusTable();
    $('closeStatusDialogBtn').focus();
  } catch (err) {
    const body = $('inputStatusBody');
    if (body)
      body.innerHTML =
        '<tr><td colspan="7" class="warning">入力状況を表示できませんでした。画面を再読み込みして、もう一度「詳細を見る」を押してください。</td></tr>';
    const sm = $('statusDialogSummary');
    if (sm) sm.textContent = '表示エラー';
    console.error(err);
  }
}
function buildInputStatusTable(rows = inputStatusRows()) {
  const body = $('inputStatusBody');
  const expanded = new Set();
  const active = document.activeElement;
  const activeRow = active?.closest('tr')?.speakerKey;
  for (const tr of body.querySelectorAll('.detail-row:not(.hidden)')) expanded.add(tr.speakerKey);
  body.replaceChildren();
  $('statusDialogSummary').textContent =
    `${rows.filter((x) => x.complete).length}/${rows.length}人 完了 ・ 対象 ${settings.selectedVowels.length}項目`;
  const available = new Set(speakerChoices.map((r) => r.key));
  rows.forEach((r, idx) => {
    const tr = document.createElement('tr');
    tr.speakerKey = r.key;
    const enabled = available.has(r.key);
    const focused = r.key === focusedSpeakerKey;
    tr.classList.toggle('selectable', enabled);
    tr.classList.toggle('is-focused', focused);
    tr.innerHTML = `<td><button type="button" class="speaker-id" title="${enabled ? 'グラフで強調' : '表示対象外'}"
      aria-pressed="${focused}" ${enabled ? '' : 'disabled'}>${esc(r.label)}</button></td>
      <td>${sexLabel(r.sex)}</td><td><span class="completion ${r.complete ? 'done' : 'pending'}">${r.complete ? '完了' : '未完了'} ${r.done}/${r.total}</span></td>
      <td>${r.missing.length ? esc(r.missing.join(' ')) : '—'}</td><td>${r.done}</td><td>${esc(formatTimestamp(r.last))}</td>
      <td><button class="small status-detail-btn" type="button" data-detail="${idx}">値を見る</button></td>`;
    if (hostGrant && raw.roster?.[r.key]?.audio) {
      const voice = document.createElement('button');
      voice.type = 'button';
      voice.className = 'small open-audio';
      voice.textContent = '音声';
      voice.addEventListener('click', (e) => {
        e.stopPropagation();
        openRecording(r);
      });
      tr.lastElementChild.append(voice);
    }
    body.appendChild(tr);
    const dr = document.createElement('tr');
    dr.speakerKey = r.key;
    dr.className = 'detail-row';
    const vals = settings.selectedVowels
      .map((k) => {
        const v = VOWELS[k],
          x = r.records[k];
        return `<tr><td>${esc(v?.full || k)}</td><td>${x ? esc(x.f1) : '—'}</td><td>${x ? esc(x.f2) : '—'}</td></tr>`;
      })
      .join('');
    dr.innerHTML = `<td colspan="7"><div class="detail-values"><table><thead><tr><th>母音</th><th>F1 (Hz)</th><th>F2 (Hz)</th></tr></thead><tbody>${vals}</tbody></table></div></td>`;
    body.appendChild(dr);
    const details = tr.querySelector('[data-detail]');
    function expand(open) {
      dr.classList.toggle('hidden', !open);
      details.textContent = open ? '閉じる' : '値を見る';
      details.setAttribute('aria-expanded', String(open));
    }
    expand(expanded.has(r.key));
    details.addEventListener('click', () => expand(dr.classList.contains('hidden')));
    tr.addEventListener('click', (event) => {
      if (!enabled || event.target.closest('[data-detail]')) return;
      closeInputStatus();
      selectSpeaker(r);
      $('speakerSelect').focus({ preventScroll: true });
      const tools = $('speakerControls').getBoundingClientRect();
      const bar = document.querySelector('.classbar').getBoundingClientRect();
      if (tools.top < bar.bottom || tools.bottom > window.innerHeight)
        $('teacherChart').scrollIntoView({ block: 'start' });
    });
    if (activeRow === r.key)
      (active.matches('[data-detail]') ? details : tr.querySelector('.speaker-id')).focus({
        preventScroll: true,
      });
  });
  if (!rows.length) {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td colspan="7" class="muted">${settings.selectedVowels?.length ? 'まだ入力データがありません' : '対象が選択されていません。右側の「母音・スタイル」で対象を1つ以上選択してください。'}</td>`;
    body.appendChild(tr);
  }
}
function niceTicks(min, max, step) {
  if (
    !Number.isFinite(min) ||
    !Number.isFinite(max) ||
    !Number.isFinite(step) ||
    step <= 0 ||
    max <= min ||
    (max - min) / step > 500
  )
    return [];
  const a = Math.ceil(min / step) * step,
    b = Math.floor(max / step) * step,
    out = [];
  for (let v = a; v <= b && out.length <= 500; v += step) out.push(v);
  if (!out.includes(min)) out.unshift(min);
  if (!out.includes(max)) out.push(max);
  return [...new Set(out)].sort((a, b) => a - b);
}
function drawMarker(c, x, y, shape, color, alpha = 1, r = 4) {
  c.save();
  c.globalAlpha = alpha;
  c.fillStyle = color;
  markerPath(c, x, y, shape, r);
  c.fill();
  c.restore();
}
function drawSpeakerMarker(c, x, y, shape, color, r) {
  c.save();
  c.globalAlpha = 1;
  markerPath(c, x, y, shape, r);
  c.strokeStyle = '#132b3d';
  const narrow = c.canvas?.clientWidth < 540;
  c.lineWidth = narrow ? 6 : 8;
  c.stroke();
  c.strokeStyle = '#fff';
  c.lineWidth = narrow ? 3 : 4.25;
  c.stroke();
  c.fillStyle = color;
  c.fill();
  c.restore();
}
function markerPath(c, x, y, shape, r) {
  c.beginPath();
  if (shape === 'square') {
    c.rect(x - r, y - r, r * 2, r * 2);
  } else if (shape === 'diamond') {
    c.moveTo(x, y - r - 1);
    c.lineTo(x + r + 1, y);
    c.lineTo(x, y + r + 1);
    c.lineTo(x - r - 1, y);
    c.closePath();
  } else if (shape === 'triangle') {
    c.moveTo(x, y - r - 2);
    c.lineTo(x + r + 2, y + r);
    c.lineTo(x - r - 2, y + r);
    c.closePath();
  } else {
    c.arc(x, y, r, 0, Math.PI * 2);
  }
}

// Place labels around the measurements without changing their coordinates.
// Only text moves. Dense plots can fall back to the external item key.
function labelMeasurements(c, labels, obstacles, { L, R, T, B }, compact = false, subtle = false) {
  const size = compact ? 11 : Number(settings.phonemeFontSize) || 15;
  const badge = compact || (!subtle && settings.phonemeBadgeStyle !== 'text');
  const placed = obstacles.map((p) => ({ x: p.x, y: p.y, w: 20, h: 20 }));
  c.save();
  c.font = `700 ${size}px ${settings.phonemeFont || 'sans-serif'}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  for (const source of labels) {
    const { x, y, color, text } = source;
    if (x < L || x > R || y < T || y > B) continue;
    const w = Math.ceil(c.measureText(text).width) + (compact ? 9 : 13),
      h = size + (compact ? 6 : 9);
    let slot;
    for (const gap of [3, 16, 32, 50, 74]) {
      for (const [dx, dy] of [
        [1, -1],
        [-1, -1],
        [1, 1],
        [-1, 1],
        [1, 0],
        [-1, 0],
        [0, -1],
        [0, 1],
      ]) {
        const sx = x + dx * (w / 2 + 10 + gap),
          sy = y + dy * (h / 2 + 10 + gap);
        if (sx - w / 2 < L || sx + w / 2 > R || sy - h / 2 < T || sy + h / 2 > B) continue;
        if (
          placed.some(
            (box) => Math.abs(sx - box.x) < (w + box.w) / 2 + 2 && Math.abs(sy - box.y) < (h + box.h) / 2 + 2
          )
        )
          continue;
        slot = { x: sx, y: sy, w, h };
        break;
      }
      if (slot) break;
    }
    if (!slot) continue;
    placed.push(slot);
    // Paired labels refer to both groups, never to an invented midpoint measurement.
    if (!source.paired) {
      const angle = Math.atan2(slot.y - y, slot.x - x);
      c.beginPath();
      c.moveTo(x + Math.cos(angle) * 8, y + Math.sin(angle) * 8);
      c.lineTo(slot.x, slot.y);
      c.strokeStyle = color;
      c.lineWidth = 1;
      c.stroke();
    }
    c.beginPath();
    c.roundRect(slot.x - w / 2, slot.y - h / 2, w, h, Math.min(8, h / 2));
    c.fillStyle = badge ? color : '#fff';
    c.fill();
    c.lineWidth = 1.2;
    c.strokeStyle = '#fff';
    c.stroke();
    c.fillStyle = badge ? '#fff' : color;
    c.fillText(text, slot.x, slot.y + 0.5);
  }
  c.restore();
}
function drawMeanMarker(c, x, y, shape, color) {
  c.save();
  markerPath(c, x, y, shape, Number(settings.meanSize) || 6.5);
  c.fillStyle =
    (settings.meanMarkerFillMode || 'linked') === 'custom' ? settings.meanMarkerFillColor || '#334155' : color;
  c.fill();
  if (settings.meanMarkerOutline !== false) {
    c.lineWidth = Number(settings.meanMarkerOutlineWidth) || 1.5;
    c.strokeStyle = settings.meanMarkerOutlineColor || '#111827';
    c.stroke();
  }
  c.restore();
}
function drawOutlineMarker(c, x, y, shape, color, r = 5) {
  c.save();
  markerPath(c, x, y, shape, r);
  c.fillStyle = '#fff';
  c.globalAlpha = 0.8;
  c.fill();
  c.globalAlpha = 1;
  c.lineWidth = 1.8;
  c.strokeStyle = color;
  c.stroke();
  c.restore();
}
function drawStar(c, cx, cy, r, color, symbol = '★') {
  const hollow = symbol === '☆',
    points = symbol === '✦' ? 4 : 5;
  c.save();
  c.fillStyle = hollow ? '#fff' : color;
  c.strokeStyle = '#fff';
  c.lineWidth = hollow ? 4.5 : 3;
  c.lineJoin = 'round';
  c.beginPath();
  for (let i = 0; i < 2 * points; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / points,
      rr = i % 2 === 0 ? r : r * 0.42,
      x = cx + Math.cos(a) * rr,
      y = cy + Math.sin(a) * rr;
    if (i === 0) c.moveTo(x, y);
    else c.lineTo(x, y);
  }
  c.closePath();
  c.stroke();
  c.fill();
  if (hollow) {
    c.strokeStyle = color;
    c.lineWidth = 1.8;
    c.stroke();
  }
  c.restore();
}
function groupByKey(data) {
  const g = Object.create(null);
  data.forEach((x) => (g[x.vowelKey] || (g[x.vowelKey] = [])).push(x));
  return g;
}
function mean(arr) {
  if (!arr.length) return null;
  return {
    f1: arr.reduce((a, x) => a + Number(x.f1), 0) / arr.length,
    f2: arr.reduce((a, x) => a + Number(x.f2), 0) / arr.length,
  };
}
function ellipseScale95(mode, n) {
  if (mode === 'distribution') return n >= 5 ? Math.sqrt(5.991) : null;
  if (mode === 'confidence') {
    if (n < 5) return null;
    const nu = n - 2;
    const f95 = (nu / 2) * (Math.pow(0.05, -2 / nu) - 1);
    return Math.sqrt(((2 * (n - 1)) / (n * nu)) * f95);
  }
  return null;
}
function drawEllipse(c, arr, X, Y, color, mode, override) {
  const k = ellipseScale95(mode, arr.length);
  if (!k) return;
  const m = mean(arr);
  let s11 = 0,
    s22 = 0,
    s12 = 0;
  arr.forEach((p) => {
    const a = Number(p.f2) - m.f2,
      b = Number(p.f1) - m.f1;
    s11 += a * a;
    s22 += b * b;
    s12 += a * b;
  });
  const denom = arr.length - 1;
  s11 /= denom;
  s22 /= denom;
  s12 /= denom;
  const tr = s11 + s22,
    det = s11 * s22 - s12 * s12,
    disc = Math.sqrt(Math.max(0, (tr * tr) / 4 - det));
  const l1 = tr / 2 + disc,
    l2 = tr / 2 - disc;
  if (l1 <= 0 || l2 <= 0) return;
  let vx = s12,
    vy = l1 - s11;
  if (Math.abs(vx) + Math.abs(vy) < 1e-9) {
    vx = 1;
    vy = 0;
  }
  const norm = Math.hypot(vx, vy);
  vx /= norm;
  vy /= norm;
  const ux = -vy,
    uy = vx;
  c.save();
  ensureEllipseStyles();
  const es = override || settings.ellipseStyles[mode] || {};
  const ellipseColor = es.colorMode === 'custom' ? es.color || color : color;
  c.strokeStyle = ellipseColor;
  c.globalAlpha = 0.82;
  c.lineWidth = Number(es.lineWidth) || 2;
  const ls = es.lineStyle || (mode === 'confidence' ? 'dashed' : 'solid');
  c.setLineDash(ls === 'dashed' ? [7, 5] : ls === 'dotted' ? [2, 4] : []);
  c.beginPath();
  for (let i = 0; i <= 100; i++) {
    const t = (i / 100) * Math.PI * 2;
    const f2 = m.f2 + k * (Math.sqrt(l1) * Math.cos(t) * vx + Math.sqrt(l2) * Math.sin(t) * ux);
    const f1 = m.f1 + k * (Math.sqrt(l1) * Math.cos(t) * vy + Math.sqrt(l2) * Math.sin(t) * uy);
    const x = X(f2),
      y = Y(f1);
    if (i === 0) c.moveTo(x, y);
    else c.lineTo(x, y);
  }
  c.closePath();
  const fillAlpha = mode === 'distribution' ? Number(es.fillAlpha || 0) : 0;
  if (fillAlpha > 0) {
    c.save();
    c.globalAlpha = fillAlpha;
    c.fillStyle = ellipseColor;
    c.fill();
    c.restore();
    c.globalAlpha = 0.82;
  }
  c.stroke();
  c.restore();
}
function buildSummary() {
  const body = $('summaryBody');
  if (!body) return;
  body.innerHTML = '';
  const g = groupByKey(filteredData());
  settings.selectedVowels.forEach((key) => {
    const arr = g[key] || [];
    if (!arr.length) return;
    const m = mean(arr),
      v = VOWELS[key];
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${v.language === 'ja' ? '日本語' : '英語'}</td><td data-i18n-skip>${esc(v.full)}</td><td>${arr.length}</td><td>${Math.round(m.f1)}</td><td>${Math.round(m.f2)}</td>`;
    body.appendChild(tr);
  });
  if (!body.children.length) {
    const tr = document.createElement('tr');
    tr.innerHTML = '<td colspan="5" class="muted">まだデータがありません</td>';
    body.appendChild(tr);
  }
}

function loadReferenceFile(e) {
  const f = e.target.files?.[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      referenceData = parseReferenceCsv(String(r.result || ''));
      $('refStatus').textContent = `${referenceData.length}点を読み込みました`;
      $('showReference').checked = true;
      renderAll();
    } catch (err) {
      $('refStatus').textContent = '列名と測定項目に一致する行を確認してください。';
    }
  };
  r.readAsText(f);
}
function csvLine(line) {
  const out = [];
  let cur = '',
    q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (q && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else q = !q;
    } else if (ch === ',' && !q) {
      out.push(cur);
      cur = '';
    } else cur += ch;
  }
  out.push(cur);
  return out;
}
function exportRows() {
  return (snapshot.data || []).map((x) => ({
    session: safeSheetText(currentSession),
    timestamp: safeSheetText(x.timestamp || ''),
    participantId: safeSheetText(x.participantId),
    sex: safeSheetText(x.sex),
    itemId: safeSheetText(x.vowelKey),
    phoneme: safeSheetText(VOWELS[x.vowelKey]?.phoneme || x.vowel),
    language: safeSheetText(VOWELS[x.vowelKey]?.language || x.language),
    vowelKey: safeSheetText(x.vowelKey || ''),
    vowel: safeSheetText(VOWELS[x.vowelKey]?.phoneme || x.vowel),
    example: safeSheetText(VOWELS[x.vowelKey]?.example ?? x.exampleWord ?? ''),
    f1: x.f1,
    f2: x.f2,
  }));
}
function safeSheetText(v) {
  const s = String(v ?? '');
  return /^[\s]*[=+\-@]/.test(s) ? "'" + s : s;
}
function exportCsv() {
  const rows = exportRows();
  const head = [
    'session',
    'timestamp',
    'participantId',
    'sex',
    'language',
    'vowelKey',
    'vowel',
    'example',
    'f1',
    'f2',
    'itemId',
    'phoneme',
  ];
  const lines = [head.join(','), ...rows.map((r) => head.map((k) => csvEscape(r[k])).join(','))];
  downloadBlob(
    new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }),
    `F1F2_${currentSession || 'classroom'}.csv`
  );
}
function csvEscape(v) {
  const s = String(v ?? '');
  return /[",\n]/.test(s) ? '"' + s.replaceAll('"', '""') + '"' : s;
}
function exportXlsx() {
  if (!window.ExcelJS) {
    setStatus('teacherStatus', 'Excel出力ライブラリを読み込めませんでした。CSVをご利用ください。', 'warning');
    return;
  }
  const rows = exportRows(),
    head = [
      'session',
      'timestamp',
      'participantId',
      'sex',
      'language',
      'vowelKey',
      'vowel',
      'example',
      'f1',
      'f2',
      'itemId',
      'phoneme',
    ];
  const wb = new ExcelJS.Workbook(),
    ws = wb.addWorksheet('F1-F2');
  ws.addRow(head);
  rows.forEach((r) => ws.addRow(head.map((k) => r[k] ?? '')));
  wb.xlsx
    .writeBuffer()
    .then((buf) =>
      downloadBlob(
        new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }),
        `F1F2_${currentSession || 'classroom'}.xlsx`
      )
    )
    .catch(() =>
      setStatus('teacherStatus', 'Excelファイルを作成できませんでした。CSVをご利用ください。', 'warning')
    );
}
function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
