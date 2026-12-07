// @ts-check
// Room use types of DIN 277-2 as the CAFM-Connect catalogue "Raumnutzungsarten nach DIN 277-2" lists them: codes and
// short names only. The engine writes the same list into every CAFM-Connect export.

/** @typedef {{ code: string, de: string, en: string, short: string, tint: number, color: string }} Group */

/**
 * The nine groups. `tint` is the viewer's palette entry for rooms of the group (`Viewer.set_element_tint`), `color` the
 * same colour for the page.
 * @type {Group[]}
 */
export const GROUPS = [
  { code: 'NF1', short: 'NUF 1', de: 'Wohnen und Aufenthalt', en: 'Living and recreation', tint: 8, color: '#ebc71a' },
  { code: 'NF2', short: 'NUF 2', de: 'Büroarbeit', en: 'Office work', tint: 4, color: '#1a59d9' },
  { code: 'NF3', short: 'NUF 3', de: 'Produktion, Experimente, Arbeit', en: 'Production, laboratories, work', tint: 10, color: '#7a471f' },
  { code: 'NF4', short: 'NUF 4', de: 'Lagern, Verteilen und Verkaufen', en: 'Storage, distribution, sales', tint: 3, color: '#f2730d' },
  { code: 'NF5', short: 'NUF 5', de: 'Bildung, Kultur und Unterricht', en: 'Education, culture, teaching', tint: 5, color: '#9e33bf' },
  { code: 'NF6', short: 'NUF 6', de: 'Heilen und Pflegen', en: 'Healthcare', tint: 9, color: '#ed73a6' },
  { code: 'NF7', short: 'NUF 7', de: 'Sonstige Nutzflächen', en: 'Other usable areas', tint: 7, color: '#0d8c8c' },
  { code: 'TF8', short: 'TF 8', de: 'Technische Anlagen', en: 'Technical installations', tint: 2, color: '#cc1414' },
  { code: 'VF9', short: 'VF 9', de: 'Verkehrserschließung, -sicherung', en: 'Circulation', tint: 1, color: '#1a9e38' },
];

/** Rooms without a type: magenta, so they stand out in the model. */
export const NO_TYPE = { tint: 15, color: '#d91ab3' };

/** @type {[string, string][]} code, short name */
export const TYPES = [
  ['1.1', 'Wohnräume'],
  ['1.2', 'Gemeinschaftsräume'],
  ['1.3', 'Pausenräume'],
  ['1.4', 'Warteräume'],
  ['1.5', 'Speiseräume'],
  ['1.6', 'Hafträume'],
  ['2.1', 'Büroräume'],
  ['2.2', 'Grossraumbüros'],
  ['2.3', 'Besprechungsräume'],
  ['2.4', 'Konstruktionsräume'],
  ['2.5', 'Schalterräume'],
  ['2.6', 'Bedienungsräume'],
  ['2.7', 'Aufsichtsräume'],
  ['2.8', 'Bürotechnikräume'],
  ['2.9', 'Sonstige Büroflächen'],
  ['3.1', 'Werkhallen'],
  ['3.2', 'Werkstätten'],
  ['3.3', 'Technologische Labors'],
  ['3.4', 'Physikal-, Elektrotechniklabors'],
  ['3.5', 'Chemisch-, Biologische Labors'],
  ['3.6', 'Räume für Tierhaltung'],
  ['3.7', 'Räume für Pflanzenzucht'],
  ['3.8', 'Küchen'],
  ['3.9', 'Sonderarbeitsräume'],
  ['4.1', 'Lagerräume'],
  ['4.2', 'Sammlungsräume, Archive'],
  ['4.3', 'Kühlräume'],
  ['4.4', 'Annahme- und Ausgaberäume'],
  ['4.5', 'Verkaufsräume'],
  ['4.6', 'Ausstellungsräume'],
  ['4.9', 'Sonstige Lagerräume'],
  ['5.1', 'Unterrichtsräume mit festem Gestühl'],
  ['5.2', 'Unterrichts- und Übungsräume'],
  ['5.3', 'Besondere Unterrichtsräume'],
  ['5.4', 'Bibliotheksräume'],
  ['5.5', 'Sporträume'],
  ['5.6', 'Versammlungsräume'],
  ['5.7', 'Bühnen- und Studioräume'],
  ['5.8', 'Schauräume'],
  ['5.9', 'Sakralräume'],
  ['6.1', 'Räume mit allgemeiner medizinischer Ausstattung'],
  ['6.2', 'Räume mit besonderer medizinischer Ausstattung'],
  ['6.3', 'Räume für operative Eingriffe, Endoskopien und Entbindungen'],
  ['6.4', 'Räume für Strahlendiagnostik'],
  ['6.5', 'Räume für Strahlentherapie'],
  ['6.6', 'Rehabilitation und Physiotherapie'],
  ['6.7', 'Allgemeine Bettenräume'],
  ['6.8', 'Besondere Bettenräume'],
  ['6.9', 'Sonstige Pflegeräume'],
  ['7.1', 'Sanitärräume'],
  ['7.2', 'Garderoben'],
  ['7.3', 'Abstellräume'],
  ['7.4', 'Fahrzeugabstellfläche'],
  ['7.5', 'Fahrgastflächen'],
  ['7.6', 'Räume für zentrale Technik'],
  ['7.7', 'Schutzräume'],
  ['7.8', 'Waschräume'],
  ['7.9', 'Sonstige Räume'],
  ['8.1', 'Abwasser, Gase, Wasserversorgung'],
  ['8.2', 'Heizung, Brauchwassererwärmung'],
  ['8.3', 'Raumlufttechnische Anlagen'],
  ['8.4', 'Elektr. Stromversorgung'],
  ['8.5', 'Fernmeldetechnik'],
  ['8.6', 'Aufzugs- und Förderanlagen'],
  ['8.9', 'Sonstige betriebstechnische Anlagen'],
  ['9.1', 'Flure / Hallen'],
  ['9.2', 'Treppen'],
  ['9.3', 'Schächte für Förderanlagen'],
  ['9.4', 'Fahrzeugverkehrsflächen'],
  ['9.9', 'Sonstige Verkehrsflächen'],
];

const NAMES = new Map(TYPES);

/** @param {string} code */
export const typeName = (code) => NAMES.get(code) ?? '';

/**
 * The group of a type: the first digit of its code.
 * @param {string | null | undefined} code
 * @returns {Group | undefined}
 */
export const groupOf = (code) => (code ? GROUPS[Number(code[0]) - 1] : undefined);
