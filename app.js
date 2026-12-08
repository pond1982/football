import { STR, esc, crest, teamKey, teamHref, viewHref, newsFor, toICS,
  renderLeagueTabs, renderMatches, renderTable, renderNews, renderUpdated, renderWatch,
  renderLeaders, renderDetail, renderTools, renderFavChips } from './render.js';
import { ESPN, espnEvent, parseSummary } from './espn.js';

const BRAND = 'เปิดบอล';
const VIEWS = ['matches', 'watch', 'table', 'news'];
const $ = (id) => document.getElementById(id);
const wide = window.matchMedia('(min-width: 64rem)');
const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;

let data = null;
let lang = 'th';
try { const saved = localStorage.getItem('lang'); if (saved === 'en' || saved === 'th') lang = saved; } catch { /* storage blocked */ }
let favs = new Set();
try { const f = JSON.parse(localStorage.getItem('favs') || '[]'); if (Array.isArray(f)) favs = new Set(f.filter((x) => typeof x === 'string')); } catch { /* storage blocked */ }
const saveFavs = () => { try { localStorage.setItem('favs', JSON.stringify([...favs])); } catch { /* storage blocked */ } };

const open = new Set();   // match ids whose details are open
const sums = new Map();   // match id -> { state: 'loading' | 'done', sum }
let shown = new Map();    // match id -> match, for what is on screen now
let teams = [];           // search index

function route() {
  const p = location.hash.split('/');
  const view = (v) => (VIEWS.includes(v) ? v : 'matches'); // old #/league/fixtures and /results links land on matches
  if (p[1] === 'team' && p[2]) {
    let team = '';
    try { team = decodeURIComponent(p[2]); } catch { /* bad escape */ }
    if (team) return { scope: 'team', team, key: `team/${encodeURIComponent(team)}`, view: view(p[3]) };
  }
  const ids = data ? data.leagues.map((l) => l.id) : null;
  const s = p[1];
  const scope = s === 'all' || s === 'mine' ? s : (s && (!ids || ids.includes(s)) ? s : 'eng.1');
  return { scope, team: null, key: scope, view: view(p[2]) };
}

const plays = (m, name) => teamKey(m.home) === name || teamKey(m.away) === name;
const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

function render() {
  const S = STR[lang];
  const { scope, team, key, view } = route();
  document.documentElement.lang = lang;
  document.body.dataset.view = view;
  document.querySelectorAll('.lang button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = S[el.dataset.i18n]; });
  $('leagues-nav').setAttribute('aria-label', S.leagues);
  $('views').setAttribute('aria-label', S.views);
  $('q').placeholder = S.search;
  $('q').setAttribute('aria-label', S.search);
  $('mine').setAttribute('aria-label', S.mine);
  $('theme').setAttribute('aria-label', S.dark);
  syncTheme();
  if (scope === 'mine') $('mine').setAttribute('aria-current', 'page'); else $('mine').removeAttribute('aria-current');
  document.querySelector('.skip').textContent = lang === 'th' ? 'ข้ามไปที่โปรแกรม' : 'Skip to matches';

  $('views').querySelectorAll('a').forEach((a) => {
    a.href = viewHref(key, a.dataset.view);
    a.textContent = S[a.dataset.view];
    if (a.dataset.view === view) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  if (!data) return;

  const now = Date.now();
  const name = (l) => (lang === 'th' ? l.th : l.name);
  const label = (id) => data.watch?.leagues?.[id]?.label;
  const lg = data.leagues.find((l) => l.id === scope);
  const every = data.leagues
    .flatMap((l) => l.matches.map((m) => ({ ...m, lid: l.id, league: name(l), watch: label(l.id) })))
    .sort((a, b) => a.date.localeCompare(b.date));
  const matches = lg ? every.filter((m) => m.lid === lg.id)
    : scope === 'mine' ? every.filter((m) => favs.has(teamKey(m.home)) || favs.has(teamKey(m.away)))
    : scope === 'team' ? every.filter((m) => plays(m, team))
    : every;
  shown = new Map(matches.map((m) => [m.id, m]));

  // The side panels follow one league: the one picked, or a team's own league.
  let side = lg;
  if (scope === 'team') {
    const inTable = (l) => l.table.some((g) => g.rows.some((r) => teamKey(r) === team));
    side = data.leagues.filter((l) => !l.id.startsWith('uefa.')).find(inTable) || data.leagues.find(inTable)
      || data.leagues.find((l) => l.matches.some((m) => plays(m, team)));
  }
  const title = lg ? name(lg) : scope === 'mine' ? S.mine : scope === 'team' ? team : S.all;

  $('leagues').innerHTML = renderLeagueTabs(data.leagues, scope, lang);
  $('title').textContent = title;
  document.title = `${title}: ${S.fixtures}, ${S.results}, ${S.table} | ${BRAND}`;
  const upcoming = matches.some((m) => new Date(m.date).getTime() > now);
  const base = `${location.host}${location.pathname.replace(/[^/]*$/, '')}`;
  $('tools').innerHTML = renderTools({
    lang, favs, team,
    calFile: lg ? `cal/${lg.id}.ics` : '',
    subUrl: lg && location.protocol === 'https:' ? `webcal://${base}cal/${lg.id}.ics` : '',
    blob: !lg && upcoming,
  });

  $('matches').innerHTML = (scope === 'mine' ? renderFavChips(favs, lang) : '')
    + (scope === 'mine' && !favs.size ? `<div class="empty"><p>${esc(S.noFavs)}</p></div>`
      : renderMatches(matches, { lang, tz, now, showLeague: !lg, favs }));
  $('watch').innerHTML = renderWatch(data.watch, side ? side.id : 'all', data.leagues, lang);
  $('table').innerHTML = renderTable(side ? side.table : [], lang, { favs, hl: team });
  $('leaders').innerHTML = side ? renderLeaders(side.leaders, lang) : '';

  let news = newsFor(data.news, side ? side.id : 'all', lang);
  const names = scope === 'team' ? [team] : scope === 'mine' ? [...favs] : [];
  if (names.length) {
    const short = new Map(teams.map((t) => [t.k, t.name]));
    const keys = names.flatMap((n) => [n, short.get(n)]).filter(Boolean).map((n) => n.toLowerCase());
    const own = (data.news || []).filter((n) => keys.some((k) => n.t.toLowerCase().includes(k)) && (lang === 'th' || n.lang === 'en'));
    if (own.length >= 3 || scope === 'mine') news = [...own, ...news.filter((n) => !own.includes(n))].slice(0, 12);
  }
  $('news').innerHTML = renderNews(news, { lang, now });

  const stamp = `${renderUpdated(data.updated, { lang })} (${tz === 'Asia/Bangkok' ? S.thaiTime : S.localTime})`;
  $('updated').innerHTML = stamp;
  $('updated-foot').innerHTML = stamp;

  for (const id of [...open]) {
    const li = $('matches').querySelector(`[data-id="${CSS.escape(id)}"]`);
    if (li) showDetail(li); else open.delete(id);
  }

  const cur = $('leagues').querySelector('[aria-current]');
  if (cur) {
    const strip = $('leagues'), a = cur.getBoundingClientRect(), b = strip.getBoundingClientRect();
    if (a.left < b.left + 16 || a.right > b.right - 16) strip.scrollLeft += a.left - b.left - (b.width - a.width) / 2;
  }
}

/* ---------- Match details ---------- */
function showDetail(li, fresh) {
  const m = shown.get(li.dataset.id);
  if (!m) return;
  li.querySelector('.m-detail')?.remove();
  li.querySelector('.m-open')?.setAttribute('aria-expanded', 'true');
  const got = sums.get(m.id);
  li.insertAdjacentHTML('beforeend', renderDetail(m, { lang, favs, sum: got?.sum, state: got?.state }));
  if (fresh) li.querySelector('.m-detail')?.classList.add('is-new');
}

async function toggleDetail(li) {
  const id = li.dataset.id, m = shown.get(id);
  if (!m) return;
  if (open.has(id)) {
    open.delete(id);
    li.querySelector('.m-detail')?.remove();
    li.querySelector('.m-open')?.setAttribute('aria-expanded', 'false');
    return;
  }
  open.add(id);
  // ESPN has statistics and line-ups once a match is close to kick-off; ask only then.
  const near = new Date(m.date).getTime() - Date.now() < 2 * 3600e3;
  if (id.startsWith('e') && near && !sums.has(id) && m.status !== 'postponed' && m.status !== 'canceled') {
    sums.set(id, { state: 'loading' });
    showDetail(li, true);
    try {
      const res = await fetch(`${ESPN}/${encodeURIComponent(m.lid)}/summary?event=${encodeURIComponent(id.slice(1))}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      sums.set(id, { state: 'done', sum: parseSummary(await res.json()) });
    } catch { sums.set(id, { state: 'done', sum: null }); }
    const again = $('matches').querySelector(`[data-id="${CSS.escape(id)}"]`);
    if (again && open.has(id)) showDetail(again);
    return;
  }
  showDetail(li, true);
}

/* ---------- Live scores: ask ESPN for matches that have kicked off since the daily update ---------- */
const gaveUp = new Set();
const bumped = new Set();
let ticking = false;
async function liveTick() {
  if (!data || document.hidden || ticking) return;
  const now = Date.now(), want = new Map();
  for (const l of data.leagues) for (const m of l.matches) {
    if (!m.id.startsWith('e') || m.status === 'ft' || m.status === 'postponed' || m.status === 'canceled') continue;
    const t = new Date(m.date).getTime();
    if (t > now + 5 * 60e3 || t < now - 30 * 3600e3) continue;
    const k = `${l.id}|${m.date.slice(0, 10).replace(/-/g, '')}`;
    if (!gaveUp.has(k)) want.set(k, l);
  }
  if (!want.size) return;
  ticking = true;
  let changed = false;
  await Promise.all([...want].map(async ([k, l]) => {
    try {
      const res = await fetch(`${ESPN}/${l.id}/scoreboard?dates=${k.split('|')[1]}&limit=100`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const fresh = new Map(((await res.json()).events || []).map(espnEvent).filter(Boolean).map((m) => [m.id, m]));
      let stillOpen = false;
      l.matches = l.matches.map((m) => {
        const f = fresh.get(m.id);
        if (!f) return m;
        if (f.status === 'live') stillOpen = true;
        if (f.status === 'sched' && Date.now() - new Date(f.date).getTime() < 3 * 3600e3) stillOpen = true;
        changed = true;
        if (f.home.score !== m.home.score) bumped.add(`${m.id}|0`);
        if (f.away.score !== m.away.score) bumped.add(`${m.id}|1`);
        return { ...f, fresh: true };
      });
      if (!stillOpen) gaveUp.add(k); // everything that day is settled, or will not be
    } catch { /* try again on the next tick */ }
  }));
  ticking = false;
  if (changed) {
    render();
    // A score that changed rolls into place once.
    for (const key of bumped) {
      const [id, i] = key.split('|');
      $('matches').querySelector(`[data-id="${CSS.escape(id)}"]`)?.querySelectorAll('.m-score .num')[+i]?.classList.add('rolled');
    }
    bumped.clear();
  }
}

/* ---------- Team search ---------- */
function buildTeams() {
  const map = new Map();
  const add = (t, l) => { const k = teamKey(t); if (k && !map.has(k)) map.set(k, { k, name: t.name, logo: t.logo, lid: l.id }); };
  for (const l of data.leagues) {
    if (l.id.startsWith('uefa.')) continue;
    for (const g of l.table) for (const r of g.rows) add(r, l);
  }
  for (const l of data.leagues) for (const m of l.matches) { add(m.home, l); add(m.away, l); }
  teams = [...map.values()].map((t) => ({ ...t, n: norm(`${t.k} ${t.name}`) }));
}
function search() {
  const list = $('q-list'), v = norm($('q').value.trim());
  if (!v || !data) { list.hidden = true; list.innerHTML = ''; return; }
  const hits = teams.filter((t) => t.n.includes(v)).slice(0, 8);
  const lname = (id) => { const l = data.leagues.find((x) => x.id === id); return l ? (lang === 'th' ? l.th : l.name) : ''; };
  list.innerHTML = hits.length
    ? hits.map((t) => `<li><a href="${teamHref(t.k)}">${crest(t)}<span>${esc(t.k)}</span><small>${esc(lname(t.lid))}</small></a></li>`).join('')
    : `<li class="q-none">${esc(STR[lang].noResults)}</li>`;
  list.hidden = false;
}
function closeSearch(clear) {
  $('q-list').hidden = true;
  if (clear) $('q').value = '';
}

async function load() {
  const notice = $('notice');
  if (!$('matches').children.length) $('matches').innerHTML = '<div class="skeleton"></div>'.repeat(8);
  try {
    const res = await fetch(`data/data.json?d=${new Date().toISOString().slice(0, 13)}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    data = await res.json();
    buildTeams();
    notice.hidden = true;
  } catch (e) {
    // Keep whatever the page already shows (the pre-rendered sheet) and offer a retry.
    $('notice-text').textContent = STR[lang].loadError;
    $('retry').textContent = STR[lang].retry;
    notice.hidden = false;
    if ($('matches').querySelector('.skeleton')) $('matches').innerHTML = '';
  }
  render();
  liveTick();
}

// Light or dark: the head script picks the saved choice (else the device's setting) before first paint.
function syncTheme() {
  const dark = document.documentElement.dataset.theme === 'dark';
  $('theme').setAttribute('aria-pressed', String(dark));
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#15232a' : '#1f3038');
}
$('theme').addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('theme', next); } catch { /* storage blocked */ }
  syncTheme();
});
$('retry').addEventListener('click', load);
document.querySelector('.lang').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-lang]');
  if (!b) return;
  lang = b.dataset.lang;
  try { localStorage.setItem('lang', lang); } catch { /* storage blocked */ }
  render();
});
document.addEventListener('click', (e) => {
  const fav = e.target.closest('[data-fav]');
  if (fav) {
    const n = fav.dataset.fav;
    if (favs.has(n)) favs.delete(n); else favs.add(n);
    saveFavs();
    render();
    if (favs.has(n)) document.querySelectorAll('.star[data-fav]').forEach((b) => { if (b.dataset.fav === n) b.classList.add('pop'); });
    return;
  }
  const openBtn = e.target.closest('.m-open');
  if (openBtn) { toggleDetail(openBtn.closest('.match-item')); return; }
  if (e.target.closest('[data-cal]')) {
    const from = Date.now() - 86400e3;
    const list = [...shown.values()].filter((m) => new Date(m.date).getTime() > from);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([toICS(list, `${BRAND}: ${$('title').textContent}`)], { type: 'text/calendar' }));
    a.download = 'football.ics';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
});
$('q').addEventListener('input', search);
$('q').addEventListener('focus', search);
$('q').addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeSearch(true);
  if (e.key === 'Enter') { const first = $('q-list').querySelector('a'); if (first) location.hash = first.getAttribute('href'); }
});
$('search').addEventListener('focusout', () => setTimeout(() => { if (!$('search').contains(document.activeElement)) closeSearch(false); }, 150));
window.addEventListener('hashchange', () => {
  closeSearch(true); open.clear(); render(); window.scrollTo({ top: 0 });
  const main = $('matches'); main.classList.remove('swap'); void main.offsetWidth; main.classList.add('swap');
});
// The load entrance plays once; after it, re-renders stay still.
setTimeout(() => document.documentElement.classList.remove('enter'), 1200);
wide.addEventListener('change', render);
document.addEventListener('visibilitychange', liveTick);
setInterval(liveTick, 60e3);
// A crest that fails to load becomes a plain placeholder block.
document.addEventListener('error', (e) => {
  const img = e.target;
  if (img instanceof HTMLImageElement && (img.classList.contains('crest') || img.classList.contains('league-logo'))) {
    if (img.classList.contains('league-logo')) { img.remove(); return; }
    const s = document.createElement('span');
    s.className = 'crest crest-none';
    s.setAttribute('aria-hidden', 'true');
    img.replaceWith(s);
  }
}, true);

render();
load();
