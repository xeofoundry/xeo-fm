// @ts-check
// xeo-fm: rooms of BIM models for facility management, on the xeoIFC WebAssembly library. Two workers read the
// file: engine-worker.js makes the 3D scene, rooms-worker.js the room book (the report of the CAFM-Connect export).
// The page shows both, keeps the room use types set by hand and writes the CAFM-Connect file and a CSV room book.
import init, { Viewer } from './pkg/viewer_wasm.js';
import { GROUPS, NO_TYPE, TYPES, groupOf, typeName } from './din277.js';
import { applyTexts, lang, number, setLang, t } from './i18n.js';

/**
 * One row of the room book, as the export's report lists it.
 * @typedef {{ globalId: string, ref: string, storey: string | null, storeyElevation: number | null, name: string,
 *   longName: string, code: string | null, codeName: string | null, route: Route | null, netFloorArea: number | null,
 *   area: 'model' | 'measured' | null, height: number | null }} Room
 * @typedef {'classification' | 'property' | 'name' | 'hand'} Route
 * @typedef {{ entity_id: number, type: string, name?: string, global_id?: string, children?: TreeNode[], elements?: TreeNode[] }} TreeNode
 */

const SAMPLES = [
  { key: 'wuppertal', url: '../showcase/wuppertal/wuppertal.ifc' },
  { key: 'fzk', url: 'https://raw.githubusercontent.com/ThatOpen/engine_web-ifc/main/tests/ifcfiles/public/AC20-FZK-Haus.ifc' },
  { key: 'duplex', url: 'https://xeofoundry.github.io/xeoIFC/Duplex.ifc' },
  { key: 'reference', url: 'https://raw.githubusercontent.com/CAFM-Connect/CAFM-Connect/master/Samples/Reference/Reference%20file%20CAFM-Connect.ifcxml' },
  { key: 'berlin', url: 'https://raw.githubusercontent.com/CAFM-Connect/CAFM-Connect/master/Samples/Street%201%2C%2010589%20Berlin.ifcxml' },
  { key: 'container', url: 'https://raw.githubusercontent.com/CAFM-Connect/CAFM-Connect/master/Samples/DocumentContainer/IfcContainerWithDocsSample.ifczip' },
];

/** @param {string} id */
const $ = (id) => /** @type {HTMLElement} */ (document.getElementById(id));
const canvas = /** @type {HTMLCanvasElement} */ ($('canvas'));
const fileInput = /** @type {HTMLInputElement} */ ($('file'));
const filterText = /** @type {HTMLInputElement} */ ($('filter-text'));
const filterStorey = /** @type {HTMLSelectElement} */ ($('filter-storey'));
const filterShow = /** @type {HTMLSelectElement} */ ($('filter-show'));
const buildingMode = /** @type {HTMLSelectElement} */ ($('building-mode'));
const typeSelect = /** @type {HTMLSelectElement} */ ($('panel-type'));
const params = new URLSearchParams(location.search);
if (params.get('lang')) setLang(params.get('lang') ?? '', false);
if (params.get('embed') === '1') document.body.classList.add('embed');
applyTexts();

// ---- workers -------------------------------------------------------------------------------------------------------

/**
 * Request/response over a worker: each request carries an id; progress messages carry it too.
 * @param {string} script
 * @returns {(msg: object, progress?: (p: any) => void) => Promise<any>}
 */
function connect(script) {
  const worker = new Worker(new URL(script, import.meta.url), { type: 'module' });
  let next = 1;
  /** @type {Map<number, { resolve: (v: any) => void, reject: (e: Error) => void, progress?: (p: any) => void }>} */
  const waiting = new Map();
  worker.onmessage = (e) => {
    const { id, progress, result, error } = e.data;
    const call = waiting.get(id);
    if (!call) return;
    if (progress) return call.progress?.(progress);
    waiting.delete(id);
    if (error) call.reject(new Error(error));
    else call.resolve(result);
  };
  return (msg, progress) =>
    new Promise((resolve, reject) => {
      const id = next++;
      waiting.set(id, { resolve, reject, progress });
      worker.postMessage({ ...msg, id });
    });
}
const engine = connect('./engine-worker.js');
const roomsEngine = connect('./rooms-worker.js');

// ---- viewer --------------------------------------------------------------------------------------------------------

/** @type {Viewer | null} */
let viewer = null;
if ('gpu' in navigator) {
  try {
    await init();
    viewer = await Viewer.create(canvas);
  } catch (err) {
    console.warn('xeo-fm: no WebGPU viewer', err);
  }
}
if (viewer) {
  const v = viewer;
  v.set_background_color(0.925, 0.933, 0.945);
  const fit = () => {
    const dpr = devicePixelRatio || 1;
    const width = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const height = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width === width && canvas.height === height) return;
    canvas.width = width;
    canvas.height = height;
    v.resize(canvas.clientWidth, canvas.clientHeight, dpr);
    v.frame();
  };
  fit();
  new ResizeObserver(fit).observe(canvas);
  const draw = () => {
    v.frame(); // draws only after a change
    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
  wireNavigation(v);
} else {
  document.body.classList.add('no-3d');
  $('no-3d').textContent = t('noWebgpu');
}

// ---- state ---------------------------------------------------------------------------------------------------------

let generation = 0;
/** @type {Blob | null} */
let file = null;
let fileName = '';
let stem = '';
/** @type {Room[]} */
let rooms = [];
let storeyCount = 0;
/** Room use types set by hand: GlobalId -> DIN 277 code, '' = none. */
const overrides = new Map();
let sourceId = 0;
/** @type {TreeNode | null} */
let tree = null;
/** @type {Map<number, number>} */
let entityOf = new Map(); // viewer handle -> entity id
/** @type {Map<number, number>} */
let handleOfEntity = new Map();
/** @type {Map<string, number>} */
let handleOf = new Map(); // room GlobalId -> viewer handle
/** @type {Map<number, Room>} */
let roomOfHandle = new Map();
/** @type {Map<string, number[]>} */
let storeyHandles = new Map(); // storey name -> handles of its elements
/** @type {Uint32Array} */
let building = new Uint32Array();
/** @type {Uint32Array} */
let spaces = new Uint32Array();
/** @type {Room | null} */
let selected = null;
/** @type {string | null} group code, 'none' or null */
let groupFilter = null;
let sortKey = 'storey';
let sortDir = 1;

/** @param {Room} room */
const codeOf = (room) => (overrides.has(room.globalId) ? overrides.get(room.globalId) || null : room.code);
/** @param {Room} room @returns {Route | null} */
const routeOf = (room) => (overrides.has(room.globalId) ? 'hand' : room.route);
/** @param {Room} room */
const sameKey = (room) => room.longName || room.name;

/** @param {string} text @param {number} [fraction] */
function status(text, fraction) {
  $('status').textContent = text;
  const bar = $('progress');
  bar.hidden = fraction === undefined;
  if (fraction !== undefined) bar.style.width = `${Math.round(fraction * 100)}%`;
}

/** @param {unknown} value */
const esc = (value) =>
  String(value ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] ?? c);

// ---- loading -------------------------------------------------------------------------------------------------------

/** @param {Blob} blob @param {string} name */
async function open(blob, name) {
  const run = ++generation;
  file = blob;
  fileName = name;
  stem = name.replace(/\.(ifc|ifcxml|ifczip|xml|zip)$/i, '');
  rooms = [];
  overrides.clear();
  tree = null;
  selected = null;
  groupFilter = null;
  filterText.value = '';
  closePanel();
  document.body.classList.add('loaded');
  document.body.classList.remove('no-rooms', 'no-geometry', 'no-room-bodies');
  $('file-name').textContent = name;
  renderBook();
  status(t('reading', '', 0), 0);

  const scene = viewer
    ? engine({ type: 'load', file: blob }, (p) => {
        if (run === generation) status(t('reading', t(`phase.${p.phase}`), Math.round((p.done / Math.max(1, p.total)) * 100)), p.done / Math.max(1, p.total));
      }).then((out) => run === generation && showScene(out))
    : Promise.resolve();
  const book = roomsEngine({ file: blob, name: stem, overrides: {} }).then((out) => {
    if (run !== generation) return;
    rooms = out.report.roomList ?? [];
    storeyCount = out.report.storeys ?? 0;
    fillStoreys();
    link();
    renderBook();
  });
  const results = await Promise.allSettled([scene, book]);
  if (run !== generation) return;
  const failed = results.find((r) => r.status === 'rejected');
  if (failed) {
    status(t('error', /** @type {PromiseRejectedResult} */ (failed).reason?.message ?? ''));
    return;
  }
  document.body.classList.toggle('no-rooms', rooms.length === 0);
  document.body.classList.toggle('no-geometry', !!viewer && entityOf.size === 0);
  document.body.classList.toggle('no-room-bodies', !!viewer && entityOf.size > 0 && rooms.length > 0 && handleOf.size === 0);
  status(rooms.length === 0 ? t('noRooms') : t('ready', name, rooms.length, storeyCount));
  if (viewer) loadEdges(run);
}

/** @param {{ packed: Uint8Array, tree?: string, sourceId: number, warnings: string[] }} out */
function showScene(out) {
  const v = /** @type {Viewer} */ (viewer);
  v.clear_scene();
  const pairs = v.set_packed_scene(out.packed); // [entity id, handle, ...]
  sourceId = out.sourceId;
  v.register_model(sourceId);
  entityOf = new Map();
  handleOfEntity = new Map();
  for (let i = 0; i < pairs.length; i += 2) {
    entityOf.set(pairs[i + 1], pairs[i]);
    handleOfEntity.set(pairs[i], pairs[i + 1]);
  }
  spaces = v.space_handles();
  v.set_element_alpha(spaces, 1); // the room colours read the same in every model, whatever alpha it gives its spaces
  const spaceSet = new Set(spaces);
  building = Uint32Array.from([...entityOf.keys()].filter((h) => !spaceSet.has(h)));
  tree = out.tree ? JSON.parse(out.tree) : null;
  storeyHandles = new Map();
  /** @param {TreeNode} node @param {number[] | null} into */
  const walk = (node, into) => {
    if (node.type === 'IfcBuildingStorey') {
      into = [];
      storeyHandles.set(node.name ?? '', into);
    }
    const handle = handleOfEntity.get(node.entity_id);
    if (into && handle !== undefined) into.push(handle);
    for (const child of [...(node.children ?? []), ...(node.elements ?? [])]) walk(child, into);
  };
  if (tree) walk(tree, null);
  if (out.warnings?.length) console.warn('xeo-fm: notes while reading', out.warnings);
  link();
  v.fit_view();
}

/** Room rows to viewer handles, through the GlobalIds of the tree's IfcSpace nodes. */
function link() {
  handleOf = new Map();
  roomOfHandle = new Map();
  if (!tree || rooms.length === 0) return;
  /** @type {Map<string, number>} */
  const entityOfGid = new Map();
  /** @param {TreeNode} node */
  const walk = (node) => {
    if (node.type === 'IfcSpace' && node.global_id) entityOfGid.set(node.global_id, node.entity_id);
    for (const child of [...(node.children ?? []), ...(node.elements ?? [])]) walk(child);
  };
  walk(tree);
  for (const room of rooms) {
    const entity = entityOfGid.get(room.globalId);
    const handle = entity === undefined ? undefined : handleOfEntity.get(entity);
    if (handle === undefined) continue;
    handleOf.set(room.globalId, handle);
    roomOfHandle.set(handle, room);
  }
  applyView();
}

/** @param {number} run */
async function loadEdges(run) {
  try {
    const out = await engine({ type: 'edges' });
    if (run !== generation || !viewer) return;
    out.sources.forEach((/** @type {number} */ source, /** @type {number} */ i) =>
      viewer?.set_source_sharp_edges(source, out.edges[i], out.elements[i]));
    viewer.set_sharp_edges_visible(true);
  } catch (err) {
    console.warn('xeo-fm: no sharp edges', err);
  }
}

/** @param {string} url */
async function openUrl(url) {
  const name = decodeURIComponent(new URL(url, location.href).pathname.split('/').pop() || 'model.ifc');
  document.body.classList.add('loaded');
  try {
    const response = await fetch(url);
    if (!response.ok || !response.body) throw new Error(`HTTP ${response.status}`);
    const reader = response.body.getReader();
    /** @type {Uint8Array[]} */
    const parts = [];
    let bytes = 0;
    for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
      parts.push(chunk.value);
      bytes += chunk.value.length;
      status(t('downloading', name, `${number(bytes / 1048576, 1)} MB`));
    }
    await open(new Blob(/** @type {BlobPart[]} */ (parts)), name);
  } catch (err) {
    status(t('error', `${name}: ${err instanceof Error ? err.message : err}`));
  }
}

// ---- 3D view -------------------------------------------------------------------------------------------------------

/** Visibility and colours: the rooms of the book's filter, tinted by use group, and the building as chosen. */
function applyView() {
  if (!viewer || entityOf.size === 0) return;
  const v = viewer;
  const mode = buildingMode.value;
  const storey = filterStorey.value;
  v.set_visible(building, false);
  const shownBuilding = storey ? Uint32Array.from((storeyHandles.get(storey) ?? []).filter((h) => !roomOfHandle.has(h))) : building;
  if (mode !== 'hide') v.set_visible(shownBuilding, true);
  v.set_transparent(building, mode === 'ghost');
  v.set_element_tint(building, mode === 'ghost' ? 6 : 0);

  v.set_visible(spaces, false);
  /** @type {Map<number, number[]>} */
  const byTint = new Map();
  for (const room of visibleRooms()) {
    const handle = handleOf.get(room.globalId);
    if (handle === undefined) continue;
    const tint = groupOf(codeOf(room))?.tint ?? NO_TYPE.tint;
    byTint.set(tint, [...(byTint.get(tint) ?? []), handle]);
  }
  for (const [tint, handles] of byTint) {
    const list = Uint32Array.from(handles);
    v.set_visible(list, true);
    v.set_element_tint(list, tint);
  }
  // A selected room stands out: the other rooms turn see-through.
  const focus = selected ? handleOf.get(selected.globalId) : undefined;
  v.set_transparent(spaces, focus !== undefined);
  if (focus !== undefined) v.set_transparent(Uint32Array.of(focus), false);
}

/** @param {Viewer} v */
function wireNavigation(v) {
  // As xeoIFC Web: left drag orbits about the point under the press, right drag or Shift pans, the wheel zooms at the
  // cursor, a click (under 4 px of motion) selects. Deltas in device pixels.
  const point = (/** @type {MouseEvent} */ e) => {
    const rect = canvas.getBoundingClientRect();
    return { x: Math.round((e.clientX - rect.left) * devicePixelRatio), y: Math.round((e.clientY - rect.top) * devicePixelRatio) };
  };
  let button = -1;
  let mode = 'none';
  let moved = 0;
  let lastX = 0;
  let lastY = 0;
  let down = { x: 0, y: 0 };
  let anchored = false;
  let waiting = false; // for the orbit anchor: motion until then is queued
  let queuedX = 0;
  let queuedY = 0;
  canvas.addEventListener('pointerdown', (e) => {
    v.cancel_view_animation();
    canvas.setPointerCapture(e.pointerId);
    button = e.button;
    mode = e.button === 0 && !e.shiftKey ? 'orbit' : 'pan';
    moved = 0;
    lastX = e.clientX;
    lastY = e.clientY;
    down = point(e);
    anchored = false;
    waiting = false;
    queuedX = 0;
    queuedY = 0;
    if (mode === 'pan') void v.pan_start(down.x, down.y).catch(() => false);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (button < 0) return;
    const dx = (e.clientX - lastX) * devicePixelRatio;
    const dy = (e.clientY - lastY) * devicePixelRatio;
    lastX = e.clientX;
    lastY = e.clientY;
    moved += Math.abs(dx) + Math.abs(dy);
    if (mode === 'orbit') {
      if (waiting || !anchored) {
        queuedX += dx;
        queuedY += dy;
      } else {
        v.orbit(dx * 1.95, dy * 1.3);
      }
      if (anchored || moved < 4) return;
      anchored = true;
      waiting = true;
      void v.anchor_pick(down.x, down.y).catch(() => false).then(() => {
        waiting = false;
        if (button >= 0) v.orbit(queuedX * 1.95, queuedY * 1.3);
        queuedX = 0;
        queuedY = 0;
      });
    } else if (moved >= 4) {
      const p = point(e);
      v.pan_to(p.x, p.y, dx, dy);
    }
  });
  canvas.addEventListener('pointerup', (e) => {
    const click = moved < 4 && button === 0;
    if (mode === 'pan') v.pan_end();
    button = -1;
    mode = 'none';
    if (!click) return;
    const p = point(e);
    void v.pick(p.x, p.y).then((/** @type {number | undefined} */ handle) => {
      if (handle === undefined) {
        v.clear_selection();
        selectRoom(null);
        closePanel();
        return;
      }
      const room = roomOfHandle.get(handle);
      if (room) selectRoom(room, { scroll: true });
      else selectElement(handle);
    });
  });
  canvas.addEventListener('pointercancel', () => {
    button = -1;
    mode = 'none';
    v.pan_end();
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  let zoomPending = false;
  let queued = 0;
  let at = { x: 0, y: 0 };
  const flush = () => {
    if (zoomPending || queued === 0) return;
    const notches = queued;
    queued = 0;
    zoomPending = true;
    v.zoom_pick(notches, at.x, at.y).catch(() => false).then(() => {
      zoomPending = false;
      flush();
    });
  };
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      v.cancel_view_animation();
      queued += (e.deltaMode === 1 ? e.deltaY / 3 : e.deltaY / 100) * 1.3;
      at = point(e);
      flush();
    },
    { passive: false },
  );
  canvas.addEventListener('dblclick', (e) => {
    const p = point(e);
    void v.focus_at(p.x, p.y).then((/** @type {boolean} */ focused) => focused || v.fit_view());
  });
}

// ---- room book -----------------------------------------------------------------------------------------------------

function fillStoreys() {
  /** @type {Map<string, number>} */
  const storeys = new Map();
  for (const room of rooms) if (room.storey && !storeys.has(room.storey)) storeys.set(room.storey, room.storeyElevation ?? 0);
  const sorted = [...storeys].sort((a, b) => a[1] - b[1]);
  filterStorey.innerHTML = `<option value="" data-i18n="allStoreys">${esc(t('allStoreys'))}</option>`
    + sorted.map(([name]) => `<option>${esc(name)}</option>`).join('');
}

function visibleRooms() {
  const text = filterText.value.trim().toLowerCase();
  const storey = filterStorey.value;
  const show = filterShow.value;
  return rooms.filter((room) => {
    const code = codeOf(room);
    const route = routeOf(room);
    if (storey && room.storey !== storey) return false;
    if (show === 'none' && code) return false;
    if (show === 'name' && route !== 'name') return false;
    if (show === 'hand' && route !== 'hand') return false;
    if (groupFilter === 'none' && code) return false;
    if (groupFilter && groupFilter !== 'none' && groupOf(code)?.code !== groupFilter) return false;
    if (!text) return true;
    return [room.name, room.longName, room.storey, code, code && typeName(code)].some((s) => s?.toLowerCase().includes(text));
  });
}

/** @param {Room} a @param {Room} b */
function compare(a, b) {
  /** @param {string | null | undefined} x @param {string | null | undefined} y */
  const text = (x, y) => (x ?? '').localeCompare(y ?? '', undefined, { numeric: true });
  /** @param {number | null} x @param {number | null} y */
  const num = (x, y) => (x ?? -Infinity) - (y ?? -Infinity);
  switch (sortKey) {
    case 'room': return text(a.name, b.name);
    case 'longName': return text(a.longName, b.longName);
    case 'use': return text(codeOf(a), codeOf(b));
    case 'area': return num(a.netFloorArea, b.netFloorArea);
    case 'height': return num(a.height, b.height);
    default: return num(a.storeyElevation, b.storeyElevation) || text(a.storey, b.storey) || text(a.name, b.name);
  }
}

function renderBook() {
  renderSummary();
  const shown = visibleRooms().sort((a, b) => compare(a, b) * sortDir);
  $('shown').textContent = t('shown', shown.length, rooms.length);
  for (const th of document.querySelectorAll('#book thead th[data-sort]')) {
    const key = /** @type {HTMLElement} */ (th).dataset.sort;
    th.classList.toggle('sorted', key === sortKey);
    th.classList.toggle('desc', key === sortKey && sortDir < 0);
  }
  $('rooms').innerHTML = shown
    .map((room) => {
      const code = codeOf(room);
      const route = routeOf(room);
      const color = code ? groupOf(code)?.color : NO_TYPE.color;
      const badge = route ? `<span class="badge ${route}" title="${esc(t(`route.${route}`))}">${esc(t(`badge.${route}`))}</span>` : '';
      const area = room.netFloorArea == null ? '' : number(room.netFloorArea);
      const areaNote = room.area === 'measured' ? ` <span class="measured" title="${esc(t('area.measuredTitle'))}">*</span>` : '';
      return `<tr data-gid="${esc(room.globalId)}"${room === selected ? ' class="selected"' : ''}>`
        + `<td>${esc(room.storey)}</td><td>${esc(room.name)}</td><td>${esc(room.longName)}</td>`
        + `<td class="use"><span class="swatch" style="background:${color}"></span>${code ? `${esc(code)} ${esc(typeName(code))}` : `<em>${esc(t('noType'))}</em>`} ${badge}</td>`
        + `<td class="num">${area}${areaNote}</td><td class="num">${room.height == null ? '' : number(room.height)}</td></tr>`;
    })
    .join('');
  applyView();
}

function renderSummary() {
  /** @type {Map<string, { rooms: number, area: number }>} */
  const sums = new Map();
  let none = 0;
  let noneArea = 0;
  let byName = 0;
  let measured = 0;
  let missing = 0;
  for (const room of rooms) {
    const code = codeOf(room);
    const group = groupOf(code);
    const area = room.netFloorArea ?? 0;
    if (group) {
      const sum = sums.get(group.code) ?? { rooms: 0, area: 0 };
      sum.rooms += 1;
      sum.area += area;
      sums.set(group.code, sum);
    } else {
      none += 1;
      noneArea += area;
    }
    if (routeOf(room) === 'name') byName += 1;
    if (room.area === 'measured') measured += 1;
    if (room.netFloorArea == null) missing += 1;
  }
  const row = (/** @type {string} */ key, /** @type {string} */ color, /** @type {string} */ label, /** @type {number} */ count, /** @type {number} */ area) =>
    `<tr data-group="${key}"${groupFilter === key ? ' class="active"' : ''}><td><span class="swatch" style="background:${color}"></span>${esc(label)}</td>`
    + `<td class="num">${count}</td><td class="num">${number(area)}</td></tr>`;
  const lines = GROUPS.filter((g) => sums.has(g.code)).map((g) => {
    const sum = /** @type {{ rooms: number, area: number }} */ (sums.get(g.code));
    return row(g.code, g.color, `${g.short} ${lang() === 'de' ? g.de : g.en}`, sum.rooms, sum.area);
  });
  if (none) lines.push(row('none', NO_TYPE.color, t('noType'), none, noneArea));
  const nuf = GROUPS.slice(0, 7).reduce((s, g) => s + (sums.get(g.code)?.area ?? 0), 0);
  const total = [...sums.values()].reduce((s, x) => s + x.area, 0) + noneArea;
  $('summary-rows').innerHTML = lines.join('')
    + `<tr class="total"><td>${esc(t('sumNuf'))}</td><td></td><td class="num">${number(nuf)}</td></tr>`
    + `<tr class="total"><td>${esc(t('sumTotal'))}</td><td class="num">${rooms.length}</td><td class="num">${number(total)}</td></tr>`;
  $('checks').textContent = rooms.length ? t('checks', none, byName, measured, missing) : '';
}

/** @param {Room | null} room @param {{ frame?: boolean, scroll?: boolean }} [how] */
function selectRoom(room, how = {}) {
  selected = room;
  applyView();
  for (const tr of document.querySelectorAll('#rooms tr.selected')) tr.classList.remove('selected');
  if (!room) return;
  const tr = document.querySelector(`#rooms tr[data-gid="${CSS.escape(room.globalId)}"]`);
  tr?.classList.add('selected');
  if (how.scroll) tr?.scrollIntoView({ block: 'nearest' });
  const handle = handleOf.get(room.globalId);
  if (viewer && handle !== undefined) {
    viewer.select_only(Uint32Array.of(handle));
    if (how.frame) viewer.fit_elements(Uint32Array.of(handle));
  }
  openRoomPanel(room);
}

// ---- panel ---------------------------------------------------------------------------------------------------------

typeSelect.innerHTML = `<option value="">${esc(t('noneOption'))}</option>`
  + GROUPS.map((g) => `<optgroup label="${esc(g.short)} ${esc(g.de)}">`
    + TYPES.filter(([code]) => groupOf(code) === g).map(([code, name]) => `<option value="${code}">${code} ${esc(name)}</option>`).join('')
    + '</optgroup>').join('');

/** @param {Room} room */
function openRoomPanel(room) {
  document.body.classList.add('panel-open');
  $('panel').dataset.kind = 'room';
  $('panel-kind').textContent = t('roomTitle');
  $('panel-title').textContent = [room.name, room.longName].filter(Boolean).join(' · ');
  const facts = [room.storey, room.netFloorArea == null ? '' : `${number(room.netFloorArea)} m²`, room.height == null ? '' : `${number(room.height)} m`];
  $('panel-facts').textContent = facts.filter(Boolean).join(' · ');
  refreshRoomPanel();
  showProperties(handleOf.get(room.globalId));
}

function refreshRoomPanel() {
  const room = selected;
  if (!room) return;
  typeSelect.value = codeOf(room) ?? '';
  const route = routeOf(room);
  $('panel-route').textContent = t(`route.${route ?? 'none'}`);
  $('panel-route').className = `route ${route ?? 'none'}`;
  const key = sameKey(room);
  const same = key ? rooms.filter((r) => sameKey(r) === key).length : 0;
  const sameButton = /** @type {HTMLButtonElement} */ ($('panel-same'));
  sameButton.hidden = same < 2;
  sameButton.textContent = t('applySame', key, same);
  /** @type {HTMLButtonElement} */ ($('panel-reset')).hidden = !overrides.has(room.globalId);
}

/** @param {number} handle */
function selectElement(handle) {
  selectRoom(null);
  viewer?.select_only(Uint32Array.of(handle));
  document.body.classList.add('panel-open');
  $('panel').dataset.kind = 'element';
  $('panel-kind').textContent = t('elementTitle');
  $('panel-title').textContent = '';
  $('panel-facts').textContent = '';
  showProperties(handle);
}

/** @param {number | undefined} handle */
async function showProperties(handle) {
  const box = $('panel-props');
  box.innerHTML = '';
  const entity = handle === undefined ? undefined : entityOf.get(handle);
  if (entity === undefined) return;
  const run = generation;
  const out = await engine({ type: 'element', sourceId, entityId: entity }).catch(() => null);
  if (!out || run !== generation) return;
  if ($('panel').dataset.kind === 'element' && out.info) {
    $('panel-title').textContent = out.info.name || out.info.type;
    $('panel-facts').textContent = out.info.type;
  }
  const head = out.info ? `<table><tr><th>GlobalId</th><td>${esc(out.info.globalId)}</td></tr></table>` : '';
  box.innerHTML = head + out.properties
    .map((/** @type {{ pset: string, props: { name: string, value: string }[] }} */ set) =>
      `<h4>${esc(set.pset)}</h4><table>${set.props.map((p) => `<tr><th>${esc(p.name)}</th><td>${esc(p.value)}</td></tr>`).join('')}</table>`)
    .join('');
}

function closePanel() {
  document.body.classList.remove('panel-open');
}

/** A use type set by hand on some rooms: book, summary, colours and panel follow. */
function changed() {
  renderBook();
  refreshRoomPanel();
}

typeSelect.addEventListener('change', () => {
  if (!selected) return;
  overrides.set(selected.globalId, typeSelect.value);
  changed();
});
$('panel-same').addEventListener('click', () => {
  if (!selected) return;
  const key = sameKey(selected);
  const code = codeOf(selected) ?? '';
  for (const room of rooms) if (sameKey(room) === key) overrides.set(room.globalId, code);
  changed();
});
$('panel-reset').addEventListener('click', () => {
  if (!selected) return;
  overrides.delete(selected.globalId);
  changed();
});
$('panel-close').addEventListener('click', () => {
  closePanel();
  selectRoom(null);
  viewer?.clear_selection();
});

// ---- export --------------------------------------------------------------------------------------------------------

/** @param {string} name @param {BlobPart} data @param {string} type */
function download(name, data, type) {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

$('export-cafm').addEventListener('click', async () => {
  if (!file) return;
  const run = generation;
  status(t('exporting'));
  try {
    const out = await roomsEngine({ file, name: stem, overrides: Object.fromEntries(overrides) });
    if (run !== generation) return;
    const name = `${stem}.cafm-connect.ifcxml`;
    download(name, out.data, 'application/xml');
    const report = out.report;
    status(t('exportDone', name, report.rooms, report.rooms - (report.roomUse?.none ?? 0)));
  } catch (err) {
    status(t('error', err instanceof Error ? err.message : String(err)));
  }
});

$('export-csv').addEventListener('click', () => {
  if (!rooms.length) return;
  const de = lang() === 'de';
  const sep = de ? ';' : ',';
  /** @param {unknown} v */
  const cell = (v) => {
    const rounded = typeof v === 'number' ? String(Math.round(v * 100) / 100) : '';
    const s = typeof v === 'number' ? (de ? rounded.replace('.', ',') : rounded) : String(v ?? '');
    return s.includes(sep) || /["\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const head = ['col.storey', 'col.room', 'col.longName', 'col.use', 'col.useName', 'col.source', 'col.area', 'col.areaSource', 'col.height'].map((k) => t(k));
  const lines = [[...head, 'GlobalId'].map(cell).join(sep)];
  for (const room of [...rooms].sort(compare)) {
    const code = codeOf(room);
    const route = routeOf(room);
    lines.push([room.storey, room.name, room.longName, code, code ? typeName(code) : '', route ? t(`route.${route}`) : '',
      room.netFloorArea, room.area ? t(`area.${room.area}`) : '', room.height, room.globalId].map(cell).join(sep));
  }
  download(`${stem}.rooms.csv`, `﻿${lines.join('\r\n')}\r\n`, 'text/csv');
});

// ---- wiring --------------------------------------------------------------------------------------------------------

$('samples').innerHTML = SAMPLES.map((s) =>
  `<li><button data-url="${esc(s.url)}"><strong data-i18n="sample.${s.key}"></strong><span data-i18n="sample.${s.key}.note"></span></button></li>`).join('');
applyTexts();
$('samples').addEventListener('click', (e) => {
  const button = /** @type {HTMLElement} */ (e.target).closest('button');
  if (button?.dataset.url) void openUrl(button.dataset.url);
});
for (const id of ['choose', 'open']) $(id).addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', () => {
  const chosen = fileInput.files?.[0];
  if (chosen) void open(chosen, chosen.name);
  fileInput.value = '';
});
addEventListener('dragover', (e) => {
  e.preventDefault();
  document.body.classList.add('dragging');
});
addEventListener('dragleave', (e) => {
  if (!e.relatedTarget) document.body.classList.remove('dragging');
});
addEventListener('drop', (e) => {
  e.preventDefault();
  document.body.classList.remove('dragging');
  const dropped = e.dataTransfer?.files[0];
  if (dropped) void open(dropped, dropped.name);
});
$('home').addEventListener('click', () => document.body.classList.remove('loaded'));
$('lang').addEventListener('click', () => {
  setLang(lang() === 'de' ? 'en' : 'de');
  const storey = filterStorey.value;
  fillStoreys();
  filterStorey.value = storey;
  renderBook();
  if (selected) openRoomPanel(selected);
  if (!viewer) $('no-3d').textContent = t('noWebgpu');
});
$('fit').addEventListener('click', () => {
  const handles = filterStorey.value || groupFilter || filterText.value
    ? visibleRooms().map((r) => handleOf.get(r.globalId)).filter((h) => h !== undefined)
    : [];
  viewer?.fit_elements(Uint32Array.from(/** @type {number[]} */ (handles)));
});
buildingMode.addEventListener('change', applyView);
for (const el of [filterText, filterStorey, filterShow]) el.addEventListener('input', renderBook);
$('summary-rows').addEventListener('click', (e) => {
  const tr = /** @type {HTMLElement} */ (e.target).closest('tr[data-group]');
  if (!(tr instanceof HTMLElement)) return;
  groupFilter = groupFilter === tr.dataset.group ? null : tr.dataset.group ?? null;
  renderBook();
});
$('rooms').addEventListener('click', (e) => {
  const tr = /** @type {HTMLElement} */ (e.target).closest('tr[data-gid]');
  const room = tr instanceof HTMLElement ? rooms.find((r) => r.globalId === tr.dataset.gid) : undefined;
  if (room) selectRoom(room, { frame: true });
});
for (const th of document.querySelectorAll('#book thead th[data-sort]')) {
  th.addEventListener('click', () => {
    const key = /** @type {HTMLElement} */ (th).dataset.sort ?? 'storey';
    sortDir = key === sortKey ? -sortDir : 1;
    sortKey = key;
    renderBook();
  });
}
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') $('panel-close').click();
});

const start = params.get('load');
if (start) void openUrl(new URL(start, location.href).href);
