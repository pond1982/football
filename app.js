import { STR, esc, crest, teamKey, teamLogo, renderTeamTitle, teamHref, teamRoute, setTeamPages, viewHref, newsFor, toICS,
  renderLeagueTabs, renderMatches, renderTable, renderNews, renderUpdated, renderWatch,
  renderLeaders, renderDetail, renderTools, renderFavChips, renderRounds, renderSquad, todayMatches, recentResults, pageWords } from './render.js?v=0eb2be26';
import { ESPN, espnEvent, parseSummary, parseRoster } from './espn.js?v=0eb2be26';

const BRAND = 'เปิดบอล';
const VIEWS = ['matches', 'watch', 'table', 'squad', 'news'];
// The site's own folder, so the same script works from the home page and from a league page one level down.
import { analyticsOn, track, pageView } from './analytics.js?v=0eb2be26';
import { shareImages, matchImage, shareText, shareTitle, toBlob, fileName } from './share.js?v=0eb2be26';
const BASE = new URL('.', import.meta.url);
// A league page names its own scope; the home page opens on today's matches.
const DEFAULT = document.documentElement.dataset.scope || 'today';
// A team's own page (team/<slug>/) names its team; with no route in the address it opens on that team.
const PAGE_TEAM = document.documentElement.dataset.team || '';
const $ = (id) => document.getElementById(id);
const wide = window.matchMedia('(min-width: 64rem)');
const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;

let data = null;
let lang = 'th';
try { const saved = localStorage.getItem('lang'); if (saved === 'en' || saved === 'th') lang = saved; } catch { /* storage blocked */ }
let favs = new Set();
try { const f = JSON.parse(localStorage.getItem('favs') || '[]'); if (Array.isArray(f)) favs = new Set(f.filter((x) => typeof x === 'string')); } catch { /* storage blocked */ }
const saveFavs = () => { try { localStorage.setItem('favs', JSON.stringify([...favs])); } catch { /* storage blocked */ } };

let alertsOn = false;
try { alertsOn = localStorage.getItem('alerts') === 'on'; } catch { /* storage blocked */ }
let tableMode = 'all';    // 'all', 'home' or 'away'
const squads = new Map(); // 'league|team id' -> { state, list }

const open = new Set();   // match ids whose details are open
const sums = new Map();   // match id -> { state: 'loading' | 'done', sum }
let shown = new Map();    // match id -> match, for what is on screen now
let teams = [];           // search index
let picking = false;      // share mode: a tap picks a match instead of opening it
const picked = new Map(); // match id -> match, kept across leagues so one share can mix them

function route() {
  const p = location.hash.split('/');
  if (!p[1] && PAGE_TEAM) return { scope: 'team', team: PAGE_TEAM, key: `team/${encodeURIComponent(PAGE_TEAM)}`, view: 'matches' };
  const view = (v) => (VIEWS.includes(v) ? v : 'matches'); // old #/league/fixtures and /results links land on matches
  if (p[1] === 'team' && p[2]) {
    let team = '';
    try { team = decodeURIComponent(p[2]); } catch { /* bad escape */ }
    if (team) return { scope: 'team', team, key: `team/${encodeURIComponent(team)}`, view: view(p[3]) };
  }
  // A shared match link, #/m/<match id>, opens that match inside its own league.
  if (p[1] === 'm' && p[2] && data) {
    const has = (l) => l.matches.some((m) => m.id === p[2]);
    const l = data.leagues.find((x) => !x.agg && has(x)) || data.leagues.find(has);
    if (l) return { scope: l.id, team: null, key: l.id, view: 'matches', focus: p[2] };
  }
  const ids = data ? data.leagues.map((l) => l.id) : null;
  const s = p[1];
  const scope = s === 'all' || s === 'mine' || s === 'today' || s === 'results' ? s : (s && (!ids || ids.includes(s)) ? s : DEFAULT);
  return { scope, team: null, key: scope, view: view(p[2]) };
}

const plays = (m, name) => teamKey(m.home) === name || teamKey(m.away) === name;
const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

// Which ESPN league and team id a team's squad comes from, or null when there is none (Thai League).
function squadOf(team, side) {
  if (!side) return null;
  for (const m of side.matches) for (const t of [m.home, m.away]) {
    if (teamKey(t) === team && t.tid && m.id.startsWith('e')) return { slug: m.lg || side.id, tid: t.tid, key: `${m.lg || side.id}|${t.tid}` };
  }
  return null;
}
async function loadSquad(sq) {
  squads.set(sq.key, { state: 'loading' });
  try {
    const res = await fetch(`${ESPN}/${encodeURIComponent(sq.slug)}/teams/${encodeURIComponent(sq.tid)}/roster`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    squads.set(sq.key, { state: 'done', list: parseRoster(await res.json()) });
  } catch { squads.set(sq.key, { state: 'done', list: [] }); }
  render();
}

function render() {
  const S = STR[lang];
  const { scope, team, key, view: asked } = route();
  document.documentElement.lang = lang;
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

  const now = Date.now();
  const name = (l) => (lang === 'th' ? l.th : l.name);
  const label = (id) => data?.watch?.leagues?.[id]?.label;
  const lg = data?.leagues.find((l) => l.id === scope);

  // The side panels follow one league: the one picked, or a team's own league.
  let side = lg;
  if (data && scope === 'team') {
    const inTable = (l) => l.table.some((g) => g.rows.some((r) => teamKey(r) === team));
    side = data.leagues.filter((l) => l.kind !== 'cup' && !l.agg).find(inTable) || data.leagues.filter((l) => l.agg).find(inTable) || data.leagues.find(inTable)
      || data.leagues.find((l) => l.matches.some((m) => plays(m, team)));
  }
  const sq = scope === 'team' ? squadOf(team, side) : null;
  const view = asked === 'squad' && !sq ? 'matches' : asked;
  document.body.dataset.view = view;
  $('panel-squad').hidden = !sq;
  $('views').querySelectorAll('a').forEach((a) => {
    a.href = viewHref(key, a.dataset.view);
    a.textContent = S[a.dataset.view];
    if (a.dataset.view === 'squad') a.hidden = !sq;
    if (a.dataset.view === view) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  if (!data) return;

  // The national team's matches also sit in their own competitions; list each match once.
  const real = new Set(data.leagues.filter((l) => !l.agg).flatMap((l) => l.matches.map((m) => m.id)));
  const tag = (l) => (m) => ({ ...m, lid: l.id, league: name(l), watch: label(l.id) });
  const every = data.leagues.flatMap((l) => l.matches.filter((m) => !l.agg || !real.has(m.id)).map(tag(l)))
    .sort((a, b) => a.date.localeCompare(b.date));
  const matches = lg ? lg.matches.map(tag(lg))
    : scope === 'mine' ? every.filter((m) => favs.has(teamKey(m.home)) || favs.has(teamKey(m.away)))
    : scope === 'team' ? every.filter((m) => plays(m, team))
    : scope === 'today' ? todayMatches(every, now, tz)
    : scope === 'results' ? recentResults(every, now, tz)
    : every;
  shown = new Map(matches.map((m) => [m.id, m]));
  const title = lg ? name(lg) : scope === 'mine' ? S.mine : scope === 'team' ? (lang === 'th' && data.teamTh?.[team]) || team : scope === 'today' ? S.todayTitle : scope === 'results' ? S.lastNightTitle : S.all;

  // Tabs link to each league's real page (for search engines); a click still switches in place.
  $('leagues').innerHTML = renderLeagueTabs(data.leagues, scope, lang, (id) => new URL(id === 'today' ? '.' : id === 'results' ? 'results/' : `${data.leagues.find((l) => l.id === id)?.slug || '.'}/`, BASE).href);
  if (scope === 'team') $('title').innerHTML = renderTeamTitle(title, teamLogo(data.leagues, team));
  else $('title').textContent = title;
  const words = pageWords(scope, lg, lang, BRAND, scope === 'team' ? { name: team, th: data.teamTh?.[team] || '', league: side ? name(side) : '' } : null);
  document.title = words ? words.title : `${title}: ${S.fixtures}, ${S.results}, ${S.table} | ${BRAND}`;
  $('lede').textContent = words ? words.lede : '';
  $('lede').hidden = !words;
  pageView(document.title);
  const upcoming = matches.some((m) => new Date(m.date).getTime() > now);
  $('tools').innerHTML = renderTools({
    lang, favs, team,
    calFile: lg ? `${BASE.pathname}cal/${lg.id}.ics` : '',
    subUrl: lg && BASE.protocol === 'https:' ? `webcal://${BASE.host}${BASE.pathname}cal/${lg.id}.ics` : '',
    blob: !lg && upcoming,
    alerts: scope === 'mine' || scope === 'team' ? alertsOn : undefined,
    pick: matches.length > 0,
  });

  $('matches').innerHTML = (scope === 'mine' ? renderFavChips(favs, lang) : '')
    + (scope === 'mine' && !favs.size ? `<div class="empty"><p>${esc(S.noFavs)}</p></div>`
      : renderMatches(matches, { lang, tz, now, showLeague: !lg, favs, emptyText: scope === 'today' ? S.noToday : scope === 'results' ? S.noLastNight : '', played: scope === 'results' }));
  $('watch').innerHTML = renderWatch(data.watch, side ? side.id : 'all', data.leagues, lang);
  $('table').innerHTML = side && !side.table.length && side.rounds?.length ? ''
    : renderTable(side ? side.table : [], lang, { favs, hl: team, zones: side?.zones, split: side?.split, mode: tableMode });
  $('rounds').innerHTML = side ? renderRounds(side.rounds, lang, tz) : '';
  $('leaders').innerHTML = side ? renderLeaders(side.leaders, lang) : '';
  if (sq) {
    const got = squads.get(sq.key);
    if (!got) loadSquad(sq);
    $('squad').innerHTML = renderSquad(got?.list, lang, got ? got.state : 'loading');
  } else $('squad').innerHTML = '';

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
  syncPick();

  const cur = $('leagues').querySelector('[aria-current]');
  if (cur) {
    const strip = $('leagues'), a = cur.getBoundingClientRect(), b = strip.getBoundingClientRect();
    if (a.left < b.left + 16 || a.right > b.right - 16) strip.scrollLeft += a.left - b.left - (b.width - a.width) / 2;
  }
}

// Share mode: each row gets a tick, a bar at the bottom counts the picks and opens the share sheet.
function syncPick() {
  const S = STR[lang];
  document.body.classList.toggle('picking', picking);
  $('pickbar').hidden = !picking;
  if (!picking) return;
  for (const li of $('matches').querySelectorAll('.match-item')) {
    const on = picked.has(li.dataset.id), m = shown.get(li.dataset.id);
    li.classList.toggle('is-picked', on);
    if (!li.querySelector('.m-pick')) li.querySelector('.match').insertAdjacentHTML('afterbegin', '<span class="m-pick" aria-hidden="true"><svg viewBox="0 0 16 16" width="16" height="16"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>');
    const b = li.querySelector('.m-open');
    b.setAttribute('aria-pressed', String(on));
    b.removeAttribute('aria-expanded');
    if (m) b.setAttribute('aria-label', `${S.pickOne}: ${m.home.name} v ${m.away.name}`);
  }
  $('pick-count').textContent = picked.size ? S.pickedN.replace('{n}', picked.size) : S.pickHint;
  $('pick-all').textContent = S.pickAll;
  $('pick-cancel').textContent = picked.size ? S.pickClear : S.pickCancel;
  $('pick-done').textContent = S.pickDone;
  $('pick-done').disabled = !picked.size;
}
function togglePick(id) {
  if (picked.has(id)) picked.delete(id); else { const m = shown.get(id); if (m) picked.set(id, m); }
  syncPick();
}

// The share sheet: phone-sized images of the picked matches, plus the same list as text.
let sheetFiles = [], sheetText = '', sheetUrls = [];
async function openSheet(list, url, detail) {
  const S = STR[lang], dlg = $('sharesheet');
  $('share-head').textContent = S.shareHead;
  $('ss-close').textContent = S.close;
  $('ss-share').textContent = S.shareImg;
  $('ss-save').textContent = S.saveImg;
  $('ss-copy').textContent = S.copyList;
  for (const u of sheetUrls) URL.revokeObjectURL(u);
  sheetFiles = []; sheetUrls = [];
  sheetText = shareText(list, { lang, tz, url });
  $('ss-preview').innerHTML = `<p class="ss-wait">${esc(S.making)}</p>`;
  for (const b of ['ss-share', 'ss-save']) $(b).disabled = true;
  if (!dlg.open) dlg.showModal();
  track('share', { content_type: list.length > 1 ? 'matches' : 'match', item_id: list.map((m) => m.id).join(',').slice(0, 100) });
  try {
    // One match shared from its open row goes out in full; a list goes out as rows.
    const canvases = detail ? [await matchImage(list[0], detail.sum, { lang, tz })] : await shareImages(list, { lang, tz });
    const blobs = await Promise.all(canvases.map(toBlob));
    sheetFiles = blobs.map((b, i) => new File([b], fileName(i, blobs.length), { type: 'image/png' }));
    sheetUrls = blobs.map((b) => URL.createObjectURL(b));
    $('ss-preview').innerHTML = sheetUrls.map((u, i) => `<img src="${u}" alt="${esc(shareTitle(list, lang))} ${i + 1}/${sheetUrls.length}" width="1080">`).join('');
    const canFiles = !!navigator.canShare?.({ files: sheetFiles });
    $('ss-share').hidden = !canFiles;
    $('ss-save').classList.toggle('btn-primary', !canFiles);
    for (const b of ['ss-share', 'ss-save']) $(b).disabled = false;
  } catch {
    $('ss-preview').innerHTML = '';
    $('ss-share').hidden = true;
  }
}
$('ss-close').addEventListener('click', () => $('sharesheet').close());
$('sharesheet').addEventListener('click', (e) => { if (e.target === e.currentTarget) e.currentTarget.close(); });
$('ss-share').addEventListener('click', () => {
  navigator.share({ files: sheetFiles, text: sheetText }).catch((err) => {
    // Some apps take files but not text with them; try the files alone.
    if (err?.name !== 'AbortError') navigator.share({ files: sheetFiles }).catch(() => {});
  });
  track('share_image', { n: sheetFiles.length });
});
$('ss-save').addEventListener('click', () => {
  sheetUrls.forEach((u, i) => { const a = document.createElement('a'); a.href = u; a.download = fileName(i, sheetUrls.length); document.body.append(a); a.click(); a.remove(); });
  track('save_image', { n: sheetUrls.length });
});
$('ss-copy').addEventListener('click', () => copyText(sheetText).then((ok) => toast(ok ? STR[lang].listCopied : sheetText)));
$('pick-all').addEventListener('click', () => {
  for (const li of $('matches').querySelectorAll('.match-item')) { const m = shown.get(li.dataset.id); if (m) picked.set(m.id, m); }
  syncPick();
});
$('pick-cancel').addEventListener('click', () => {
  if (picked.size) { picked.clear(); syncPick(); return; }
  picking = false;
  render();
});
$('pick-done').addEventListener('click', () => {
  if (picked.size) openSheet([...picked.values()], BASE.href);
});

// Copy with the clipboard API, or the older selection way where that is not allowed.
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* fall through */ }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.className = 'visually-hidden';
  document.body.append(ta);
  ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { /* not allowed */ }
  ta.remove();
  return ok;
}

// A shared match link lands on its match: open the details and bring the row into view.
function focusMatch() {
  const { focus } = route();
  if (!focus) return;
  const li = $('matches').querySelector(`[data-id="${CSS.escape(focus)}"]`);
  if (!li) return;
  if (!open.has(focus)) toggleDetail(li);
  li.scrollIntoView({ block: 'center' });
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
  if (!open.has(id)) track('match_open', { match: `${m.home.name} v ${m.away.name}`, league: m.league || '', has_preview: m.pv ? 'yes' : 'no' });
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
      const res = await fetch(`${ESPN}/${encodeURIComponent(m.lg || m.lid)}/summary?event=${encodeURIComponent(id.slice(1))}`);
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
const told = new Set();
let ticking = false;
async function liveTick() {
  // With goal alerts on, keep checking while the tab is in the background.
  if (!data || ticking || (document.hidden && !alertsOn)) return;
  const now = Date.now(), want = new Set();
  for (const l of data.leagues) for (const m of l.matches) {
    if (!m.id.startsWith('e') || m.status === 'ft' || m.status === 'postponed' || m.status === 'canceled') continue;
    const t = new Date(m.date).getTime();
    if (t > now + 5 * 60e3 || t < now - 30 * 3600e3) continue;
    const k = `${m.lg || l.id}|${m.date.slice(0, 10).replace(/-/g, '')}`;
    if (!gaveUp.has(k)) want.add(k);
  }
  if (!want.size) return;
  ticking = true;
  let changed = false;
  const goals = [];
  await Promise.all([...want].map(async (k) => {
    try {
      const [slug, day] = k.split('|');
      const res = await fetch(`${ESPN}/${slug}/scoreboard?dates=${day}&limit=100`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const fresh = new Map(((await res.json()).events || []).map(espnEvent).filter(Boolean).map((m) => [m.id, m]));
      let stillOpen = false;
      for (const l of data.leagues) {
        l.matches = l.matches.map((m) => {
          const f = fresh.get(m.id);
          if (!f) return m;
          if (f.status === 'live') stillOpen = true;
          if (f.status === 'sched' && Date.now() - new Date(f.date).getTime() < 3 * 3600e3) stillOpen = true;
          changed = true;
          if (f.home.score !== m.home.score) bumped.add(`${m.id}|0`);
          if (f.away.score !== m.away.score) bumped.add(`${m.id}|1`);
          // A goal is a score that went up since the last check; the first check only sets the baseline.
          const up = (f.home.score ?? 0) > (m.home.score ?? 0) || (f.away.score ?? 0) > (m.away.score ?? 0);
          if (up && (m.fresh || now - new Date(m.date).getTime() < 4 * 60e3)) goals.push(f);
          const keep = {};
          for (const key of ['lg', 'rd', 'h2h', 'pv', 'fs']) if (m[key] !== undefined) keep[key] = m[key];
          return { ...f, ...keep, fresh: true };
        });
      }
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
  for (const f of goals) goalAlert(f);
}

/* ---------- Goal alerts for followed teams, while the page is open ---------- */
let toastTimer = 0;
function toast(text) {
  const el = $('toast');
  el.textContent = text;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 5000);
}
let audio = null;
function beep() {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
    const t = audio.currentTime;
    [880, 1175].forEach((hz, i) => {
      const o = audio.createOscillator(), g = audio.createGain(), at = t + i * 0.18;
      o.frequency.value = hz;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(0.2, at + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, at + 0.16);
      o.connect(g).connect(audio.destination);
      o.start(at); o.stop(at + 0.18);
    });
  } catch { /* no sound on this device */ }
}
function goalAlert(f) {
  if (!favs.has(teamKey(f.home)) && !favs.has(teamKey(f.away))) return;
  const key = `${f.id}|${f.home.score}-${f.away.score}`;
  if (told.has(key)) return;
  told.add(key);
  const line = `${STR[lang].goal}: ${f.home.name} ${f.home.score}-${f.away.score} ${f.away.name}`;
  toast(line);
  if (!alertsOn) return;
  beep();
  if (!document.hidden || !('Notification' in window) || Notification.permission !== 'granted') return;
  const opts = { body: f.clock || '', icon: new URL('brand/icon-192.png', BASE).href, tag: f.id };
  // Phones only allow notifications through the service worker; desktops take either.
  if (navigator.serviceWorker?.controller) navigator.serviceWorker.ready.then((r) => r.showNotification(line, opts)).catch(() => {});
  else try { new Notification(line, opts); } catch { /* not allowed here */ }
}

/* ---------- Team search ---------- */
function buildTeams() {
  const map = new Map();
  const add = (t, l) => { const k = teamKey(t); if (k && !map.has(k)) map.set(k, { k, name: t.name, logo: t.logo, lid: l.id }); };
  for (const l of data.leagues) {
    if (l.kind === 'cup' || l.agg) continue;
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
    ? hits.map((t) => `<li><a href="${esc(teamHref(t.k))}" data-route="${esc(teamRoute(t.k))}">${crest(t)}<span>${esc(t.k)}</span><small>${esc(lname(t.lid))}</small></a></li>`).join('')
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
    const res = await fetch(new URL(`data/data.json?d=${new Date().toISOString().slice(0, 13)}`, BASE));
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    data = await res.json();
    setTeamPages(data.teamPages, BASE.href);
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
  focusMatch();
  liveTick();
  if (data && navigator.onLine === false) toast(STR[lang].offline);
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
// League menus: one open at a time, closed by a pick, a click elsewhere or Escape.
const closeMenus = (except) => document.querySelectorAll('.league-group[open]').forEach((d) => { if (d !== except) d.open = false; });
document.addEventListener('keydown', (e) => {
  const open = document.querySelector('.league-group[open]');
  if (e.key === 'Escape' && open) { open.open = false; open.querySelector('summary').focus(); }
});
document.addEventListener('click', (e) => {
  closeMenus(e.target.closest('summary') ? e.target.closest('.league-group') : null);
  const tabLink = e.target.closest('a[data-route]');
  if (tabLink && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
    e.preventDefault();
    if (location.hash !== tabLink.dataset.route) location.hash = tabLink.dataset.route;
    return;
  }
  if (e.target.closest('[data-pick-start]')) {
    picking = true;
    for (const id of open) { const li = $('matches').querySelector(`[data-id="${CSS.escape(id)}"]`); if (li) toggleDetail(li); }
    syncPick();
    $('pickbar').querySelector('#pick-all').focus();
    return;
  }
  if (picking) {
    const li = e.target.closest('#matches .match-item');
    if (li && !e.target.closest('.m-detail')) { togglePick(li.dataset.id); return; }
  }
  const fav = e.target.closest('[data-fav]');
  if (fav) {
    const n = fav.dataset.fav;
    if (favs.has(n)) favs.delete(n); else favs.add(n);
    saveFavs();
    if (favs.has(n)) track('follow_team', { team: n });
    render();
    if (favs.has(n)) document.querySelectorAll('.star[data-fav]').forEach((b) => { if (b.dataset.fav === n) b.classList.add('pop'); });
    return;
  }
  const mode = e.target.closest('[data-tmode]');
  if (mode) { tableMode = mode.dataset.tmode; render(); return; }
  if (e.target.closest('[data-alerts]')) {
    alertsOn = !alertsOn;
    try { localStorage.setItem('alerts', alertsOn ? 'on' : 'off'); } catch { /* storage blocked */ }
    if (alertsOn) {
      track('goal_alerts_on');
      beep(); // the click unlocks sound, and lets the user hear what an alert is
      if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission().catch(() => {});
      liveTick();
    }
    render();
    return;
  }
  const share = e.target.closest('[data-share]');
  if (share) {
    const m = shown.get(share.dataset.share);
    if (!m) return;
    openSheet([m], `${BASE.href}#/m/${encodeURIComponent(m.id)}`, { sum: sums.get(m.id)?.sum });
    return;
  }
  const openBtn = e.target.closest('.m-open');
  if (openBtn) { toggleDetail(openBtn.closest('.match-item')); return; }
  if (e.target.closest('[data-cal]')) {
    track('add_to_calendar');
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
  closeSearch(true); open.clear(); render(); window.scrollTo({ top: 0 }); focusMatch();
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

// Install as an app: the browser says when it is possible; the footer then offers it.
let installEvt = null;
window.addEventListener('appinstalled', () => track('app_installed'));
if (analyticsOn) $('ga-note').hidden = false;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; $('install').hidden = false; });
$('install').addEventListener('click', async () => {
  if (!installEvt) return;
  installEvt.prompt();
  await installEvt.userChoice.catch(() => {});
  installEvt = null;
  $('install').hidden = true;
});
// The service worker keeps the last-loaded pages and data for when there is no signal.
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  navigator.serviceWorker.register(new URL('sw.js', BASE)).catch(() => {});
}

render();
load();
