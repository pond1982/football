import { STR, renderLeagueTabs, renderMatches, renderTable, renderNews, renderUpdated, renderWatch, newsFor, viewHref } from './render.js';

const VIEWS = ['matches', 'watch', 'table', 'news'];
const $ = (id) => document.getElementById(id);
const wide = window.matchMedia('(min-width: 64rem)');
const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;

let data = null;
let lang = 'th';
try { const saved = localStorage.getItem('lang'); if (saved === 'en' || saved === 'th') lang = saved; } catch { /* storage blocked */ }

function route() {
  const [, league, view] = location.hash.split('/');
  const ids = data ? data.leagues.map((l) => l.id).concat('all') : null;
  return {
    league: league && (!ids || ids.includes(league)) ? league : 'eng.1',
    view: VIEWS.includes(view) ? view : 'matches', // old #/league/fixtures and /results links land here
  };
}

function render() {
  const S = STR[lang];
  const { league, view } = route();
  document.documentElement.lang = lang;
  document.body.dataset.view = view;
  document.querySelectorAll('.lang button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = S[el.dataset.i18n]; });
  $('leagues-nav').setAttribute('aria-label', S.leagues);
  $('views').setAttribute('aria-label', S.views);
  document.querySelector('.skip').textContent = lang === 'th' ? 'ข้ามไปที่โปรแกรม' : 'Skip to matches';

  const shown = view;
  $('views').querySelectorAll('a').forEach((a) => {
    a.href = viewHref(league, a.dataset.view);
    a.textContent = S[a.dataset.view];
    if (a.dataset.view === shown) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  if (!data) return;

  const now = Date.now();
  const lg = data.leagues.find((l) => l.id === league);
  const name = (l) => (lang === 'th' ? l.th : l.name);
  const label = (id) => data.watch?.leagues?.[id]?.label;
  const matches = lg ? lg.matches.map((m) => ({ ...m, watch: label(lg.id) })) : data.leagues
    .flatMap((l) => l.matches.map((m) => ({ ...m, league: name(l), watch: label(l.id) })))
    .sort((a, b) => a.date.localeCompare(b.date));

  $('leagues').innerHTML = renderLeagueTabs(data.leagues, league, lang);
  $('title').textContent = lg ? name(lg) : S.all;
  document.title = `${lg ? name(lg) : S.all}: ${S.fixtures}, ${S.results}, ${S.table}`;
  $('matches').innerHTML = renderMatches(matches, { lang, tz, now, showLeague: !lg });
  $('watch').innerHTML = renderWatch(data.watch, league, data.leagues, lang);
  $('table').innerHTML = renderTable(lg ? lg.table : [], lang);
  $('news').innerHTML = renderNews(newsFor(data.news, league, lang), { lang, now });
  $('updated').innerHTML = `${renderUpdated(data.updated, { lang })} (${tz === 'Asia/Bangkok' ? S.thaiTime : S.localTime})`;

  const cur = $('leagues').querySelector('[aria-current]');
  if (cur) {
    const strip = $('leagues'), a = cur.getBoundingClientRect(), b = strip.getBoundingClientRect();
    if (a.left < b.left + 16 || a.right > b.right - 16) strip.scrollLeft += a.left - b.left - (b.width - a.width) / 2;
  }
}

async function load() {
  const notice = $('notice');
  if (!$('matches').children.length) $('matches').innerHTML = '<div class="skeleton"></div>'.repeat(8);
  try {
    const res = await fetch(`data/data.json?d=${new Date().toISOString().slice(0, 13)}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    data = await res.json();
    notice.hidden = true;
  } catch (e) {
    // Keep whatever the page already shows (the pre-rendered sheet) and offer a retry.
    $('notice-text').textContent = STR[lang].loadError;
    $('retry').textContent = STR[lang].retry;
    notice.hidden = false;
    if ($('matches').querySelector('.skeleton')) $('matches').innerHTML = '';
  }
  render();
}

$('retry').addEventListener('click', load);
document.querySelector('.lang').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-lang]');
  if (!b) return;
  lang = b.dataset.lang;
  try { localStorage.setItem('lang', lang); } catch { /* storage blocked */ }
  render();
});
window.addEventListener('hashchange', () => { render(); window.scrollTo({ top: 0 }); });
wide.addEventListener('change', render);
// A crest that fails to load becomes a plain placeholder block.
document.addEventListener('error', (e) => {
  const img = e.target;
  if (img instanceof HTMLImageElement && img.classList.contains('crest')) {
    const s = document.createElement('span');
    s.className = 'crest crest-none';
    s.setAttribute('aria-hidden', 'true');
    img.replaceWith(s);
  }
}, true);

render();
load();
