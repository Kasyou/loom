'use strict';

/* ------------------------------------------------------------------ *
 *  Loom — a weaving draft bench
 *  8 shafts, 8 treadles, 24 ends by 24 picks.
 * ------------------------------------------------------------------ */

const ENDS = 24;
const PICKS = 24;
const SHAFTS = 8;
const TREADLES = 8;

const COLORWAYS = [
  { id: 'indigo', name: 'Indigo & flax', a: '#2f4b6e', b: '#e8dcc3' },
  { id: 'madder', name: 'Madder & oat', a: '#9a3b2c', b: '#f0e5d1' },
  { id: 'pine', name: 'Pine & chalk', a: '#244c3e', b: '#ece5d5' },
  { id: 'ink', name: 'Ink & ivory', a: '#26221f', b: '#f1e9d8' },
];

function rep(pattern, length) {
  const out = [];
  for (let i = 0; i < length; i++) out.push(pattern[i % pattern.length]);
  return out;
}

// Rows are treadles, values are the shaft indices each treadle lifts.
function makeTieup(rows) {
  const matrix = Array.from({ length: TREADLES }, () => new Array(SHAFTS).fill(false));
  rows.forEach((raised, treadle) => {
    for (const shaft of raised) matrix[treadle][shaft] = true;
  });
  return matrix;
}

const TWILL_THREADING = [0, 1, 2, 3];
const TWILL_TIEUP = [[0, 1], [1, 2], [2, 3], [3, 0]];
const TWILL_TREADLING = [0, 1, 2, 3];
const POINTED = [0, 1, 2, 3, 4, 5, 6, 7, 6, 5, 4, 3, 2, 1];

const PRESETS = [
  {
    id: 'plain',
    name: 'Plain',
    note: '1/1 · 2 shafts',
    colorway: 1,
    desc: 'The ground weave: two shafts and two treadles taking turns, over one and under one. In two yarns it reads as a tiny gingham check.',
    threading: rep([0, 1], ENDS),
    tieup: makeTieup([[0], [1]]),
    treadling: rep([0, 1], PICKS),
    warpSeq: rep([0], ENDS),
    weftSeq: rep([1], PICKS),
  },
  {
    id: 'basket',
    name: 'Basket',
    note: '2/2 mat · 2 shafts',
    colorway: 2,
    desc: 'Hopsack: two ends share a shaft and two picks share a treadle, so warp and weft float over two at a time in little woven windows.',
    threading: rep([0, 0, 1, 1], ENDS),
    tieup: makeTieup([[0], [1]]),
    treadling: rep([0, 0, 1, 1], PICKS),
    warpSeq: rep([0], ENDS),
    weftSeq: rep([1], PICKS),
  },
  {
    id: 'twill',
    name: 'Twill',
    note: '2/2 twill · 4 shafts',
    colorway: 0,
    desc: 'The classic diagonal. Four shafts, each treadle lifting two neighbours, and the float stepping one end across on every pick.',
    threading: rep(TWILL_THREADING, ENDS),
    tieup: makeTieup(TWILL_TIEUP),
    treadling: rep(TWILL_TREADLING, PICKS),
    warpSeq: rep([0], ENDS),
    weftSeq: rep([1], PICKS),
  },
  {
    id: 'houndstooth',
    name: 'Houndstooth',
    note: 'colour-and-weave twill',
    colorway: 3,
    desc: 'A 2/2 twill with four dark and four light ends and picks. Where the colour blocks meet the diagonal, the cloth breaks into dog-tooth checks.',
    threading: rep(TWILL_THREADING, ENDS),
    tieup: makeTieup(TWILL_TIEUP),
    treadling: rep(TWILL_TREADLING, PICKS),
    warpSeq: rep([0, 0, 0, 0, 1, 1, 1, 1], ENDS),
    weftSeq: rep([0, 0, 0, 0, 1, 1, 1, 1], PICKS),
  },
  {
    id: 'satin',
    name: 'Satin',
    note: '5-end satin · 5 shafts',
    colorway: 1,
    desc: 'One end in five comes up, stepped across the cloth so the floats never touch. Light slides along the long warp faces.',
    threading: rep([0, 1, 2, 3, 4], ENDS),
    tieup: makeTieup([[0], [1], [2], [3], [4]]),
    treadling: rep([0, 2, 4, 1, 3], PICKS),
    warpSeq: rep([0], ENDS),
    weftSeq: rep([1], PICKS),
  },
  {
    id: 'diamond',
    name: 'Diamond',
    note: 'pointed twill · 8 shafts',
    colorway: 0,
    desc: 'An eight-shaft pointed draw: the threading climbs to shaft eight and descends, the treadling follows, and the floats draw nested diamonds.',
    threading: rep(POINTED, ENDS),
    tieup: makeTieup([[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0]]),
    treadling: rep(POINTED, PICKS),
    warpSeq: rep([0], ENDS),
    weftSeq: rep([1], PICKS),
  },
];

const PRESET_BY_ID = Object.fromEntries(PRESETS.map((p) => [p.id, p]));

/* ------------------------------------------------------------------ *
 *  DOM
 * ------------------------------------------------------------------ */

const clothCanvas = document.getElementById('cloth');
const clothCtx = clothCanvas.getContext('2d');
const exportBtn = document.getElementById('exportBtn');
const clothLabel = document.getElementById('clothLabel');
const presetsEl = document.getElementById('presets');
const presetNote = document.getElementById('presetNote');
const presetDesc = document.getElementById('presetDesc');
const draftBoard = document.getElementById('draftBoard');
const threadingGrid = document.getElementById('threadingGrid');
const tieupGrid = document.getElementById('tieupGrid');
const treadlingGrid = document.getElementById('treadlingGrid');
const colorwaysEl = document.getElementById('colorways');
const colorwayName = document.getElementById('colorwayName');
const footLeft = document.getElementById('footLeft');
const footRight = document.getElementById('footRight');
const toastEl = document.getElementById('toast');

/* ------------------------------------------------------------------ *
 *  State
 * ------------------------------------------------------------------ */

const state = {
  preset: 'twill',
  colorway: 0,
  threading: [],
  tieup: [],
  treadling: [],
  warpSeq: [],
  weftSeq: [],
  focus: {
    threading: [0, 0],
    tieup: [0, 0],
    treadling: [0, 0],
  },
};

let cloth = [];
const cellRefs = { threading: [], tieup: [], treadling: [] };
const chipRefs = new Map();
let cwRefs = [];
let toastTimer = null;

/* ------------------------------------------------------------------ *
 *  Draft maths
 * ------------------------------------------------------------------ */

function recomputeCloth() {
  cloth = new Array(PICKS);
  for (let p = 0; p < PICKS; p++) {
    const raised = state.tieup[state.treadling[p]];
    const row = new Array(ENDS);
    for (let w = 0; w < ENDS; w++) row[w] = raised[state.threading[w]];
    cloth[p] = row;
  }
}

function usedCounts() {
  return {
    shafts: new Set(state.threading).size,
    treadles: new Set(state.treadling).size,
  };
}

/* ------------------------------------------------------------------ *
 *  Colour helpers
 * ------------------------------------------------------------------ */

function clamp255(v) {
  return v < 0 ? 0 : v > 255 ? 255 : v;
}

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mixRgb(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function shade(c, f) {
  return [clamp255(c[0] * f), clamp255(c[1] * f), clamp255(c[2] * f)];
}

function css(c, alpha) {
  const a = alpha === undefined ? 1 : alpha;
  return `rgba(${Math.round(c[0])}, ${Math.round(c[1])}, ${Math.round(c[2])}, ${a})`;
}

function hash01(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function vary(c, seed, amount) {
  const k = 1 + (hash01(seed) - 0.5) * 2 * amount;
  return shade(c, k);
}

function yarnPair() {
  const cw = COLORWAYS[state.colorway] || COLORWAYS[0];
  return [hexToRgb(cw.a), hexToRgb(cw.b)];
}

function bandGradient(c, x1, y1, x2, y2, base) {
  const g = c.createLinearGradient(x1, y1, x2, y2);
  const hi = mixRgb(base, [255, 250, 238], 0.34);
  g.addColorStop(0, css(shade(base, 0.58)));
  g.addColorStop(0.16, css(shade(base, 0.9)));
  g.addColorStop(0.34, css(hi));
  g.addColorStop(0.55, css(base));
  g.addColorStop(0.82, css(shade(base, 0.76)));
  g.addColorStop(1, css(shade(base, 0.46)));
  return g;
}

/* ------------------------------------------------------------------ *
 *  Cloth rendering
 * ------------------------------------------------------------------ */

function drawWeftBase(c, size, cell, yarns) {
  const th = cell * 0.72;
  for (let p = 0; p < PICKS; p++) {
    const base = vary(yarns[state.weftSeq[p]], p * 7 + 3, 0.05);
    const y = (p + 0.5) * cell - th / 2;
    c.fillStyle = bandGradient(c, 0, y, 0, y + th, base);
    c.fillRect(0, y, size, th);
    c.fillStyle = 'rgba(15, 9, 4, 0.16)';
    c.fillRect(0, y + th, size, Math.max(1, cell * 0.03));
  }
}

function drawWarpRun(c, xCenter, y0, y1, th, cell, base) {
  const x = xCenter - th / 2;
  const h = y1 - y0;
  const r = th * 0.42;
  const outline = () => {
    c.beginPath();
    c.roundRect(x, y0, th, h, r);
  };

  c.save();
  c.shadowColor = 'rgba(16, 9, 4, 0.5)';
  c.shadowBlur = cell * 0.15;
  c.shadowOffsetX = cell * 0.04;
  c.shadowOffsetY = cell * 0.07;
  outline();
  c.fillStyle = bandGradient(c, x, 0, x + th, 0, base);
  c.fill();
  c.restore();

  c.save();
  outline();
  c.clip();

  c.strokeStyle = 'rgba(20, 12, 6, 0.15)';
  c.lineWidth = Math.max(0.8, cell * 0.03);
  const step = cell * 0.3;
  const slant = th * 0.85;
  for (let yy = y0 - slant; yy < y1 + slant; yy += step) {
    c.beginPath();
    c.moveTo(x - th * 0.05, yy);
    c.lineTo(x + th * 0.55, yy + slant);
    c.stroke();
  }

  c.strokeStyle = 'rgba(255, 250, 238, 0.26)';
  c.lineWidth = Math.max(1, cell * 0.05);
  const inset = Math.min(th * 0.3, h * 0.3);
  c.beginPath();
  c.moveTo(x + th * 0.34, y0 + inset);
  c.lineTo(x + th * 0.34, y1 - inset);
  c.stroke();

  c.restore();
}

function drawWeftRun(c, x0, x1, yCenter, th, cell, base) {
  const y = yCenter - th / 2;
  const w = x1 - x0;
  const r = th * 0.42;
  const outline = () => {
    c.beginPath();
    c.roundRect(x0, y, w, th, r);
  };

  c.save();
  c.shadowColor = 'rgba(16, 9, 4, 0.52)';
  c.shadowBlur = cell * 0.16;
  c.shadowOffsetX = cell * 0.03;
  c.shadowOffsetY = cell * 0.08;
  outline();
  c.fillStyle = bandGradient(c, 0, y, 0, y + th, base);
  c.fill();
  c.restore();

  c.save();
  outline();
  c.clip();

  c.strokeStyle = 'rgba(20, 12, 6, 0.14)';
  c.lineWidth = Math.max(0.8, cell * 0.03);
  const step = cell * 0.3;
  const slant = th * 0.85;
  for (let xx = x0 - slant; xx < x1 + slant; xx += step) {
    c.beginPath();
    c.moveTo(xx, y - th * 0.05);
    c.lineTo(xx + slant, y + th * 0.55);
    c.stroke();
  }

  c.strokeStyle = 'rgba(255, 250, 238, 0.24)';
  c.lineWidth = Math.max(1, cell * 0.05);
  const inset = Math.min(th * 0.3, w * 0.3);
  c.beginPath();
  c.moveTo(x0 + inset, y + th * 0.34);
  c.lineTo(x1 - inset, y + th * 0.34);
  c.stroke();

  c.restore();
}

function renderCloth(c, cell) {
  const yarns = yarnPair();
  const size = cell * ENDS;
  const th = cell * 0.76;
  const tuck = cell * 0.06;

  c.save();
  c.clearRect(0, 0, size, size);

  // Dark ground showing through the interstices.
  c.fillStyle = css(shade(mixRgb(yarns[0], yarns[1], 0.22), 0.22));
  c.fillRect(0, 0, size, size);

  // 1. Weft running behind everything, seen between the floats.
  drawWeftBase(c, size, cell, yarns);

  // 2. Warp floats: runs of warp-up cells, drawn end to end.
  for (let w = 0; w < ENDS; w++) {
    const base = vary(yarns[state.warpSeq[w]], w * 13 + 5, 0.05);
    const x = (w + 0.5) * cell;
    let p = 0;
    while (p < PICKS) {
      if (!cloth[p][w]) {
        p++;
        continue;
      }
      let p1 = p;
      while (p1 + 1 < PICKS && cloth[p1 + 1][w]) p1++;
      drawWarpRun(c, x, p * cell - tuck, (p1 + 1) * cell + tuck, th, cell, base);
      p = p1 + 1;
    }
  }

  // 3. Weft floats: runs of weft-up cells, tucked over the warp ends.
  for (let p = 0; p < PICKS; p++) {
    const base = vary(yarns[state.weftSeq[p]], p * 7 + 3, 0.055);
    const y = (p + 0.5) * cell;
    let w = 0;
    while (w < ENDS) {
      if (cloth[p][w]) {
        w++;
        continue;
      }
      let w1 = w;
      while (w1 + 1 < ENDS && !cloth[p][w1 + 1]) w1++;
      drawWeftRun(c, w * cell - tuck, (w1 + 1) * cell + tuck, y, th, cell, base);
      w = w1 + 1;
    }
  }

  // 4. Raking light across the whole swatch, then darkened edges.
  const light = c.createLinearGradient(0, 0, size * 0.62, size);
  light.addColorStop(0, 'rgba(255, 249, 234, 0.08)');
  light.addColorStop(0.45, 'rgba(255, 255, 255, 0)');
  light.addColorStop(1, 'rgba(18, 11, 4, 0.12)');
  c.fillStyle = light;
  c.fillRect(0, 0, size, size);

  const edgeY = c.createLinearGradient(0, 0, 0, size);
  edgeY.addColorStop(0, 'rgba(0, 0, 0, 0.11)');
  edgeY.addColorStop(0.03, 'rgba(0, 0, 0, 0)');
  edgeY.addColorStop(0.97, 'rgba(0, 0, 0, 0)');
  edgeY.addColorStop(1, 'rgba(0, 0, 0, 0.15)');
  c.fillStyle = edgeY;
  c.fillRect(0, 0, size, size);

  const edgeX = c.createLinearGradient(0, 0, size, 0);
  edgeX.addColorStop(0, 'rgba(0, 0, 0, 0.1)');
  edgeX.addColorStop(0.03, 'rgba(0, 0, 0, 0)');
  edgeX.addColorStop(0.97, 'rgba(0, 0, 0, 0)');
  edgeX.addColorStop(1, 'rgba(0, 0, 0, 0.13)');
  c.fillStyle = edgeX;
  c.fillRect(0, 0, size, size);

  c.restore();
}

function paintCloth() {
  renderCloth(clothCtx, clothCanvas.width / ENDS);
}

/* ------------------------------------------------------------------ *
 *  UI construction
 * ------------------------------------------------------------------ */

function buildPresets() {
  presetsEl.innerHTML = PRESETS.map((p) => `<button type="button" class="chip" data-preset="${p.id}" aria-pressed="false" title="${p.name} — ${p.note}">${p.name}</button>`).join('');
  for (const btn of presetsEl.querySelectorAll('.chip')) chipRefs.set(btn.dataset.preset, btn);
}

function buildColorways() {
  colorwaysEl.innerHTML = COLORWAYS.map((cw, i) => `<button type="button" class="cw" data-cw="${i}" aria-pressed="false" aria-label="${cw.name}: yarn A and yarn B" title="${cw.name}"></button>`).join('');
  cwRefs = Array.from(colorwaysEl.querySelectorAll('.cw'));
  cwRefs.forEach((btn, i) => {
    const cw = COLORWAYS[i];
    btn.style.background = `linear-gradient(135deg, ${cw.a} 0%, ${cw.a} 47%, ${cw.b} 53%, ${cw.b} 100%)`;
    btn.addEventListener('click', () => {
      state.colorway = i;
      syncAll();
    });
  });
}

function makeCell(kind, r, c, label) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'cell';
  b.dataset.kind = kind;
  b.dataset.r = String(r);
  b.dataset.c = String(c);
  b.tabIndex = -1;
  b.setAttribute('aria-label', label);
  return b;
}

function makeLab(text, cls) {
  const s = document.createElement('span');
  s.className = cls || 'g-lab';
  s.textContent = text;
  return s;
}

function buildDraft() {
  // Threading: 8 shaft rows across 24 warp ends.
  const tf = document.createDocumentFragment();
  cellRefs.threading = [];
  for (let r = 0; r < SHAFTS; r++) {
    tf.appendChild(makeLab(String(r + 1)));
    const row = [];
    for (let c = 0; c < ENDS; c++) {
      const b = makeCell('threading', r, c, `Warp end ${c + 1}, shaft ${r + 1}`);
      tf.appendChild(b);
      row.push(b);
    }
    cellRefs.threading.push(row);
  }
  threadingGrid.appendChild(tf);

  // Tie-up: 8 treadle rows across 8 shafts, with a numbered header row.
  const uf = document.createDocumentFragment();
  cellRefs.tieup = [];
  uf.appendChild(makeLab('', 'g-head'));
  for (let c = 0; c < SHAFTS; c++) uf.appendChild(makeLab(String(c + 1), 'g-head'));
  for (let r = 0; r < TREADLES; r++) {
    uf.appendChild(makeLab(String(r + 1)));
    const row = [];
    for (let c = 0; c < SHAFTS; c++) {
      const b = makeCell('tieup', r, c, `Treadle ${r + 1}, shaft ${c + 1}`);
      uf.appendChild(b);
      row.push(b);
    }
    cellRefs.tieup.push(row);
  }
  tieupGrid.appendChild(uf);

  // Treadling: 24 pick rows across 8 treadles, with a numbered header row.
  const rf = document.createDocumentFragment();
  cellRefs.treadling = [];
  rf.appendChild(makeLab('', 'g-head'));
  for (let c = 0; c < TREADLES; c++) rf.appendChild(makeLab(String(c + 1), 'g-head'));
  for (let r = 0; r < PICKS; r++) {
    rf.appendChild(makeLab(String(r + 1)));
    const row = [];
    for (let c = 0; c < TREADLES; c++) {
      const b = makeCell('treadling', r, c, `Pick ${r + 1}, treadle ${c + 1}`);
      rf.appendChild(b);
      row.push(b);
    }
    cellRefs.treadling.push(row);
  }
  treadlingGrid.appendChild(rf);
}

/* ------------------------------------------------------------------ *
 *  Sync
 * ------------------------------------------------------------------ */

function syncTabindex() {
  for (const kind of ['threading', 'tieup', 'treadling']) {
    const [fr, fc] = state.focus[kind];
    const rows = cellRefs[kind];
    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      for (let c = 0; c < row.length; c++) row[c].tabIndex = r === fr && c === fc ? 0 : -1;
    }
  }
}

function syncGrids() {
  for (let r = 0; r < SHAFTS; r++) {
    for (let c = 0; c < ENDS; c++) {
      cellRefs.threading[r][c].setAttribute('aria-pressed', String(state.threading[c] === r));
    }
  }
  for (let r = 0; r < TREADLES; r++) {
    for (let c = 0; c < SHAFTS; c++) {
      cellRefs.tieup[r][c].setAttribute('aria-pressed', String(state.tieup[r][c]));
    }
  }
  for (let r = 0; r < PICKS; r++) {
    for (let c = 0; c < TREADLES; c++) {
      cellRefs.treadling[r][c].setAttribute('aria-pressed', String(state.treadling[r] === c));
    }
  }
  syncTabindex();
}

function syncUI() {
  const preset = PRESET_BY_ID[state.preset];
  for (const [id, btn] of chipRefs) btn.setAttribute('aria-pressed', String(id === state.preset));

  if (preset) {
    presetNote.textContent = preset.note;
    presetDesc.textContent = preset.desc;
  } else {
    presetNote.textContent = 'custom draft';
    presetDesc.textContent = 'Your own draft. Click any cell in the threading, tie-up or treadling and the cloth follows; arrow keys move between cells.';
  }

  cwRefs.forEach((btn, i) => btn.setAttribute('aria-pressed', String(i === state.colorway)));
  const cw = COLORWAYS[state.colorway] || COLORWAYS[0];
  colorwayName.textContent = cw.name;

  const counts = usedCounts();
  clothLabel.textContent = `${preset ? preset.name : 'Custom draft'} · ${cw.name}`;
  footLeft.textContent = `${ENDS} ends × ${PICKS} picks`;
  footRight.textContent = `${counts.shafts} shaft${counts.shafts === 1 ? '' : 's'} · ${counts.treadles} treadle${counts.treadles === 1 ? '' : 's'}`;

  paintCloth();
  syncGrids();
}

function syncAll() {
  syncUI();
}

/* ------------------------------------------------------------------ *
 *  Actions
 * ------------------------------------------------------------------ */

function loadPreset(id) {
  const preset = PRESET_BY_ID[id];
  if (!preset) return;
  state.threading = preset.threading.slice();
  state.tieup = preset.tieup.map((row) => row.slice());
  state.treadling = preset.treadling.slice();
  state.warpSeq = preset.warpSeq.slice();
  state.weftSeq = preset.weftSeq.slice();
  state.colorway = preset.colorway;
  state.preset = id;
  recomputeCloth();
  syncAll();
}

function toast(message) {
  toastEl.textContent = message;
  toastEl.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2200);
}

function exportCloth() {
  const size = 1920;
  const exp = document.createElement('canvas');
  exp.width = size;
  exp.height = size;
  renderCloth(exp.getContext('2d'), size / ENDS);
  exp.toBlob((blob) => {
    if (!blob) {
      toast('Could not export the cloth');
      return;
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'loom-cloth.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2500);
    toast('Cloth exported — 1920 × 1920');
  }, 'image/png');
}

/* ------------------------------------------------------------------ *
 *  Events
 * ------------------------------------------------------------------ */

presetsEl.addEventListener('click', (event) => {
  const chip = event.target.closest('.chip');
  if (!chip) return;
  loadPreset(chip.dataset.preset);
  history.replaceState(null, '', `#${chip.dataset.preset}`);
});

exportBtn.addEventListener('click', exportCloth);

function cellDims(kind) {
  if (kind === 'tieup') return [TREADLES, SHAFTS];
  if (kind === 'treadling') return [PICKS, TREADLES];
  return [SHAFTS, ENDS];
}

draftBoard.addEventListener('click', (event) => {
  const cell = event.target.closest('.cell');
  if (!cell) return;
  const kind = cell.dataset.kind;
  const r = Number(cell.dataset.r);
  const c = Number(cell.dataset.c);

  state.focus[kind] = [r, c];

  if (kind === 'threading') {
    state.threading[c] = r;
  } else if (kind === 'tieup') {
    state.tieup[r][c] = !state.tieup[r][c];
  } else {
    state.treadling[r] = c;
  }

  state.preset = 'custom';
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  recomputeCloth();
  syncAll();
});

draftBoard.addEventListener('focusin', (event) => {
  const cell = event.target.closest('.cell');
  if (!cell) return;
  const kind = cell.dataset.kind;
  const r = Number(cell.dataset.r);
  const c = Number(cell.dataset.c);
  const current = state.focus[kind];
  if (current[0] === r && current[1] === c) return;
  state.focus[kind] = [r, c];
  syncTabindex();
});

draftBoard.addEventListener('keydown', (event) => {
  const cell = event.target.closest('.cell');
  if (!cell) return;
  const kind = cell.dataset.kind;
  const [rows, cols] = cellDims(kind);
  const r = Number(cell.dataset.r);
  const c = Number(cell.dataset.c);
  let nr = r;
  let nc = c;

  if (event.key === 'ArrowUp') nr = Math.max(0, r - 1);
  else if (event.key === 'ArrowDown') nr = Math.min(rows - 1, r + 1);
  else if (event.key === 'ArrowLeft') nc = Math.max(0, c - 1);
  else if (event.key === 'ArrowRight') nc = Math.min(cols - 1, c + 1);
  else return;

  event.preventDefault();
  state.focus[kind] = [nr, nc];
  syncTabindex();
  cellRefs[kind][nr][nc].focus();
});

/* ------------------------------------------------------------------ *
 *  Boot
 * ------------------------------------------------------------------ */

buildPresets();
buildColorways();
buildDraft();

const hashPreset = location.hash.slice(1).toLowerCase();
loadPreset(PRESET_BY_ID[hashPreset] ? hashPreset : 'twill');
