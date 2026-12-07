// @ts-check
// German and English texts of the app. `data-i18n` (text), `data-i18n-title` and `data-i18n-placeholder` name a key;
// longer passages sit in the page twice, as `data-lang="de"` and `data-lang="en"` blocks, and CSS shows the one of
// the page's language.

/** @type {Record<'de' | 'en', Record<string, string>>} */
const TEXTS = {
  de: {
    title: 'xeo-fm – Raumbuch aus BIM-Modellen',
    open: 'Öffnen',
    exportCafm: 'CAFM-Connect exportieren',
    exportCafmTitle: 'CAFM-Connect 3.0 (ifcXML) mit Räumen, Flächen, Nutzungsarten und Raumkörpern speichern',
    exportCsv: 'Raumbuch (CSV)',
    about: 'Info',
    language: 'English',
    fit: 'Einpassen',
    building: 'Gebäude',
    'building.show': 'sichtbar',
    'building.ghost': 'transparent',
    'building.hide': 'aus',
    startTitle: 'Räume aus BIM-Modellen für das Facility Management',
    startText: 'IFC (.ifc, .ifczip) oder CAFM-Connect (.ifcxml) öffnen. Die Datei bleibt auf Ihrem Rechner: xeo-fm arbeitet im Browser und lädt nichts hoch.',
    choose: 'Datei wählen',
    dropHint: 'oder hierher ziehen',
    samplesTitle: 'Beispiele',
    samplesNote: 'Die Beispiele kommen direkt von GitHub (Dateien ihrer Herausgeber).',
    'sample.wuppertal': 'Geschäftshaus Wuppertal',
    'sample.wuppertal.note': 'IFC4, georeferenziert, Läden, Büros, Tiefgarage · xeo-fm Showcase',
    'sample.fzk': 'FZK-Haus',
    'sample.fzk.note': 'Architektenmodell, IFC4 · KIT Karlsruhe',
    'sample.duplex': 'Duplex',
    'sample.duplex.note': 'Architektenmodell, IFC2x3 · buildingSMART',
    'sample.reference': 'CAFM-Connect Referenzdatei',
    'sample.reference.note': 'ifcXML mit Wänden und Türen · CAFM RING',
    'sample.berlin': 'CAFM-Connect Beispiel Berlin',
    'sample.berlin.note': 'ifcXML, 682 Räume, ohne Geometrie · CAFM RING',
    'sample.container': 'CAFM-Connect Dokumentcontainer',
    'sample.container.note': '.ifczip mit Dokumenten · CAFM RING',
    downloading: '{0} wird geladen … {1}',
    reading: 'Modell wird gelesen: {0} {1} %',
    'phase.parse': 'Einlesen',
    'phase.geom': 'Geometrie',
    'phase.pack': 'Aufbereiten',
    ready: '{0}: {1} Räume auf {2} Geschossen',
    noRooms: 'Das Modell enthält keine Räume (IfcSpace).',
    noGeometry: 'Diese Datei enthält keine Geometrie: Raumbuch ohne 3D.',
    noRoomBodies: 'Die Räume dieser Datei haben keine Raumkörper: das 3D zeigt nur das Gebäude.',
    noWebgpu: 'Dieser Browser zeigt kein 3D (WebGPU fehlt; Chrome oder Edge ab Version 113). Raumbuch und Export funktionieren trotzdem.',
    error: 'Fehler: {0}',
    exporting: 'CAFM-Connect-Datei wird geschrieben …',
    exportDone: '{0} gespeichert: {1} Räume, {2} mit Nutzungsart',
    'col.storey': 'Geschoss',
    'col.room': 'Raum',
    'col.longName': 'Bezeichnung',
    'col.use': 'Nutzungsart (DIN 277)',
    'col.useName': 'Nutzungsart',
    'col.source': 'Quelle',
    'col.area': 'NRF m²',
    'col.areaSource': 'Fläche aus',
    'col.height': 'Höhe m',
    filter: 'Räume filtern …',
    allStoreys: 'Alle Geschosse',
    'show.all': 'Alle Räume',
    'show.none': 'Ohne Nutzungsart',
    'show.name': 'Vorschläge aus dem Namen',
    'show.hand': 'Von Hand gesetzt',
    shown: '{0} von {1} Räumen',
    'route.classification': 'Klassifikation im Modell',
    'route.property': 'Merkmal im Modell',
    'route.name': 'Vorschlag aus dem Raumnamen: bitte prüfen',
    'route.hand': 'Von Hand gesetzt',
    'route.none': 'Keine Nutzungsart gefunden',
    'badge.classification': 'K',
    'badge.property': 'M',
    'badge.name': 'N',
    'badge.hand': 'H',
    'area.model': 'Modell',
    'area.measured': 'gemessen',
    'area.measuredTitle': 'Am Raumkörper gemessen (Grundfläche des Körpers, ohne Putzabzug)',
    summaryTitle: 'Flächenbilanz nach DIN 277',
    sumNuf: 'Nutzungsfläche NUF 1–7',
    sumTotal: 'Netto-Raumfläche gesamt',
    noType: 'Ohne Nutzungsart',
    rooms: 'Räume',
    checks: 'Prüfen: {0} ohne Nutzungsart · {1} Vorschläge aus Namen · {2} Flächen gemessen · {3} ohne Fläche',
    groupFilterHint: 'Klick auf eine Zeile filtert das Raumbuch',
    roomTitle: 'Raum',
    elementTitle: 'Bauteil',
    useType: 'Nutzungsart nach DIN 277',
    noneOption: '– keine –',
    applySame: 'Für alle „{0}“ übernehmen ({1})',
    resetType: 'Wie im Modell',
    properties: 'Eigenschaften',
    close: 'Schließen',
    viewHint: 'Ziehen: drehen · rechte Taste oder Umschalt: verschieben · Rad: zoomen · Klick: auswählen',
  },
  en: {
    title: 'xeo-fm – room book from BIM models',
    open: 'Open',
    exportCafm: 'Export CAFM-Connect',
    exportCafmTitle: 'Save CAFM-Connect 3.0 (ifcXML) with rooms, areas, use types and room bodies',
    exportCsv: 'Room book (CSV)',
    about: 'About',
    language: 'Deutsch',
    fit: 'Fit',
    building: 'Building',
    'building.show': 'visible',
    'building.ghost': 'transparent',
    'building.hide': 'hidden',
    startTitle: 'Rooms of BIM models for facility management',
    startText: 'Open IFC (.ifc, .ifczip) or CAFM-Connect (.ifcxml). The file stays on your computer: xeo-fm runs in the browser and uploads nothing.',
    choose: 'Choose a file',
    dropHint: 'or drop it here',
    samplesTitle: 'Samples',
    samplesNote: 'The samples load straight from GitHub (files of their publishers).',
    'sample.wuppertal': 'Commercial building Wuppertal',
    'sample.wuppertal.note': 'IFC4, georeferenced, shops, offices, car park · xeo-fm showcase',
    'sample.fzk': 'FZK-Haus',
    'sample.fzk.note': 'Architect model, IFC4 · KIT Karlsruhe',
    'sample.duplex': 'Duplex',
    'sample.duplex.note': 'Architect model, IFC2x3 · buildingSMART',
    'sample.reference': 'CAFM-Connect reference file',
    'sample.reference.note': 'ifcXML with walls and doors · CAFM RING',
    'sample.berlin': 'CAFM-Connect sample Berlin',
    'sample.berlin.note': 'ifcXML, 682 rooms, no geometry · CAFM RING',
    'sample.container': 'CAFM-Connect document container',
    'sample.container.note': '.ifczip with documents · CAFM RING',
    downloading: 'Loading {0} … {1}',
    reading: 'Reading the model: {0} {1} %',
    'phase.parse': 'parse',
    'phase.geom': 'geometry',
    'phase.pack': 'pack',
    ready: '{0}: {1} rooms on {2} storeys',
    noRooms: 'The model has no rooms (IfcSpace).',
    noGeometry: 'This file has no geometry: room book without 3D.',
    noRoomBodies: 'The rooms of this file have no bodies: the 3D shows the building only.',
    noWebgpu: 'This browser shows no 3D (no WebGPU; Chrome or Edge 113 or newer). The room book and the export still work.',
    error: 'Error: {0}',
    exporting: 'Writing the CAFM-Connect file …',
    exportDone: '{0} saved: {1} rooms, {2} with a use type',
    'col.storey': 'Storey',
    'col.room': 'Room',
    'col.longName': 'Name',
    'col.use': 'Use type (DIN 277)',
    'col.useName': 'Use type',
    'col.source': 'Source',
    'col.area': 'Net m²',
    'col.areaSource': 'Area from',
    'col.height': 'Height m',
    filter: 'Filter rooms …',
    allStoreys: 'All storeys',
    'show.all': 'All rooms',
    'show.none': 'Without a use type',
    'show.name': 'Suggested from the name',
    'show.hand': 'Set by hand',
    shown: '{0} of {1} rooms',
    'route.classification': 'Classification in the model',
    'route.property': 'Property in the model',
    'route.name': 'Suggested from the room name: please check',
    'route.hand': 'Set by hand',
    'route.none': 'No use type found',
    'badge.classification': 'C',
    'badge.property': 'P',
    'badge.name': 'N',
    'badge.hand': 'H',
    'area.model': 'model',
    'area.measured': 'measured',
    'area.measuredTitle': 'Measured on the room body (footprint of the body, no plaster deduction)',
    summaryTitle: 'Area summary per DIN 277',
    sumNuf: 'Usable area NUF 1–7',
    sumTotal: 'Total net room area',
    noType: 'Without a use type',
    rooms: 'rooms',
    checks: 'Check: {0} without a use type · {1} suggested from names · {2} areas measured · {3} without an area',
    groupFilterHint: 'Click a row to filter the room book',
    roomTitle: 'Room',
    elementTitle: 'Element',
    useType: 'Use type per DIN 277',
    noneOption: '– none –',
    applySame: 'Apply to all "{0}" ({1})',
    resetType: 'As in the model',
    properties: 'Properties',
    close: 'Close',
    viewHint: 'Drag: orbit · right button or Shift: pan · wheel: zoom · click: select',
  },
};

/** @param {string | null | undefined} value @returns {'de' | 'en'} */
const pick = (value) => (value?.toLowerCase().startsWith('de') ? 'de' : 'en');

/** @type {'de' | 'en'} */
let current = pick(localStorage.getItem('xeo-fm.lang') ?? navigator.language);

export const lang = () => current;

/**
 * @param {string} key
 * @param {...(string | number)} args
 */
export function t(key, ...args) {
  const text = TEXTS[current][key] ?? TEXTS.de[key] ?? key;
  return text.replace(/\{(\d)\}/g, (_, i) => String(args[Number(i)] ?? ''));
}

/** @param {string} value @param {boolean} [remember] */
export function setLang(value, remember = true) {
  current = pick(value);
  if (remember) localStorage.setItem('xeo-fm.lang', current);
  applyTexts();
}

export function applyTexts() {
  document.documentElement.lang = current;
  document.title = t('title');
  for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = t(/** @type {HTMLElement} */ (el).dataset.i18n ?? '');
  for (const el of document.querySelectorAll('[data-i18n-title]')) el.setAttribute('title', t(/** @type {HTMLElement} */ (el).dataset.i18nTitle ?? ''));
  for (const el of document.querySelectorAll('[data-i18n-placeholder]')) {
    el.setAttribute('placeholder', t(/** @type {HTMLElement} */ (el).dataset.i18nPlaceholder ?? ''));
  }
}

/** @param {number} value @param {number} [digits] */
export const number = (value, digits = 2) =>
  value.toLocaleString(current === 'de' ? 'de-DE' : 'en-GB', { minimumFractionDigits: digits, maximumFractionDigits: digits });
