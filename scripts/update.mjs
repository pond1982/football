// Fetches fixtures, results, tables and news for every league, writes data/data.json,
// then pre-renders the default league into index.html so the page reads without scripts.
// Run: node scripts/update.mjs            (fetch + build)
//      node scripts/update.mjs --build    (build only, from the existing data file)
//      node scripts/update.mjs --previews (build, plus the pre-match previews for the existing data)
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { renderLeagueTabs, renderMatches, renderTable, renderNews, renderUpdated, renderWatch, renderLeaders, renderTools, renderRounds, todayMatches, recentResults, pageWords, teamKey, teamSlug, teamLogo, renderTeamTitle, setTeamPages, toICS, newsFor, esc, STR } from '../render.js';
import { ESPN, iso, httpUrl, espnLogo, espnEvent, espnMeta } from '../espn.js';
import { addPreviews } from './preview.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA_FILE = path.join(ROOT, 'data', 'data.json');
const INDEX_FILE = path.join(ROOT, 'index.html');
const UA = 'football-fixtures-static-site (GitHub Actions daily update)';
const DAYS_BACK = 7;
const DAYS_AHEAD = 21;
// Where the site lives. Used for canonical links and the sitemap; change it if the address changes.
const SITE = (process.env.SITE_URL || 'https://pond1982.github.io/football/').replace(/\/*$/, '/');
const NEWS_MAX_AGE_DAYS = 10;

// Order here is the order of the league switcher. The first one is the default.
// slug: the folder of the league's own page. kind 'cup' adds the knockout rounds.
// back / ahead: how many days of results and fixtures to keep (cups and the national team play less often).
const LEAGUES = [
  { id: 'eng.1', slug: 'premier-league', src: 'espn', name: 'Premier League', th: 'พรีเมียร์ลีก', short: 'EPL',
    kw: /premier league|\bman(chester)? (utd|united|city)\b|liverpool|arsenal|chelsea|tottenham|spurs|newcastle|aston villa|everton|west ham|พรีเมียร์ลีก|แมนยู|แมนฯ|แมนเชสเตอร์|ผีแดง|ลิเวอร์พูล|หงส์แดง|อาร์เซน่อล|อาร์เซนอล|ปืนใหญ่|เชลซี|สิงห์บลูส์|แมนซิตี้|เรือใบ|สเปอร์ส|ท็อตแน่ม|นิวคาสเซิล|สาลิกา|แอสตัน วิลล่า|เอฟเวอร์ตัน|เวสต์แฮม/i },
  { id: 'esp.1', slug: 'la-liga', src: 'espn', name: 'La Liga', th: 'ลาลีกา', short: 'La Liga',
    kw: /la ?liga|real madrid|barcelona|atl[eé]tico|ลาลีกา|ลา ลีกา|เรอัล มาดริด|บาร์เซโลน่า|บาร์เซโลนา|บาร์ซ่า|แอตเลติโก/i },
  { id: 'ger.1', slug: 'bundesliga', src: 'espn', name: 'Bundesliga', th: 'บุนเดสลีกา', short: 'Bundesliga',
    kw: /bundesliga|bayern|dortmund|leverkusen|leipzig|บุนเดสลีก|บาเยิร์น|ดอร์ทมุนด์|เลเวอร์คูเซ่น|ไลป์ซิก/i },
  { id: 'ita.1', slug: 'serie-a', src: 'espn', name: 'Serie A', th: 'เซเรีย อา', short: 'Serie A',
    kw: /serie a|juventus|ac milan|inter milan|napoli|\broma\b|เซเรีย|กัลโช่|ยูเวนตุส|เอซี มิลาน|อินเตอร์ มิลาน|นาโปลี|โรม่า/i },
  { id: 'fra.1', slug: 'ligue-1', src: 'espn', name: 'Ligue 1', th: 'ลีกเอิง', short: 'Ligue 1',
    kw: /ligue 1|\bpsg\b|paris saint|marseille|monaco|\blyon\b|ลีกเอิง|เปแอสเช|ปารีส แซงต์|มาร์กเซย|โมนาโก/i },
  { id: 'uefa.champions', slug: 'champions-league', src: 'espn', kind: 'cup', name: 'Champions League', th: 'แชมเปียนส์ลีก', short: 'UCL',
    kw: /(?<!afc )champions league|\bucl\b|ยูฟ่า แชมเปี้ยนส์ลีก|ยูฟ่า แชมเปียนส์ลีก|ยูซีแอล/i },
  { id: 'uefa.europa', slug: 'europa-league', src: 'espn', kind: 'cup', name: 'Europa League', th: 'ยูโรปาลีก', short: 'UEL',
    kw: /europa league|ยูโรปาลีก|ยูโรป้าลีก|ยูโรปา ลีก/i },
  { id: 'eng.fa', slug: 'fa-cup', src: 'espn', kind: 'cup', ahead: 45, name: 'FA Cup', th: 'เอฟเอ คัพ', short: 'FA Cup',
    kw: /\bfa cup\b|เอฟเอ คัพ|เอฟเอคัพ/i },
  { id: 'eng.league_cup', slug: 'carabao-cup', src: 'espn', kind: 'cup', ahead: 45, name: 'Carabao Cup', th: 'คาราบาว คัพ', short: 'EFL Cup',
    kw: /carabao cup|league cup|efl cup|คาราบาว คัพ|คาราบาวคัพ|ลีกคัพ/i },
  { id: 'tha.1', slug: 'thai-league', src: 'sportsdb', sdbId: 4743, name: 'Thai League', th: 'ไทยลีก', short: 'Thai',
    kw: /thai league|buriram|bangkok united|bg pathum|muangthong|ไทยลีก|บุรีรัมย์|การท่าเรือ|บีจี ปทุม|แบงค็อก ยูไนเต็ด|เมืองทอง|ชลบุรี เอฟซี|ราชบุรี/i },
  // The national team has no league of its own: its matches are gathered from these competitions.
  { id: 'tha.nt', slug: 'thailand', src: 'espn', team: 'Thailand', from: ['afc.asian.cup', 'fifa.friendly', 'aff.championship', 'fifa.worldq.afc', 'afc.cupq'], tableFrom: 'afc.asian.cup',
    back: 150, ahead: 150, name: 'Thailand', th: 'ทีมชาติไทย', short: 'Thailand',
    kw: /\bthailand\b|war elephants|ช้างศึก|ทีมชาติไทย/i },
  { id: 'afc.champions', slug: 'afc-champions-league', src: 'espn', kind: 'cup', name: 'AFC Champions League Elite', th: 'เอเอฟซี แชมเปียนส์ลีก', short: 'ACL',
    kw: /afc champions league|\bacl elite\b|เอเอฟซี แชมเปี้ยนส์ลีก|เอเอฟซี แชมเปียนส์ลีก|เอซีแอล/i },
  { id: 'afc.asian.cup', slug: 'asian-cup', src: 'espn', kind: 'cup', ahead: 60, name: 'AFC Asian Cup', th: 'เอเชียน คัพ', short: 'Asian Cup',
    kw: /asian cup|เอเชียน คัพ|เอเชียนคัพ/i },
  { id: 'jpn.1', slug: 'j1-league', src: 'espn', name: 'J1 League', th: 'เจลีก', short: 'J1',
    kw: /j\.? ?league|\bj1\b|เจลีก|เจ\.ลีก|เจ ลีก/i },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log(...a);

async function get(url, { as = 'json', tries = 4, timeout = 25000 } = {}) {
  let lastErr;
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, { headers: { 'user-agent': UA, accept: '*/*' }, signal: AbortSignal.timeout(timeout) });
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
// One request per calendar year returns every match of that year, so three requests cover the
// season in progress plus the meetings before it. Returns the matches with their season and round.
const seasons = new Map();
async function espnSeason(slug, lg) {
  if (!seasons.has(slug)) {
    const y = new Date().getUTCFullYear(), evs = new Map();
    for (const yr of [y - 1, y, y + 1]) {
      let j;
      try { j = await get(`${ESPN}/${slug}/scoreboard?dates=${yr}&limit=1000`, { timeout: 90000, tries: yr === y ? 4 : 2 }); }
      catch (e) { if (yr === y) throw e; continue; }
      for (const ev of j.events || []) evs.set(ev.id, ev);
      if (yr === y) {
        const logos = j.leagues?.[0]?.logos || [];
        seasons.set(`${slug}|logo`, espnLogo((logos.find((x) => x.rel?.includes('default')) || logos[0])?.href));
      }
    }
    const list = [...evs.values()].map((ev) => { const m = espnEvent(ev); return m ? { m, ...espnMeta(ev) } : null; }).filter(Boolean)
      .sort((a, b) => a.m.date.localeCompare(b.m.date));
    // The season in progress is the one of the match nearest to now.
    const now = Date.now();
    let cur = null, best = Infinity;
    for (const x of list) { const d = Math.abs(new Date(x.m.date).getTime() - now); if (d < best && x.sy !== null) { best = d; cur = x.sy; } }
    seasons.set(slug, { list, cur });
  }
  if (lg && !lg.logo && !lg.team) lg.logo = seasons.get(`${slug}|logo`) || '';
  return seasons.get(slug);
}

// Home and away tables, worked out from the season's results. Rows are [team id, P, W, D, L, GF, GA, Pts].
function splitTables(list, cur) {
  const mk = () => new Map();
  const home = mk(), away = mk();
  const row = (map, id) => { if (!map.has(id)) map.set(id, [id, 0, 0, 0, 0, 0, 0, 0]); return map.get(id); };
  for (const { m, sy } of list) {
    if (sy !== cur || m.status !== 'ft' || !m.home.tid || !m.away.tid || m.home.score === null) continue;
    const h = row(home, m.home.tid), a = row(away, m.away.tid), hs = m.home.score, as = m.away.score;
    h[1]++; a[1]++; h[5] += hs; h[6] += as; a[5] += as; a[6] += hs;
    if (hs > as) { h[2]++; a[4]++; h[7] += 3; } else if (hs < as) { a[2]++; h[4]++; a[7] += 3; } else { h[3]++; a[3]++; h[7]++; a[7]++; }
  }
  const sort = (map) => [...map.values()].sort((x, y) => y[7] - x[7] || (y[5] - y[6]) - (x[5] - x[6]) || y[5] - x[5]);
  return home.size ? { home: sort(home), away: sort(away) } : null;
}

// Knockout rounds of a cup: each tie with its legs, in the order the first leg was played.
function buildRounds(list, cur) {
  const by = new Map();
  for (const x of list) {
    if (x.sy !== cur || !x.rd || /league|group|friendly/.test(x.rd)) continue;
    if (!by.has(x.rd)) by.set(x.rd, []);
    by.get(x.rd).push(x);
  }
  const rounds = [];
  for (const [slug, xs] of by) {
    const ties = new Map();
    for (const x of xs) {
      const a = x.m.home.tid || x.m.home.name, b = x.m.away.tid || x.m.away.name;
      const k = [a, b].sort().join('|');
      const pick = (t) => ({ name: t.name, logo: t.logo });
      if (!ties.has(k)) ties.set(k, { key: a, h: pick(x.m.home), a: pick(x.m.away), legs: [], w: '' });
      const t = ties.get(k), flip = t.key !== a, done = x.m.status === 'ft';
      t.legs.push([x.m.date, done ? (flip ? x.m.away.score : x.m.home.score) : null, done ? (flip ? x.m.home.score : x.m.away.score) : null, x.m.detail || '']);
      if (x.adv) t.w = (x.adv === 'h') !== flip ? 'h' : 'a';
    }
    const out = [...ties.values()].map(({ key, ...t }) => t);
    if (out.length <= 32) rounds.push({ slug, start: xs[0].m.date, ties: out });
  }
  return rounds.sort((a, b) => a.start.localeCompare(b.start));
}

// Every finished meeting between two teams, across all competitions fetched, for the head-to-head lines.
const meetings = new Map();
const sideKey = (t) => t.tid || `n:${t.name}`;
function noteMeeting(m) {
  if (m.status !== 'ft' || m.home.score === null || m.away.score === null) return;
  const a = sideKey(m.home), b = sideKey(m.away), k = [a, b].sort().join('|');
  if (!meetings.has(k)) meetings.set(k, new Map());
  meetings.get(k).set(m.id, { d: m.date, home: a, hs: m.home.score, as: m.away.score });
}
// Last five meetings before this match, newest first: [date, home goals, away goals, 1 when the sides were swapped].
function h2hFor(m) {
  const a = sideKey(m.home), b = sideKey(m.away), all = meetings.get([a, b].sort().join('|'));
  if (!all) return null;
  const list = [...all.entries()].filter(([id, x]) => id !== m.id && x.d < m.date).map(([, x]) => x).sort((x, y) => y.d.localeCompare(x.d)).slice(0, 5);
  return list.length ? list.map((x) => [x.d.slice(0, 10), x.hs, x.as, x.home === a ? 0 : 1]) : null;
}

async function espnTable(lg) {
  const j = await get(`https://site.api.espn.com/apis/v2/sports/soccer/${lg.id}/standings`);
  // Zones: what a place in the table leads to. The feed describes them; they become a class and a key.
  const zones = [];
  const zone = (note) => {
    const t = String(note?.description || '').trim();
    if (!t) return '';
    let z = zones.find((x) => x.t === t);
    if (!z) {
      // zr: going down or out. zp: a play-off to stay up. z1 to z4: the places above, best first.
      const used = zones.filter((x) => /^z\d$/.test(x.c)).length;
      z = { c: /relegat/i.test(t) && /play-?off/i.test(t) ? 'zp' : /relegat|eliminat/i.test(t) ? 'zr' : `z${Math.min(used + 1, 4)}`, t };
      zones.push(z);
    }
    return z.c;
  };
  const groups = (j.children?.length ? j.children : [j]).map((ch) => {
    const rows = (ch.standings?.entries || []).map((e) => {
      const s = Object.fromEntries((e.stats || []).map((x) => [x.name, x.value]));
      const r = { name: e.team?.shortDisplayName || e.team?.displayName || '?', full: e.team?.displayName || '', logo: espnLogo(e.team?.logos?.[0]?.href),
        rank: s.rank ?? 0, p: s.gamesPlayed ?? 0, w: s.wins ?? 0, d: s.ties ?? 0, l: s.losses ?? 0,
        gf: s.pointsFor ?? 0, ga: s.pointsAgainst ?? 0, gd: s.pointDifferential ?? 0, pts: s.points ?? 0 };
      if (e.team?.id) r.tid = String(e.team.id);
      const z = zone(e.note);
      if (z) r.z = z;
      return r;
    }).sort((a, b) => (a.rank || 99) - (b.rank || 99));
    rows.forEach((r, i) => { if (!r.rank) r.rank = i + 1; });
    return { name: ch.name || '', rows };
  }).filter((g) => g.rows.length);
  if (groups.length === 1) groups[0].name = '';
  return { groups, zones };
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
  // Thai League 1: sixteen clubs, the bottom three go down.
  const zones = [];
  if (rows.length === 16) { rows.slice(-3).forEach((r) => { r.z = 'zr'; }); zones.push({ c: 'zr', t: 'Relegation' }); }
  for (const m of matches) noteMeeting(m);
  return { matches, table: [{ name: '', rows }], zones };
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
async function fetchAll(prev) {
  const prevLeague = (id) => prev?.leagues?.find((l) => l.id === id);
  const leagues = [];
  let news = [];
  let failures = 0;

  for (const lg of LEAGUES) {
    const old = prevLeague(lg.id);
    const out = { id: lg.id, slug: lg.slug, name: lg.name, th: lg.th, short: lg.short, kind: lg.kind || 'league', matches: old?.matches || [], table: old?.table || [],
      zones: old?.zones || [], split: old?.split || null, rounds: old?.rounds || [], leaders: old?.leaders || null, stale: false };
    if (lg.team) out.agg = true;
    try {
      if (lg.src === 'espn' && lg.team) {
        // The national team: its matches from every competition it plays in.
        const got = [];
        for (const slug of lg.from) {
          try {
            const { list } = await espnSeason(slug);
            for (const x of list) if (teamKey(x.m.home) === lg.team || teamKey(x.m.away) === lg.team) got.push({ ...x.m, lg: slug });
          } catch (e) { log(`  ${lg.id} from ${slug}: ${e.message}`); }
        }
        if (!got.length) throw new Error('no matches found');
        out.matches = got;
        const crest = got.map((m) => (teamKey(m.home) === lg.team ? m.home : m.away)).find((t) => t.logo);
        if (crest) lg.logo = crest.logo;
        try {
          const t = await espnTable({ id: lg.tableFrom });
          out.table = t.groups.filter((g) => g.rows.some((r) => teamKey(r) === lg.team));
          out.zones = out.table.length ? t.zones : [];
        } catch (e) { log(`  table ${lg.id}: ${e.message}`); }
      } else if (lg.src === 'espn') {
        const { list, cur } = await espnSeason(lg.id, lg);
        const knockout = (x) => lg.kind === 'cup' && x.rd && !/league|group|friendly/.test(x.rd);
        out.matches = list.map((x) => (knockout(x) ? { ...x.m, rd: x.rd } : x.m));
        const formOf = new Map();
        const nowT = Date.now(), next = new Set();
        for (const m of out.matches) for (const t of [m.home, m.away]) {
          if (!t.form) continue;
          // The form on a team's next fixture is the current one; otherwise use its latest played match.
          if (new Date(m.date).getTime() < nowT) formOf.set(t.full, t.form);
          else if (!next.has(t.full)) { next.add(t.full); formOf.set(t.full, t.form); }
        }
        try { const t = await espnTable(lg); out.table = t.groups; out.zones = t.zones; } catch (e) { log(`  table ${lg.id}: ${e.message}`); }
        for (const g of out.table) for (const r of g.rows) { const f = formOf.get(r.full); if (f) r.form = f; }
        out.split = lg.kind !== 'cup' && out.table.length === 1 ? splitTables(list, cur) : null;
        out.rounds = lg.kind === 'cup' ? buildRounds(list, cur) : [];
        try { news.push(...await espnNews(lg)); } catch (e) { log(`  news ${lg.id}: ${e.message}`); }
        try { const ld = await espnLeaders(lg); if (ld.goals.length) out.leaders = ld; } catch (e) { log(`  leaders ${lg.id}: ${e.message}`); }
      } else {
        const r = await sportsdbLeague(lg);
        out.matches = r.matches; out.table = r.table; out.zones = r.zones;
      }
    } catch (e) { failures++; out.stale = true; log(`FAILED ${lg.id}: ${e.message} (keeping the last good data)`); }
    const from = Date.now() - ((lg.back ?? DAYS_BACK) + 1) * 86400e3, to = Date.now() + ((lg.ahead ?? DAYS_AHEAD) + 1) * 86400e3;
    out.matches = out.matches
      .filter((m) => { const t = new Date(m.date).getTime(); return t >= from && t <= to; })
      .sort((a, b) => a.date.localeCompare(b.date) || a.home.name.localeCompare(b.home.name));
    out.logo = lg.logo || old?.logo || '';
    log(`${lg.id}: ${out.matches.length} matches, ${out.table.reduce((n, g) => n + g.rows.length, 0)} table rows, ${out.rounds.length} rounds`);
    leagues.push(out);
  }

  // Head-to-head: every season fetched above feeds one index, then each match that is still to come
  // (or was played in the last few days) carries its last five meetings.
  for (const [slug, v] of seasons) if (v?.list) for (const x of v.list) noteMeeting(x.m);
  const recent = Date.now() - 3 * 86400e3;
  for (const l of leagues) if (!l.stale) for (const m of l.matches) {
    delete m.h2h;
    if (new Date(m.date).getTime() < recent) continue;
    const h = h2hFor(m);
    if (h) m.h2h = h;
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
  if (failures) log(`${failures} of ${LEAGUES.length} leagues kept their previous data`);
  return { updated: new Date().toISOString(), leagues, news };
}

/* ---------- Build: pre-render the home page, one page per league and the today page ---------- */
// The home page is index.html itself (the first league). Every other page is the same document with
// its own league filled in, written to <slug>/index.html so search engines have a real address for it.
async function build(data) {
  const template = await readFile(INDEX_FILE, 'utf8');
  const lang = 'th', tz = 'Asia/Bangkok', now = new Date(data.updated).getTime();
  const S = STR[lang];
  // Every stylesheet and module address carries a stamp of what it loads, so a browser never mixes a new
  // file with an old cached one (a new stylesheet over old colour tokens, a new app.js over an old render.js).
  // Stamps are left out of the hash, so stamping a file does not change its own version.
  const FILES = ['styles.css', 'tokens.css', 'base.css', 'app.js', 'render.js', 'espn.js', 'analytics.js', 'share.js'];
  const ver = createHash('sha1');
  for (const f of FILES) ver.update((await readFile(path.join(ROOT, f), 'utf8')).replace(/\?v=\w+/g, ''));
  const v = ver.digest('hex').slice(0, 8);
  for (const f of FILES) {
    const file = path.join(ROOT, f), was = await readFile(file, 'utf8');
    const now2 = was.replace(/(@import url\("\.\/[\w-]+\.css)(\?v=\w+)?("\))/g, `$1?v=${v}$3`)
      .replace(/(from '\.\/[\w-]+\.js)(\?v=\w+)?(')/g, `$1?v=${v}$3`)
      .replace(/(import\('\.\/[\w-]+\.js)(\?v=\w+)?(')/g, `$1?v=${v}$3`);
    if (now2 !== was) await writeFile(file, now2);
  }
  setTeamPages(data.teamPages);
  const label = (id) => data.watch?.leagues?.[id]?.label;
  const tabHref = (id) => (id === 'all' ? '#/all/matches' : id === 'today' ? 'today/' : id === 'results' ? 'results/' : `${data.leagues.find((l) => l.id === id)?.slug || ''}/`);

  // Every match once (the national team's matches also sit in their own competitions), soonest first.
  const seenIds = new Set(data.leagues.filter((l) => !l.agg).flatMap((l) => l.matches.map((m) => m.id)));
  const every = data.leagues.flatMap((l) => l.matches.filter((m) => !l.agg || !seenIds.has(m.id)).map((m) => ({ ...m, league: l.th, lid: l.id, watch: label(l.id) })))
    .sort((a, b) => a.date.localeCompare(b.date));
  // The league a team's page follows: its domestic league table, else any table it is in, else where it plays.
  const teamLeague = (name) => {
    const inTable = (l) => l.table.some((g) => g.rows.some((r) => teamKey(r) === name));
    return data.leagues.filter((l) => l.kind !== 'cup' && !l.agg).find(inTable) || data.leagues.filter((l) => l.agg).find(inTable) || data.leagues.find(inTable);
  };

  // scope: a league id, 'today', 'results' (last night's scores) or 'team' (with team, its name).
  // depth: how many folders down the page sits (0 for the home page).
  const page = (scope, depth, team) => {
    let html = template;
    const put = (name, content) => {
      const re = new RegExp(`(<!--build:${name}-->)[\\s\\S]*?(<!--/build:${name}-->)`);
      if (!re.test(html)) throw new Error(`index.html is missing the ${name} marker`);
      html = html.replace(re, (_, a, b) => `${a}${content}${b}`);
    };
    const lg = data.leagues.find((l) => l.id === scope);
    put('leagues', renderLeagueTabs(data.leagues, scope, lang, tabHref));
    put('updated', renderUpdated(data.updated, { lang, tz }) + ` (${S.thaiTime})`);
    let title, desc, url;
    let listed = [];
    let teamInfo = null;
    if (scope === 'team') {
      const side = teamLeague(team), th = data.teamTh?.[team] || '';
      const list = every.filter((m) => teamKey(m.home) === team || teamKey(m.away) === team);
      teamInfo = { name: team, th, league: side?.th || '', side };
      put('title', renderTeamTitle(th || team, teamLogo(data.leagues, team)));
      put('matches', renderMatches(list, { lang, tz, now, showLeague: true, emptyText: S.noMatches || '' }));
      listed = list.map((m) => ({ ...m, league: data.leagues.find((l) => l.id === m.lid)?.name }));
      put('tools', renderTools({ lang, team, pick: list.length > 0 }));
      put('leaders', '');
      put('watch', renderWatch(data.watch, side ? side.id : 'all', data.leagues, lang));
      put('table', side ? renderTable(side.table, lang, { hl: team, zones: side.zones, split: side.split }) : renderTable([], lang));
      put('rounds', '');
      const keys = [team, th].filter(Boolean).map((k) => k.toLowerCase());
      const own = (data.news || []).filter((n) => keys.some((k) => n.t.toLowerCase().includes(k)));
      const base = newsFor(data.news, side ? side.id : 'all', lang);
      put('news', renderNews([...own, ...base.filter((n) => !own.includes(n))].slice(0, 12), { lang, now }));
      url = `${SITE}team/${teamSlug(team)}/`;
    } else if (lg) {
      put('title', lg.th);
      put('matches', renderMatches(lg.matches.map((m) => ({ ...m, watch: label(lg.id) })), { lang, tz, now }));
      listed = lg.matches.map((m) => ({ ...m, league: lg.name }));
      put('tools', renderTools({ lang, calFile: `cal/${lg.id}.ics`, pick: lg.matches.length > 0 }));
      put('leaders', renderLeaders(lg.leaders, lang));
      put('watch', renderWatch(data.watch, lg.id, data.leagues, lang));
      put('table', lg.table.length || !lg.rounds?.length ? renderTable(lg.table, lang, { zones: lg.zones, split: lg.split }) : '');
      put('rounds', renderRounds(lg.rounds, lang, tz));
      put('news', renderNews(newsFor(data.news, lg.id, lang), { lang, now }));
      url = `${SITE}${lg.slug}/`;
    } else {
      const seen = new Set(data.leagues.filter((l) => !l.agg).flatMap((l) => l.matches.map((m) => m.id)));
      const every = data.leagues.flatMap((l) => l.matches.filter((m) => !l.agg || !seen.has(m.id)).map((m) => ({ ...m, league: l.th, watch: label(l.id) })))
        .sort((a, b) => a.date.localeCompare(b.date));
      const res = scope === 'results';
      const list = res ? recentResults(every, now, tz) : todayMatches(every, now, tz);
      put('title', res ? S.lastNightTitle : S.todayTitle);
      listed = list.map((m) => ({ ...m, league: data.leagues.find((l) => l.matches.some((x) => x.id === m.id))?.name }));
      put('matches', renderMatches(list, { lang, tz, now, showLeague: true, emptyText: res ? S.noLastNight : S.noToday, played: res }));
      put('tools', '');
      put('leaders', '');
      put('watch', renderWatch(data.watch, 'all', data.leagues, lang));
      put('table', renderTable([], lang));
      put('rounds', '');
      put('news', renderNews(newsFor(data.news, 'all', lang), { lang, now }));
      url = SITE; // the home page shows the same thing, so it is the canonical address
      if (res) url = `${SITE}results/`;
    }
    const words = pageWords(scope, lg, lang, 'เปิดบอล', teamInfo);
    ({ title, desc } = words);
    put('lede', esc(words.lede));
    // Structured data: what the site is, where this page sits, and the matches still to be played,
    // so a search engine can read fixtures as events.
    const ld = [{ '@type': 'WebSite', '@id': `${SITE}#site`, name: 'เปิดบอล', alternateName: 'Perd Ball', url: SITE, inLanguage: 'th', description: 'โปรแกรมบอล ผลบอล ตารางคะแนน และช่องถ่ายทอดสด เวลาไทย' }];
    if (scope === 'results') ld.push({ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'เปิดบอล', item: SITE }, { '@type': 'ListItem', position: 2, name: S.lastNightTitle, item: url }] });
    if (teamInfo) {
      const crumbs = [{ name: 'เปิดบอล', item: SITE }];
      if (teamInfo.side?.slug) crumbs.push({ name: teamInfo.side.th, item: `${SITE}${teamInfo.side.slug}/` });
      crumbs.push({ name: teamInfo.th || team, item: url });
      ld.push({ '@type': 'BreadcrumbList', itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, ...c })) });
      ld.push({ '@type': 'SportsTeam', name: team, ...(teamInfo.th ? { alternateName: teamInfo.th } : {}), sport: 'Soccer', url,
        ...(teamInfo.side ? { memberOf: { '@type': 'SportsOrganization', name: teamInfo.side.name } } : {}) });
    }
    if (lg) ld.push({ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'เปิดบอล', item: SITE }, { '@type': 'ListItem', position: 2, name: lg.th, item: url }] });
    // Google requires a location on every Event, so matches without a known venue are left out. The competition goes in
    // the description, not in a nested superEvent: Google checks a nested event as an event of its own and rejects it.
    for (const m of listed.filter((x) => x.status === 'sched' && x.venue && new Date(x.date).getTime() > now).slice(0, 30)) {
      const team = (t) => ({ '@type': 'SportsTeam', name: teamKey(t) });
      ld.push({ '@type': 'SportsEvent', name: `${teamKey(m.home)} v ${teamKey(m.away)}`, sport: 'Soccer', startDate: m.date, eventStatus: 'https://schema.org/EventScheduled',
        eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode', homeTeam: team(m.home), awayTeam: team(m.away), competitor: [team(m.home), team(m.away)],
        location: { '@type': 'Place', name: m.venue }, ...(m.league ? { description: `${teamKey(m.home)} v ${teamKey(m.away)}, ${m.league}` } : {}), url });
    }
    put('ld', `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': ld }).replace(/</g, '\\u003c')}</script>`);
    html = html.replace(/href="styles\.css(\?v=\w+)?"/, `href="styles.css?v=${v}"`).replace(/src="app\.js(\?v=\w+)?"/, `src="app.js?v=${v}"`);
    const key = scope === 'team' ? `team/${encodeURIComponent(team)}` : scope;
    html = html.replace(/<nav class="views"[\s\S]*?<\/nav>/, (nav) => nav.replace(/#\/[^/"]+\//g, `#/${key}/`));
    html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
      .replace(/(<meta property="og:title" content=")[^"]*"/, `$1${esc(title)}"`)
      .replace(/(<meta name="description" content=")[^"]*"/, `$1${esc(desc)}"`)
      .replace(/(<meta property="og:description" content=")[^"]*"/, `$1${esc(desc)}"`);
    if (!depth) return html.replace(/<html lang="th"[^>]*>/, '<html lang="th">');
    // A page further down: its own address, and every relative link stepped up to the site's folder.
    html = html.replace(/<html lang="th"[^>]*>/, `<html lang="th" data-scope="${esc(scope)}"${team ? ` data-team="${esc(team)}"` : ''}>`)
      .replace(/(<link rel="canonical" href=")[^"]*"/, `$1${esc(url)}"`)
      .replace(/(<meta property="og:url" content=")[^"]*"/, `$1${esc(url)}"`)
      .replace(/\b(href|src)="(?!https?:|#|data:|mailto:|webcal:|\/)([^"]*)"/g, `$1="${'../'.repeat(depth)}$2"`);
    return html;
  };

  await writeFile(INDEX_FILE, page('today', 0));
  const dirs = [];
  for (const scope of ['today', 'results', ...data.leagues.map((l) => l.id)]) {
    const dir = scope === 'today' || scope === 'results' ? scope : data.leagues.find((l) => l.id === scope).slug;
    await mkdir(path.join(ROOT, dir), { recursive: true });
    await writeFile(path.join(ROOT, dir, 'index.html'), page(scope, 1));
    dirs.push(dir);
  }
  // One page per team in team/<slug>/. The folder is rebuilt each time, so a relegated team's page goes.
  await rm(path.join(ROOT, 'team'), { recursive: true, force: true });
  const teamUrls = [];
  for (const name of data.teamPages || []) {
    const slug = teamSlug(name);
    await mkdir(path.join(ROOT, 'team', slug), { recursive: true });
    await writeFile(path.join(ROOT, 'team', slug, 'index.html'), page('team', 2, name));
    teamUrls.push(`${SITE}team/${slug}/`);
  }
  if (teamUrls.length) dirs.push('team');
  // The list of page folders (the deploy step copies them) and a sitemap for search engines.
  await writeFile(path.join(ROOT, 'pages.txt'), dirs.join('\n') + '\n');
  const day = data.updated.slice(0, 10);
  const urls = [SITE, ...dirs.filter((d) => d !== 'today' && d !== 'team').map((d) => `${SITE}${d}/`), ...teamUrls];
  await writeFile(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${esc(u)}</loc><lastmod>${day}</lastmod><changefreq>daily</changefreq></url>`).join('\n')}\n</urlset>\n`);
  await writeFile(path.join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}sitemap.xml\n`);
}

const buildOnly = process.argv.includes('--build') || process.argv.includes('--previews');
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
// Pre-match previews: new ones are written on a full run, saved ones are attached on every run.
try { const n = await addPreviews(data, { root: ROOT, get, log, fetchNew: !process.argv.includes('--build') }); log(`previews: ${n} attached`); }
catch (e) { log(`previews skipped: ${e.message}`); }
// Teams that get a page of their own: every club in the domestic league tables we follow, and the
// national team. Their Thai names (the first spelling in teams-th.json) go into the data for page titles.
{
  const LEAGUES = ['eng.1', 'esp.1', 'ger.1', 'ita.1', 'fra.1', 'tha.1', 'jpn.1'];
  let thai = {};
  try { thai = JSON.parse(await readFile(path.join(ROOT, 'teams-th.json'), 'utf8')); } catch (e) { log(`  teams-th.json: ${e.message}`); }
  const names = [];
  for (const l of data.leagues.filter((x) => LEAGUES.includes(x.id))) for (const g of l.table) for (const r of g.rows) if (!names.includes(teamKey(r))) names.push(teamKey(r));
  if (data.leagues.some((l) => l.id === 'tha.nt' && l.matches.length)) names.push('Thailand');
  const slugs = new Map();
  data.teamPages = names.filter((n) => { const s = teamSlug(n); if (slugs.has(s)) { log(`  team page skipped, same address as ${slugs.get(s)}: ${n}`); return false; } slugs.set(s, n); return true; });
  data.teamTh = Object.fromEntries(data.teamPages.map((n) => [n, Array.isArray(thai[n]) ? thai[n][0] : '']).filter(([, v]) => v));
}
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
