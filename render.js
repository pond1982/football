// Pure HTML renderers shared by the page (app.js) and the daily build (scripts/update.mjs).
// Everything from a feed goes through esc() before it reaches the page.

export const STR = {
  th: {
    all: 'ทุกลีก', mine: 'ทีมของฉัน', dark: 'โหมดมืด', search: 'ค้นหาทีม', noResults: 'ไม่พบทีมนี้', follow: 'ติดตาม', following: 'ติดตามแล้ว',
    noFavs: 'ยังไม่ได้ติดตามทีมใด กดรูปดาวข้างชื่อทีมในตารางคะแนน หรือค้นหาทีมด้านบน แล้วโปรแกรมของทีมนั้นจะมารวมอยู่ที่นี่',
    form: 'ฟอร์ม', fW: 'ช', fD: 'ส', fL: 'พ', scorers: 'ดาวซัลโว', assists: 'แอสซิสต์',
    cal: 'เพิ่มลงปฏิทิน', calSub: 'ติดตามปฏิทินอัตโนมัติ', details: 'รายละเอียด', lineups: 'ผู้เล่นตัวจริง', venue: 'สนาม',
    pen: 'จุดโทษ', og: 'เข้าประตูตัวเอง', rc: 'ใบแดง', loading: 'กำลังโหลดรายละเอียด', noDetail: 'ยังไม่มีรายละเอียดของคู่นี้',
    possessionPct: 'ครองบอล (%)', totalShots: 'ยิง', shotsOnTarget: 'ยิงตรงกรอบ', wonCorners: 'เตะมุม', foulsCommitted: 'ฟาวล์', yellowCards: 'ใบเหลือง', matches: 'โปรแกรมและผล', watch: 'ดูที่ไหน', paid: 'ต้องสมัครสมาชิก', free: 'ดูฟรี', someFree: 'ฟรีบางคู่', checked: 'ตรวจสอบล่าสุด', watchCaveat: 'ช่องและแพ็กเกจเปลี่ยนได้ ตรวจกับผู้ให้บริการก่อนสมัคร', noWatch: 'ยังไม่มีข้อมูลช่องถ่ายทอดของลีกนี้', recent: 'ผลที่ผ่านมา', fixtures: 'โปรแกรม', results: 'ผลบอล', table: 'ตารางคะแนน', news: 'ข่าว',
    today: 'วันนี้', tomorrow: 'พรุ่งนี้', yesterday: 'เมื่อวาน',
    ft: 'จบ', aet: 'ต่อเวลา', pens: 'จุดโทษ', postponed: 'เลื่อน', canceled: 'ยกเลิก', live: 'กำลังแข่ง', awaiting: 'รอผล',
    team: 'ทีม', p: 'แข่ง', w: 'ชนะ', d: 'เสมอ', l: 'แพ้', gd: 'ได้เสีย', pts: 'แต้ม',
    noFixtures: 'ยังไม่มีโปรแกรมในช่วง 3 สัปดาห์ข้างหน้า',
    noMatches: 'ยังไม่มีโปรแกรมหรือผลการแข่งขันในช่วงนี้',
    noTable: 'เลือกลีกด้านบนเพื่อดูตารางคะแนน', noNews: 'ยังไม่มีข่าวใหม่ของลีกนี้',
    updated: 'อัปเดตล่าสุด', thaiTime: 'เวลาไทย', localTime: 'เวลาตามเครื่องของคุณ',
    loadError: 'โหลดข้อมูลล่าสุดไม่ได้', retry: 'ลองใหม่', leagues: 'เลือกลีก', views: 'มุมมอง',
    crestNote: 'ตราสโมสรและชื่อลีกเป็นเครื่องหมายการค้าของเจ้าของ ใช้เพื่อระบุทีมเท่านั้น เว็บนี้ไม่ได้เป็นส่วนหนึ่งของลีกหรือสโมสรใด',
    sources: 'ข้อมูลโปรแกรมจาก ESPN และ TheSportsDB หัวข้อข่าวลิงก์ไปยังต้นทาง',
  },
  en: {
    all: 'All leagues', mine: 'My teams', dark: 'Dark mode', search: 'Find a team', noResults: 'No team found', follow: 'Follow', following: 'Following',
    noFavs: 'You are not following a team yet. Tap the star beside a team in a table, or find a team above, and its matches will gather here.',
    form: 'Form', fW: 'W', fD: 'D', fL: 'L', scorers: 'Top scorers', assists: 'Assists',
    cal: 'Add to calendar', calSub: 'Subscribe to calendar', details: 'Details', lineups: 'Starting line-ups', venue: 'Venue',
    pen: 'pen', og: 'own goal', rc: 'red card', loading: 'Loading details', noDetail: 'No details for this match yet.',
    possessionPct: 'Possession (%)', totalShots: 'Shots', shotsOnTarget: 'On target', wonCorners: 'Corners', foulsCommitted: 'Fouls', yellowCards: 'Yellow cards', matches: 'Matches', watch: 'Where to watch', paid: 'Subscription', free: 'Free', someFree: 'Some free', checked: 'Last checked', watchCaveat: 'Channels and packages change. Check with the provider before subscribing.', noWatch: 'No broadcast information for this league yet.', recent: 'Recent results', fixtures: 'Fixtures', results: 'Results', table: 'Table', news: 'News',
    today: 'Today', tomorrow: 'Tomorrow', yesterday: 'Yesterday',
    ft: 'FT', aet: 'AET', pens: 'Pens', postponed: 'Postponed', canceled: 'Cancelled', live: 'Live', awaiting: 'Awaiting result',
    team: 'Team', p: 'P', w: 'W', d: 'D', l: 'L', gd: 'GD', pts: 'Pts',
    noFixtures: 'No fixtures in the next 3 weeks.',
    noMatches: 'No fixtures or results in this period.',
    noTable: 'Pick a league above to see its table.', noNews: 'No recent news for this league.',
    updated: 'Last updated', thaiTime: 'Thai time', localTime: 'your local time',
    loadError: 'Could not load the latest data', retry: 'Try again', leagues: 'Leagues', views: 'Views',
    crestNote: 'Club crests and league names are trademarks of their owners, shown only to identify teams. This site is not affiliated with any league or club.',
    sources: 'Fixture data from ESPN and TheSportsDB. Headlines link to the original publisher.',
  },
};

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeUrl = (u) => (/^https?:\/\//i.test(u || '') ? u : '');
const locale = (lang) => (lang === 'th' ? 'th-TH-u-ca-gregory' : 'en-GB');

const fmtCache = new Map();
function fmt(lang, tz, opts) {
  const key = lang + '|' + (tz || '') + '|' + JSON.stringify(opts);
  if (!fmtCache.has(key)) fmtCache.set(key, new Intl.DateTimeFormat(locale(lang), { ...opts, ...(tz ? { timeZone: tz } : {}) }));
  return fmtCache.get(key);
}
export function dayKey(date, tz) {
  const p = fmt('en', tz, { year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(date));
  const g = (t) => p.find((x) => x.type === t).value;
  return `${g('year')}-${g('month')}-${g('day')}`;
}
const timeOf = (date, tz) => fmt('en', tz, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(date));

export const viewHref = (league, view) => `#/${league}/${view}`;

export function renderLeagueTabs(leagues, current, lang) {
  const tab = (id, label, logo) => `<a class="league-tab" href="${viewHref(id, 'matches')}"${id === current ? ' aria-current="page"' : ''}>${safeUrl(logo) ? `<img class="league-logo" src="${esc(logo)}" alt="" width="24" height="24" decoding="async">` : ''}${esc(label)}</a>`;
  return tab('all', STR[lang].all) + leagues.map((l) => tab(l.id, lang === 'th' ? l.th : l.name, l.logo)).join('');
}

export function crest(side) {
  const u = safeUrl(side.logo);
  return u ? `<img class="crest" src="${esc(u)}" alt="" width="24" height="24" loading="lazy" decoding="async">` : '<span class="crest crest-none" aria-hidden="true"></span>';
}

const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2l2.7 5.5 6.1.9-4.4 4.3 1 6-5.4-2.8-5.4 2.8 1-6-4.4-4.3 6.1-.9z"/></svg>';
export const teamKey = (side) => side.full || side.name;
export const teamHref = (name) => viewHref('team/' + encodeURIComponent(name), 'matches');
export function starBtn(name, favs, lang) {
  return `<button type="button" class="star" data-fav="${esc(name)}" aria-pressed="${!!favs?.has(name)}" aria-label="${esc(STR[lang].follow)} ${esc(name)}">${STAR}</button>`;
}
// Last five results, oldest first, as letters. A win sits on the accent fill.
export function formMarks(form, lang) {
  const S = STR[lang];
  const f = String(form || '').toUpperCase().replace(/[^WDL]/g, '').slice(-5);
  if (!f) return '';
  return `<span class="form" role="img" aria-label="${esc(S.form)} ${[...f].map((c) => esc(S['f' + c])).join(' ')}">${[...f].map((c) => `<span class="f-${c}" aria-hidden="true">${esc(S['f' + c])}</span>`).join('')}</span>`;
}

function matchRow(m, { lang, tz, now, showLeague, favs }) {
  const S = STR[lang];
  let status = m.status;
  // The data file is a daily snapshot. A kick-off that has passed without a fresh score from the
  // live check is awaiting the next update.
  if (status === 'live' && !m.fresh) status = 'awaiting';
  if (status === 'sched' && now - new Date(m.date).getTime() > 0) status = 'awaiting';
  const done = status === 'ft', scored = done || status === 'live';
  const label = { ft: m.detail ? S[m.detail] : S.ft, postponed: S.postponed, canceled: S.canceled, awaiting: S.awaiting, live: m.clock || S.live }[status] || '';
  const hs = scored ? m.home.score : null, as = scored ? m.away.score : null;
  const win = done && hs !== as ? (hs > as ? 'home' : 'away') : '';
  const mark = (side) => (favs?.has(teamKey(side)) ? `<span class="fav-mark">${STAR}</span>` : '');
  const team = (side, cls) => `<div class="m-team m-${cls}${win && win !== cls ? ' is-lost' : ''}">${cls === 'away' ? crest(side) : ''}<span class="m-name" title="${esc(side.full || side.name)}">${esc(side.name)}</span>${mark(side)}${cls === 'home' ? crest(side) : ''}</div>`;
  const score = scored && hs !== null && as !== null
    ? `<div class="m-score"><span class="num">${esc(hs)}</span><span class="m-sep">-</span><span class="num">${esc(as)}</span></div>`
    : '<div class="m-score m-score-none"><span class="m-sep">v</span></div>';
  const bits = [showLeague && m.league ? `<span class="m-league">${esc(m.league)}</span>` : '', !done && status !== 'canceled' && m.watch ? `<span class="m-watch">${esc(m.watch)}</span>` : ''].join('');
  const meta = bits ? `<span class="m-meta">${bits}</span>` : '';
  return `<li class="match-item" data-id="${esc(m.id)}"><div class="match is-${status}">
<div class="m-when"><time datetime="${esc(m.date)}">${timeOf(m.date, tz)}</time>${label ? `<span class="m-status">${esc(label)}</span>` : ''}</div>
${team(m.home, 'home')}${score}${team(m.away, 'away')}${meta}
<button type="button" class="m-open" aria-expanded="false" aria-label="${esc(S.details)} ${esc(m.home.name)} v ${esc(m.away.name)}"></button>
</div></li>`;
}

// What opens under a match row: who scored, form, venue, and (when ESPN has them) statistics and line-ups.
export function renderDetail(m, { lang, favs, sum, state }) {
  const S = STR[lang];
  const done = m.status === 'ft' || m.status === 'live';
  const teamCell = (side) => `<div class="d-team"><a href="${teamHref(teamKey(side))}">${esc(teamKey(side))}</a>${starBtn(teamKey(side), favs, lang)}${formMarks(side.form, lang)}</div>`;
  const note = { pen: S.pen, og: S.og, rc: S.rc };
  const evs = done && m.ev?.length ? `<ol class="d-events">${m.ev.map((e) => `<li class="is-${e.s === 'h' ? 'h' : 'a'}"><span class="d-ev"><span class="d-min">${esc(e.t)}</span>${esc(e.who)}${note[e.k] ? ` (${esc(note[e.k])})` : ''}</span></li>`).join('')}</ol>` : '';
  const lines = [m.venue ? `${S.venue} ${m.venue}` : '', !done && m.watch ? `${S.watch} ${m.watch}` : ''].filter(Boolean).map((t) => `<p class="d-line">${esc(t)}</p>`).join('');
  let extra = '';
  if (sum) {
    if (sum.stats?.length) extra += `<table class="d-stats"><tbody>${sum.stats.map((r) => `<tr><td class="num">${esc(r.h)}</td><th scope="row">${esc(S[r.k] || r.k)}</th><td class="num">${esc(r.a)}</td></tr>`).join('')}</tbody></table>`;
    if (sum.h || sum.a) {
      const xi = (x) => (x ? `<div><p class="d-sub">${esc(x.formation)}</p><ol class="d-xi">${x.players.map((p) => `<li><span class="d-min">${esc(p.j)}</span>${esc(p.n)}</li>`).join('')}</ol></div>` : '<div></div>');
      extra += `<p class="d-sub">${esc(S.lineups)}</p><div class="d-teams">${xi(sum.h)}${xi(sum.a)}</div>`;
    }
  } else if (state === 'loading') extra = `<p class="d-line d-muted">${esc(S.loading)}</p>`;
  const body = evs + lines + extra;
  return `<div class="m-detail"><div class="d-teams">${teamCell(m.home)}${teamCell(m.away)}</div>${body || `<p class="d-line d-muted">${esc(S.noDetail)}</p>`}</div>`;
}

// One sheet: what is coming up first (from today, soonest first), then what has been played
// (newest first). A finished match shows its score, an upcoming one its kick-off time.
export function renderMatches(matches, { lang, tz, now, showLeague = false, favs }) {
  const S = STR[lang];
  const today = dayKey(now, tz), tomorrow = dayKey(now + 86400e3, tz), yesterday = dayKey(now - 86400e3, tz);
  const days = new Map();
  for (const m of matches) {
    const k = dayKey(m.date, tz);
    if (!days.has(k)) days.set(k, []);
    days.get(k).push(m);
  }
  const keys = [...days.keys()].sort();
  if (!keys.length) return `<div class="empty"><p>${esc(S.noMatches)}</p></div>`;
  const day = (k) => {
    const list = days.get(k);
    const rel = k === today ? S.today : k === tomorrow ? S.tomorrow : k === yesterday ? S.yesterday : '';
    const name = fmt(lang, tz, { weekday: 'long', day: 'numeric', month: 'short' }).format(new Date(list[0].date));
    return `<section class="day${k === today ? ' is-today' : ''}">
<h3 class="day-head"><span class="day-name">${esc(name)}</span>${rel ? `<span class="day-tag">${esc(rel)}</span>` : ''}</h3>
<ul class="matches">${list.map((m) => matchRow(m, { lang, tz, now, showLeague, favs })).join('')}</ul>
</section>`;
  };
  const upcoming = keys.filter((k) => k >= today), past = keys.filter((k) => k < today).reverse();
  return `<section class="sheet" aria-label="${esc(S.fixtures)}">${upcoming.length ? upcoming.map(day).join('') : `<div class="empty"><p>${esc(S.noFixtures)}</p></div>`}</section>`
    + (past.length ? `<section class="sheet sheet-past"><h2 class="sheet-head">${esc(S.recent)}</h2>${past.map(day).join('')}</section>` : '');
}

export function renderTable(groups, lang, { favs, hl } = {}) {
  const S = STR[lang];
  if (!groups?.length) return `<div class="empty"><p>${esc(S.noTable)}</p></div>`;
  const signed = (n) => (n > 0 ? `+${n}` : String(n));
  const hasForm = groups.some((g) => g.rows.some((r) => r.form));
  return groups.map((g) => `${g.name ? `<h3 class="group-name">${esc(g.name)}</h3>` : ''}<table class="standings${hasForm ? ' has-form' : ''}">
<thead><tr><th class="num" scope="col"><span class="visually-hidden">#</span></th><th scope="col">${esc(S.team)}</th><th class="num" scope="col">${esc(S.p)}</th><th class="num wdl" scope="col">${esc(S.w)}</th><th class="num wdl" scope="col">${esc(S.d)}</th><th class="num wdl" scope="col">${esc(S.l)}</th><th class="num" scope="col">${esc(S.gd)}</th><th class="num" scope="col">${esc(S.pts)}</th>${hasForm ? `<th class="form-col" scope="col">${esc(S.form)}</th>` : ''}<th class="fav-col" scope="col"><span class="visually-hidden">${esc(S.follow)}</span></th></tr></thead>
<tbody>${g.rows.map((r) => { const k = teamKey(r); return `<tr${hl === k ? ' class="is-hl"' : ''}><td class="num rank">${esc(r.rank)}</td><th scope="row"><span class="t-team">${crest(r)}<a class="m-name" href="${teamHref(k)}" title="${esc(k)}">${esc(r.name)}</a></span></th><td class="num">${esc(r.p)}</td><td class="num wdl">${esc(r.w)}</td><td class="num wdl">${esc(r.d)}</td><td class="num wdl">${esc(r.l)}</td><td class="num">${esc(signed(r.gd))}</td><td class="num pts">${esc(r.pts)}</td>${hasForm ? `<td class="form-col">${formMarks(r.form, lang)}</td>` : ''}<td class="fav-col">${starBtn(k, favs, lang)}</td></tr>`; }).join('')}</tbody>
</table>`).join('');
}

export function renderLeaders(leaders, lang) {
  const S = STR[lang];
  const list = (title, rows) => (rows?.length ? `<h3 class="group-name">${esc(title)}</h3><ol class="leaders">${rows.map((r, i) => `<li><span class="l-rank">${i + 1}</span><span class="l-name">${esc(r.name)}<span class="l-team">${esc(r.team)}</span></span><span class="l-val">${esc(r.v)}</span></li>`).join('')}</ol>` : '');
  return list(S.scorers, leaders?.goals?.slice(0, 8)) + list(S.assists, leaders?.assists?.slice(0, 5));
}

// Page-head tools: follow a team, and take the fixtures into a calendar.
export function renderTools({ lang, calFile, subUrl, blob, team, favs }) {
  const S = STR[lang], out = [];
  if (team) out.push(`<button type="button" class="btn btn-follow" data-fav="${esc(team)}" aria-pressed="${!!favs?.has(team)}">${esc(favs?.has(team) ? S.following : S.follow)}</button>`);
  if (calFile) out.push(`<a class="tool" href="${esc(calFile)}" download>${esc(S.cal)}</a>`);
  if (subUrl) out.push(`<a class="tool" href="${esc(subUrl)}">${esc(S.calSub)}</a>`);
  if (blob) out.push(`<button type="button" class="tool" data-cal>${esc(S.cal)}</button>`);
  return out.join('');
}

export function renderFavChips(favs, lang) {
  return favs?.size ? `<ul class="chips">${[...favs].map((n) => `<li class="chip"><a href="${teamHref(n)}">${esc(n)}</a>${starBtn(n, favs, lang)}</li>`).join('')}</ul>` : '';
}

// An iCalendar file of matches. Lines are folded short enough to stay inside 75 bytes in Thai too.
export function toICS(matches, name, now = Date.now()) {
  const z = (d) => new Date(d).toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const t = (v) => String(v ?? '').replace(/[\;,]/g, (c) => `\\${c}`).replace(/\r?\n/g, '\\n');
  const fold = (line) => { const n = /^[\x20-\x7e]*$/.test(line) ? 74 : 24; const out = []; for (let i = 0; i < line.length; i += n) out.push((i ? ' ' : '') + line.slice(i, i + n)); return out.join('\r\n'); };
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//PerdBall//fixtures//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', `X-WR-CALNAME:${t(name)}`, 'REFRESH-INTERVAL;VALUE=DURATION:PT12H', 'X-PUBLISHED-TTL:PT12H'];
  for (const m of matches) {
    if (m.status === 'canceled' || m.status === 'postponed') continue;
    const start = new Date(m.date).getTime();
    const score = m.status === 'ft' && m.home.score !== null ? ` ${m.home.score}-${m.away.score} ` : ' v ';
    L.push('BEGIN:VEVENT', `UID:${t(m.id)}@football-fixtures`, `DTSTAMP:${z(now)}`, `DTSTART:${z(start)}`, `DTEND:${z(start + 2 * 3600e3)}`,
      `SUMMARY:${t(m.home.name + score + m.away.name)}`);
    if (m.venue) L.push(`LOCATION:${t(m.venue)}`);
    const desc = [m.league, m.watch].filter(Boolean).join(', ');
    if (desc) L.push(`DESCRIPTION:${t(desc)}`);
    L.push('END:VEVENT');
  }
  L.push('END:VCALENDAR');
  return L.map(fold).join('\r\n') + '\r\n';
}

export function newsFor(news, league, lang, limit = 12) {
  let items = (news || []).filter((n) => league === 'all' || n.tags?.includes(league));
  if (lang === 'en') items = items.filter((n) => n.lang === 'en');
  else items = [...items.filter((n) => n.lang === 'th'), ...items.filter((n) => n.lang !== 'th')];
  return items.slice(0, limit);
}

function ago(ts, lang, now) {
  const mins = Math.round((new Date(ts).getTime() - now) / 60000);
  const rtf = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' });
  if (Math.abs(mins) < 60) return rtf.format(Math.min(mins, -1), 'minute');
  if (Math.abs(mins) < 1440) return rtf.format(Math.round(mins / 60), 'hour');
  return rtf.format(Math.round(mins / 1440), 'day');
}

export function renderNews(items, { lang, now }) {
  if (!items.length) return `<div class="empty"><p>${esc(STR[lang].noNews)}</p></div>`;
  return `<ul class="news">${items.map((n) => `<li><a href="${esc(safeUrl(n.url))}" target="_blank" rel="noopener noreferrer"${n.lang !== lang ? ` lang="${esc(n.lang)}"` : ''}>${esc(n.t)}</a><span class="news-meta"><span>${esc(n.src)}</span><time datetime="${esc(n.ts)}">${esc(ago(n.ts, lang, now))}</time></span></li>`).join('')}</ul>`;
}

export function renderUpdated(ts, { lang, tz }) {
  return `${esc(STR[lang].updated)} <time datetime="${esc(ts)}">${esc(fmt(lang, tz, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(ts)))}</time>`;
}

// The "where to watch" guide. `watch` is the hand-maintained watch.json; `league` is one league's
// entry, or null for the all-leagues view, which lists every league's broadcaster in short.
export function renderWatch(watch, league, leagues, lang) {
  const S = STR[lang];
  if (!watch?.leagues) return `<div class="empty"><p>${esc(S.noWatch)}</p></div>`;
  const tag = (k) => `<span class="watch-tag${k === 'paid' ? '' : ' is-free'}">${esc(k === 'free' ? S.free : k === 'some-free' ? S.someFree : S.paid)}</span>`;
  const checked = `<p class="watch-checked">${esc(S.checked)} <time datetime="${esc(watch.checked)}">${esc(fmt(lang, 'UTC', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(watch.checked)))}</time>. ${esc(S.watchCaveat)}</p>`;
  if (league === 'all') {
    return `<ul class="watch">${leagues.filter((l) => watch.leagues[l.id]).map((l) => `<li><span class="watch-name">${esc(lang === 'th' ? l.th : l.name)}</span><span class="watch-where">${esc(watch.leagues[l.id].label)}</span></li>`).join('')}</ul>${checked}`;
  }
  const w = watch.leagues[league];
  if (!w) return `<div class="empty"><p>${esc(S.noWatch)}</p></div>`;
  const name = (x) => esc(lang === 'en' && x.en ? x.en : x.name);
  return `<ul class="watch">${w.where.map((x) => `<li>${safeUrl(x.url) ? `<a class="watch-name" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${name(x)}</a>` : `<span class="watch-name">${name(x)}</span>`}${tag(x.kind)}</li>`).join('')}</ul><p class="watch-note">${esc(lang === 'th' ? w.th : w.en)}</p>${checked}`;
}
