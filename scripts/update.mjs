// Fetches fixtures, results, tables and news for every league, writes data/data.json,
// then pre-renders the default league into index.html so the page reads without scripts.
// Run: node scripts/update.mjs            (fetch + build)
//      node scripts/update.mjs --build    (build only, from the existing data file)
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { renderLeagueTabs, renderMatches, renderTable, renderNews, renderUpdated, renderWatch, renderLeaders, renderTools, toICS, newsFor, STR } from '../render.js';
import { ESPN, iso, httpUrl, espnLogo, espnEvent } from '../espn.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA_FILE = path.join(ROOT, 'data', 'data.json');
const INDEX_FILE = path.join(ROOT, 'index.html');
const UA = 'football-fixtures-static-site (GitHub Actions daily update)';
const DAYS_BACK = 7;
const DAYS_AHEAD = 21;
const NEWS_MAX_AGE_DAYS = 10;

// Order here is the order of the league switcher. The first one is the default.
const LEAGUES = [
  { id: 'eng.1', src: 'espn', name: 'Premier League', th: 'พรีเมียร์ลีก', short: 'EPL',
    kw: /premier league|\bman(chester)? (utd|united|city)\b|liverpool|arsenal|chelsea|tottenham|spurs|newcastle|aston villa|everton|west ham|พรีเมียร์ลีก|แมนยู|แมนฯ|แมนเชสเตอร์|ผีแดง|ลิเวอร์พูล|หงส์แดง|อาร์เซน่อล|อาร์เซนอล|ปืนใหญ่|เชลซี|สิงห์บลูส์|แมนซิตี้|เรือใบ|สเปอร์ส|ท็อตแน่ม|นิวคาสเซิล|สาลิกา|แอสตัน วิลล่า|เอฟเวอร์ตัน|เวสต์แฮม/i },
  { id: 'esp.1', src: 'espn', name: 'La Liga', th: 'ลาลีกา', short: 'La Liga',
    kw: /la ?liga|real madrid|barcelona|atl[eé]tico|ลาลีกา|ลา ลีกา|เรอัล มาดริด|บาร์เซโลน่า|บาร์เซโลนา|บาร์ซ่า|แอตเลติโก/i },
  { id: 'ger.1', src: 'espn', name: 'Bundesliga', th: 'บุนเดสลีกา', short: 'Bundesliga',
    kw: /bundesliga|bayern|dortmund|leverkusen|leipzig|บุนเดสลีก|บาเยิร์น|ดอร์ทมุนด์|เลเวอร์คูเซ่น|ไลป์ซิก/i },
  { id: 'ita.1', src: 'espn', name: 'Serie A', th: 'เซเรีย อา', short: 'Serie A',
    kw: /serie a|juventus|ac milan|inter milan|napoli|\broma\b|เซเรีย|กัลโช่|ยูเวนตุส|เอซี มิลาน|อินเตอร์ มิลาน|นาโปลี|โรม่า/i },
  { id: 'fra.1', src: 'espn', name: 'Ligue 1', th: 'ลีกเอิง', short: 'Ligue 1',
    kw: /ligue 1|\bpsg\b|paris saint|marseille|monaco|\blyon\b|ลีกเอิง|เปแอสเช|ปารีส แซงต์|มาร์กเซย|โมนาโก/i },
  { id: 'uefa.champions', src: 'espn', name: 'Champions League', th: 'แชมเปียนส์ลีก', short: 'UCL',
    kw: /champions league|\bucl\b|แชมเปี้ยนส์ลีก|แชมเปียนส์ลีก|ยูซีแอล/i },
  { id: 'uefa.europa', src: 'espn', name: 'Europa League', th: 'ยูโรปาลีก', short: 'UEL',
    kw: /europa league|ยูโรปาลีก|ยูโรป้าลีก|ยูโรปา ลีก/i },
  { id: 'tha.1', src: 'sportsdb', sdbId: 4743, name: 'Thai League', th: 'ไทยลีก', short: 'Thai',
    kw: /thai league|buriram|bangkok united|bg pathum|muangthong|\bthailand\b|ไทยลีก|บุรีรัมย์|การท่าเรือ|บีจี ปทุม|แบงค็อก ยูไนเต็ด|เมืองทอง|ชลบุรี เอฟซี|ราชบุรี|ช้างศึก|ทีมชาติไทย/i },
  { id: 'jpn.1', src: 'espn', name: 'J1 League', th: 'เจลีก', short: 'J1',
    kw: /j\.? ?league|\bj1\b|เจลีก|เจ\.ลีก|เจ ลีก/i },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log(...a);

async function get(url, { as = 'json', tries = 4 } = {}) {
  let lastErr;
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, { headers: { 'user-agent': UA, accept: '*/*' }, signal: AbortSignal.timeout(25000) });
      if (res.status === 429) { await sleep(20000 * (i + 1)); throw new Error('429 rate limited'); }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return as === 'json' ? await res.json() : await res.text();
    } catch (e) { lastErr = e; await sleep(800 * (i + 1)); }
  }
  throw new Error(`${url}: ${lastErr.message}`);
}

async function pool(items, size, fn) {
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: size }, async () => {
    while (next < items.length) { const i = next++; out[i] = await fn(items[i], i); }
  }));
  return out;
}

/* ---------- ESPN (unofficial public JSON; the parsers live in espn.js) ---------- */
async function espnMatches(lg, days) {
  const lists = await pool(days, 8, async (d) => {
    const j = await get(`${ESPN}/${lg.id}/scoreboard?dates=${d}&limit=100`);
    const logos = j.leagues?.[0]?.logos || [];
    const logo = espnLogo((logos.find((x) => x.rel?.includes('default')) || logos[0])?.href);
    if (logo) lg.logo = logo;
    return j.events || [];
  });
  const seen = new Map();
  for (const ev of lists.flat()) { const m = espnEvent(ev); if (m) seen.set(m.id, m); }
  return [...seen.values()];
}

async function espnTable(lg) {
  const j = await get(`https://site.api.espn.com/apis/v2/sports/soccer/${lg.id}/standings`);
  const groups = (j.children?.length ? j.children : [j]).map((ch) => {
    const rows = (ch.standings?.entries || []).map((e) => {
      const s = Object.fromEntries((e.stats || []).map((x) => [x.name, x.value]));
      return { name: e.team?.shortDisplayName || e.team?.displayName || '?', full: e.team?.displayName || '', logo: espnLogo(e.team?.logos?.[0]?.href),
        rank: s.rank ?? 0, p: s.gamesPlayed ?? 0, w: s.wins ?? 0, d: s.ties ?? 0, l: s.losses ?? 0,
        gf: s.pointsFor ?? 0, ga: s.pointsAgainst ?? 0, gd: s.pointDifferential ?? 0, pts: s.points ?? 0 };
    }).sort((a, b) => (a.rank || 99) - (b.rank || 99));
    rows.forEach((r, i) => { if (!r.rank) r.rank = i + 1; });
    return { name: ch.name || '', rows };
  }).filter((g) => g.rows.length);
  if (groups.length === 1) groups[0].name = '';
  return groups;
}

async function espnLeaders(lg) {
  const j = await get(`${ESPN}/${lg.id}/statistics`);
  const pick = (name) => ((j.stats || []).find((x) => x.name === name)?.leaders || []).slice(0, 10).map((l) => {
    const v = Number.isFinite(Number(l.value)) ? Number(l.value) : Number((/(\d+)\s*$/.exec(l.displayValue || '') || [])[1]);
    return { name: l.athlete?.displayName || '', team: l.athlete?.team?.shortDisplayName || l.athlete?.team?.displayName || '', v };
  }).filter((r) => r.name && Number.isFinite(r.v));
  return { goals: pick('goalsLeaders'), assists: pick('assistsLeaders') };
}

async function espnNews(lg) {
  const j = await get(`${ESPN}/${lg.id}/news?limit=15`);
  return (j.articles || []).map((a) => ({
    t: (a.headline || '').trim(), url: httpUrl(a.links?.web?.href), src: 'ESPN', ts: iso(a.published), lang: 'en', tags: [lg.id],
  }));
}

/* ---------- TheSportsDB (free key, one round per request) ---------- */
const SDB = 'https://www.thesportsdb.com/api/v1/json/123';
const sdbBadge = (u) => (httpUrl(u) ? `${u}/tiny` : '');

function sdbMatch(e, now) {
  const date = iso(e.strTimestamp ? `${e.strTimestamp.replace(/Z$/, '')}Z` : `${e.dateEvent}T${e.strTime || '12:00:00'}Z`);
  if (!date || !e.strHomeTeam || !e.strAwayTeam) return null;
  const num = (v) => (v === null || v === '' || v === undefined ? null : Number(v));
  const hs = num(e.intHomeScore), as = num(e.intAwayScore);
  const s = (e.strStatus || '').toLowerCase();
  let status = 'sched';
  if (e.strPostponed === 'yes' || /postpon/.test(s)) status = 'postponed';
  else if (/cancel|abandon/.test(s)) status = 'canceled';
  else if (hs !== null && as !== null && (/finish|^ft$|aet|pen/.test(s) || new Date(date).getTime() < now - 3 * 3600e3)) status = 'ft';
  const played = status === 'ft';
  return { id: `s${e.idEvent}`, date, status, round: Number(e.intRound) || 0,
    home: { name: e.strHomeTeam, full: e.strHomeTeam, logo: sdbBadge(e.strHomeTeamBadge), score: played ? hs : null },
    away: { name: e.strAwayTeam, full: e.strAwayTeam, logo: sdbBadge(e.strAwayTeamBadge), score: played ? as : null },
    venue: e.strVenue || '' };
}

// Finished rounds never change, so they are kept in data/rounds-<league>.json and only
// rounds that are still open (or close to kick-off) are fetched again. A normal day needs
// a handful of requests, which keeps the job well inside the free key's rate limit.
async function sportsdbLeague(lg) {
  const cacheFile = path.join(ROOT, 'data', `rounds-${lg.id}.json`);
  const info = await get(`${SDB}/lookupleague.php?id=${lg.sdbId}`);
  const season = info.leagues?.[0]?.strCurrentSeason;
  if (httpUrl(info.leagues?.[0]?.strBadge)) lg.logo = sdbBadge(info.leagues[0].strBadge);
  if (!season) throw new Error('no current season');
  let cache = { season, rounds: {} };
  try { const c = JSON.parse(await readFile(cacheFile, 'utf8')); if (c.season === season) cache = c; } catch { /* no cache yet */ }
  const now = Date.now(), started = Date.now();
  const weekly = new Date().getUTCDay() === 1; // on Mondays, re-check far-off rounds for date changes
  let empty = 0, fetched = 0;
  for (let r = 1; r <= 46 && empty < 2; r++) {
    const have = cache.rounds[r];
    if (have?.length) {
      const open = have.filter((m) => m.status !== 'ft' && m.status !== 'canceled');
      const soon = open.some((m) => new Date(m.date).getTime() < now + 30 * 86400e3);
      if (!open.length || (!soon && !weekly)) { empty = 0; continue; }
    }
    if (Date.now() - started > 6 * 60e3) { log(`  ${lg.id}: time budget used, keeping cached rounds from ${r}`); break; }
    await sleep(3000); // the free key allows about 30 requests a minute
    let evs;
    try { evs = (await get(`${SDB}/eventsround.php?id=${lg.sdbId}&r=${r}&s=${season}`)).events; }
    catch (e) { if (have?.length) { log(`  round ${r}: ${e.message} (kept cached)`); continue; } throw e; }
    fetched++;
    const ms = (Array.isArray(evs) ? evs : []).map((e) => sdbMatch(e, now)).filter(Boolean);
    if (!ms.length) { if (!have?.length) empty++; continue; }
    empty = 0;
    cache.rounds[r] = ms;
  }
  const matches = Object.values(cache.rounds).flat();
  if (!matches.length) throw new Error('no events');
  log(`  ${lg.id}: ${fetched} rounds fetched, ${Object.keys(cache.rounds).length} in cache`);
  await mkdir(path.dirname(cacheFile), { recursive: true });
  await writeFile(cacheFile, JSON.stringify(cache));

  // The free key only returns the top five of the table, so build it from the results.
  const t = new Map();
  const row = (s) => { if (!t.has(s.name)) t.set(s.name, { name: s.name, logo: s.logo, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, gd: 0, pts: 0 }); return t.get(s.name); };
  for (const m of matches) {
    const h = row(m.home), a = row(m.away);
    if (m.status !== 'ft') continue;
    h.p++; a.p++; h.gf += m.home.score; h.ga += m.away.score; a.gf += m.away.score; a.ga += m.home.score;
    if (m.home.score > m.away.score) { h.w++; a.l++; h.pts += 3; }
    else if (m.home.score < m.away.score) { a.w++; h.l++; a.pts += 3; }
    else { h.d++; a.d++; h.pts++; a.pts++; }
  }
  const rows = [...t.values()].map((r) => ({ ...r, gd: r.gf - r.ga }))
    .sort((x, y) => y.pts - x.pts || y.gd - x.gd || y.gf - x.gf || x.name.localeCompare(y.name));
  rows.forEach((r, i) => { r.rank = i + 1; });
  // Form: the last five finished matches of each team, oldest first.
  const played = matches.filter((m) => m.status === 'ft').sort((a, b) => a.date.localeCompare(b.date));
  for (const r of rows) {
    r.form = played.filter((m) => m.home.name === r.name || m.away.name === r.name).slice(-5).map((m) => {
      const mine = m.home.name === r.name ? m.home.score : m.away.score, theirs = m.home.name === r.name ? m.away.score : m.home.score;
      return mine > theirs ? 'W' : mine < theirs ? 'L' : 'D';
    }).join('');
  }
  return { matches, table: [{ name: '', rows }] };
}

/* ---------- News feeds (headline, link, source and time only) ---------- */
const FEEDS = [
  { url: 'https://feeds.bbci.co.uk/sport/football/rss.xml', src: 'BBC Sport', lang: 'en', football: true },
  { url: 'https://www.thairath.co.th/rss/sport', src: 'ไทยรัฐ', lang: 'th' },
  { url: 'https://www.khaosod.co.th/sports/feed', src: 'ข่าวสด', lang: 'th' },
  { url: 'https://www.matichon.co.th/sport/feed', src: 'มติชน', lang: 'th' },
];
const FOOTBALL_TH = /ฟุตบอล|บอล|ลีก|แข้ง|นักเตะ|กุนซือ|ประตู|ทีมชาติ|ยูฟ่า|ฟีฟ่า|เอฟเอ คัพ|คาราบาว/;

function decode(s = '') {
  return s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/<[^>]+>/g, '')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ').trim();
}
const tag = (xml, name) => { const m = new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, 'i').exec(xml); return m ? decode(m[1]) : ''; };

async function feedNews(feed) {
  const xml = await get(feed.url, { as: 'text' });
  return [...xml.matchAll(/<item[\s>][\s\S]*?<\/item>/gi)].map(([item]) => {
    const t = tag(item, 'title');
    const tags = LEAGUES.filter((l) => l.kw.test(t)).map((l) => l.id);
    if (!feed.football && !tags.length && !FOOTBALL_TH.test(t)) return null;
    return { t, url: httpUrl(tag(item, 'link')), src: feed.src, ts: iso(tag(item, 'pubDate')), lang: feed.lang, tags };
  }).filter(Boolean);
}

/* ---------- Fetch everything ---------- */
function dayList() {
  const out = [];
  for (let i = -DAYS_BACK - 1; i <= DAYS_AHEAD + 1; i++) {
    out.push(new Date(Date.now() + i * 86400e3).toISOString().slice(0, 10).replace(/-/g, ''));
  }
  return out;
}

async function fetchAll(prev) {
  const days = dayList();
  const from = Date.now() - (DAYS_BACK + 1) * 86400e3, to = Date.now() + (DAYS_AHEAD + 1) * 86400e3;
  const prevLeague = (id) => prev?.leagues?.find((l) => l.id === id);
  const leagues = [];
  let news = [];
  let failures = 0;

  for (const lg of LEAGUES) {
    const old = prevLeague(lg.id);
    const out = { id: lg.id, name: lg.name, th: lg.th, short: lg.short, matches: old?.matches || [], table: old?.table || [], leaders: old?.leaders || null, stale: false };
    let formOf = new Map();
    try {
      if (lg.src === 'espn') {
        out.matches = await espnMatches(lg, days);
        formOf = new Map();
        const sorted = [...out.matches].sort((a, b) => a.date.localeCompare(b.date));
        const nowT = Date.now(), next = new Set();
        for (const m of sorted) for (const t of [m.home, m.away]) {
          if (!t.form) continue;
          // The form on a team's next fixture is the current one; otherwise use its latest played match.
          if (new Date(m.date).getTime() < nowT) formOf.set(t.full, t.form);
          else if (!next.has(t.full)) { next.add(t.full); formOf.set(t.full, t.form); }
        }
        try { out.table = await espnTable(lg); } catch (e) { log(`  table ${lg.id}: ${e.message}`); }
        for (const g of out.table) for (const r of g.rows) { const f = formOf.get(r.full); if (f) r.form = f; }
        try { news.push(...await espnNews(lg)); } catch (e) { log(`  news ${lg.id}: ${e.message}`); }
        try { const ld = await espnLeaders(lg); if (ld.goals.length) out.leaders = ld; } catch (e) { log(`  leaders ${lg.id}: ${e.message}`); }
      } else {
        const r = await sportsdbLeague(lg);
        out.matches = r.matches; out.table = r.table;
      }
    } catch (e) { failures++; out.stale = true; log(`FAILED ${lg.id}: ${e.message} (keeping the last good data)`); }
    out.matches = out.matches
      .filter((m) => { const t = new Date(m.date).getTime(); return t >= from && t <= to; })
      .sort((a, b) => a.date.localeCompare(b.date) || a.home.name.localeCompare(b.home.name));
    out.logo = lg.logo || old?.logo || '';
    log(`${lg.id}: ${out.matches.length} matches, ${out.table.reduce((n, g) => n + g.rows.length, 0)} table rows`);
    leagues.push(out);
  }

  for (const f of FEEDS) {
    try { const items = await feedNews(f); news.push(...items); log(`${f.src}: ${items.length} headlines`); }
    catch (e) { log(`  feed ${f.src}: ${e.message}`); }
  }
  const cutoff = Date.now() - NEWS_MAX_AGE_DAYS * 86400e3;
  const byUrl = new Map();
  for (const n of news) {
    if (!n.t || !n.url || !n.ts || new Date(n.ts).getTime() < cutoff) continue;
    const had = byUrl.get(n.url);
    if (had) had.tags = [...new Set([...had.tags, ...n.tags])]; else byUrl.set(n.url, n);
  }
  news = [...byUrl.values()].sort((a, b) => b.ts.localeCompare(a.ts)).slice(0, 220);
  if (!news.length && prev?.news?.length) news = prev.news;

  if (failures === LEAGUES.length) throw new Error('every league failed; leaving the site as it is');
  return { updated: new Date().toISOString(), leagues, news };
}

/* ---------- Build: pre-render the default league into index.html ---------- */
async function build(data) {
  let html = await readFile(INDEX_FILE, 'utf8');
  const lang = 'th', tz = 'Asia/Bangkok', now = new Date(data.updated).getTime();
  const lg = data.leagues[0];
  const put = (name, content) => {
    const re = new RegExp(`(<!--build:${name}-->)[\\s\\S]*?(<!--/build:${name}-->)`);
    if (!re.test(html)) throw new Error(`index.html is missing the ${name} marker`);
    html = html.replace(re, (_, a, b) => `${a}${content}${b}`);
  };
  put('leagues', renderLeagueTabs(data.leagues, lg.id, lang));
  put('title', lg.th);
  const label = data.watch?.leagues?.[lg.id]?.label;
  put('matches', renderMatches(lg.matches.map((m) => ({ ...m, watch: label })), { lang, tz, now }));
  put('tools', renderTools({ lang, calFile: `cal/${lg.id}.ics` }));
  put('leaders', renderLeaders(lg.leaders, lang));
  put('watch', renderWatch(data.watch, lg.id, data.leagues, lang));
  put('table', renderTable(lg.table, lang));
  put('news', renderNews(newsFor(data.news, lg.id, lang), { lang, now }));
  put('updated', renderUpdated(data.updated, { lang, tz }) + ` (${STR[lang].thaiTime})`);
  const ver = createHash('sha1');
  for (const f of ['styles.css', 'tokens.css', 'base.css', 'app.js', 'render.js', 'espn.js']) ver.update(await readFile(path.join(ROOT, f)));
  const v = ver.digest('hex').slice(0, 8);
  html = html.replace(/href="styles\.css(\?v=\w+)?"/, `href="styles.css?v=${v}"`).replace(/src="app\.js(\?v=\w+)?"/, `src="app.js?v=${v}"`);
  await writeFile(INDEX_FILE, html);
}

const buildOnly = process.argv.includes('--build');
let prev = null;
try { prev = JSON.parse(await readFile(DATA_FILE, 'utf8')); } catch { /* first run */ }
let data = prev;
if (!buildOnly) {
  data = await fetchAll(prev);
  await mkdir(path.dirname(DATA_FILE), { recursive: true });
  await writeFile(DATA_FILE, JSON.stringify(data));
}
if (!data) throw new Error('no data to build from');
// watch.json is edited by hand; fold it into the data file on every run so the page gets it.
try { const w = JSON.parse(await readFile(path.join(ROOT, 'watch.json'), 'utf8')); data.watch = { checked: w.checked, leagues: w.leagues }; }
catch (e) { log(`  watch.json: ${e.message}`); }
await writeFile(DATA_FILE, JSON.stringify(data));
// One calendar file per league, so a phone calendar can subscribe to it.
await mkdir(path.join(ROOT, 'cal'), { recursive: true });
for (const lg of data.leagues) {
  const from = Date.now() - 2 * 86400e3, label = data.watch?.leagues?.[lg.id]?.label;
  const list = lg.matches.filter((m) => new Date(m.date).getTime() > from).map((m) => ({ ...m, league: lg.name, watch: label }));
  await writeFile(path.join(ROOT, 'cal', `${lg.id}.ics`), toICS(list, `เปิดบอล: ${lg.th} (${lg.name})`, new Date(data.updated).getTime()));
}
await build(data);
log(`done: ${data.leagues.reduce((n, l) => n + l.matches.length, 0)} matches, ${data.news.length} headlines`);
