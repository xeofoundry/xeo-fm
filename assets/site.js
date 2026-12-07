// Language of the site pages: German or English, as the app (the same stored choice, `xeo-fm.lang`). Both texts sit in
// the page as `data-lang` blocks; site.css shows those of the page's language.
/** @param {string | null} value */
const pick = (value) => (value && value.toLowerCase().startsWith('de') ? 'de' : 'en');
const stored = (() => {
  try {
    return localStorage.getItem('xeo-fm.lang');
  } catch {
    return null;
  }
})();
const asked = new URLSearchParams(location.search).get('lang');
document.documentElement.lang = pick(asked || stored || navigator.language);

for (const button of document.querySelectorAll('[data-toggle-lang]')) {
  button.addEventListener('click', () => {
    const next = document.documentElement.lang === 'de' ? 'en' : 'de';
    document.documentElement.lang = next;
    try {
      localStorage.setItem('xeo-fm.lang', next);
    } catch {
      // private mode: the choice lasts for this page only
    }
  });
}
