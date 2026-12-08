// Pure HTML renderers shared by the page (app.js) and the daily build (scripts/update.mjs).
// Everything from a feed goes through esc() before it reaches the page.

export const STR = {
  th: {
    all: 'ทุกลีก', mine: 'ทีมของฉัน', dark: 'โหมดมืด', search: 'ค้นหาทีม', noResults: 'ไม่พบทีมนี้', follow: 'ติดตาม', following: 'ติดตามแล้ว',
    noFavs: 'ยังไม่ได้ติดตามทีมใด กดรูปดาวข้างชื่อทีมในตารางคะแนน หรือค้นหาทีมด้านบน แล้วโปรแกรมของทีมนั้นจะมารวมอยู่ที่นี่',
    form: 'ฟอร์ม', fW: 'ช', fD: 'ส', fL: 'พ', scorers: 'ดาวซัลโว', assists: 'แอสซิสต์',
    cal: 'เพิ่มลงปฏิทิน', calSub: 'ติดตามปฏิทินอัตโนมัติ', details: 'รายละเอียด', lineups: 'ผู้เล่นตัวจริง', venue: 'สนาม',
    pen: 'จุดโทษ', og: 'เข้าประตูตัวเอง', rc: 'ใบแดง', loading: 'กำลังโหลดรายละเอียด', noDetail: 'ยังไม่มีรายละเอียดของคู่นี้',
    possessionPct: 'ครองบอล (%)', totalShots: 'ยิง', shotsOnTarget: 'ยิงตรงกรอบ', wonCorners: 'เตะมุม', foulsCommitted: 'ฟาวล์', yellowCards: 'ใบเหลือง', matches: 'โปรแกรมและผล', watch: 'ดูช่องไหน', paid: 'ต้องสมัครสมาชิก', free: 'ดูฟรี', someFree: 'ฟรีบางคู่', checked: 'ตรวจสอบล่าสุด', watchCaveat: 'ช่องและแพ็กเกจเปลี่ยนได้ ตรวจกับผู้ให้บริการก่อนสมัคร', noWatch: 'ยังไม่มีข้อมูลช่องถ่ายทอดของลีกนี้', recent: 'ผลที่ผ่านมา', fixtures: 'โปรแกรม', results: 'ผลบอล', table: 'ตารางคะแนน', news: 'ข่าว',
    today: 'วันนี้', tomorrow: 'พรุ่งนี้', yesterday: 'เมื่อวาน',
    ft: 'จบ', aet: 'ต่อเวลา', pens: 'จุดโทษ', postponed: 'เลื่อน', canceled: 'ยกเลิก', live: 'กำลังแข่ง', awaiting: 'รอผล',
    team: 'ทีม', p: 'แข่ง', w: 'ชนะ', d: 'เสมอ', l: 'แพ้', gd: 'ได้เสีย', pts: 'แต้ม',
    noFixtures: 'ยังไม่มีโปรแกรมในช่วง 3 สัปดาห์ข้างหน้า',
    noMatches: 'ยังไม่มีโปรแกรมหรือผลการแข่งขันในช่วงนี้',
    noTable: 'เลือกลีกด้านบนเพื่อดูตารางคะแนน', noNews: 'ยังไม่มีข่าวใหม่ของลีกนี้',
    updated: 'อัปเดตล่าสุด', thaiTime: 'เวลาไทย', localTime: 'เวลาตามเครื่องของคุณ',
    loadError: 'โหลดข้อมูลล่าสุดไม่ได้', retry: 'ลองใหม่', leagues: 'เลือกลีก', views: 'มุมมอง',
    todayTitle: 'โปรแกรมบอลวันนี้', noToday: 'วันนี้ยังไม่มีโปรแกรมการแข่งขัน', lastNight: 'ผลเมื่อคืน', lastNightTitle: 'ผลบอลเมื่อคืน', noLastNight: 'ยังไม่มีผลการแข่งขันตั้งแต่เมื่อวาน', h2h: 'พบกันล่าสุด', preview: 'วิเคราะห์ก่อนเกม', previewNote: 'เขียนโดย AI จากตารางคะแนนและผลการแข่งขันล่าสุด ไม่ใช่การทำนายผล', hasPreview: 'อ่านบทวิเคราะห์', facts: 'ข้อมูลก่อนเกม', seeFacts: 'ดูข้อมูลก่อนเกม', last5: '5 นัดล่าสุด', scorers: 'ทำประตูในรายการนี้', awayAt: 'เยือน', homeV: 'เหย้า', share: 'แชร์คู่นี้', copied: 'คัดลอกลิงก์แล้ว', sharePick: 'แชร์โปรแกรม', pickHint: 'แตะคู่ที่ต้องการแชร์', pickedN: 'เลือกแล้ว {n} คู่', pickAll: 'เลือกทั้งหมดในหน้านี้', pickClear: 'ล้าง', pickDone: 'แชร์', pickCancel: 'ยกเลิก', pickOne: 'เลือกคู่นี้', shareFixtures: 'โปรแกรมบอล', shareResults: 'ผลบอล', shareFoot: 'โปรแกรม ผลบอล และช่องถ่ายทอดสด ครบทุกลีก ที่', shareImg: 'แชร์รูป', saveImg: 'บันทึกรูป', copyList: 'คัดลอกข้อความ', listCopied: 'คัดลอกข้อความแล้ว', making: 'กำลังทำรูป…', close: 'ปิด', shareHead: 'แชร์ให้เพื่อน', scanQr: 'หรือสแกน QR ด้านขวา', highlights: 'หาไฮไลต์ใน YouTube',
    tAll: 'รวม', tHome: 'เหย้า', tAway: 'เยือน', agg: 'รวม', squad: 'ผู้เล่น', teamScorers: 'ดาวซัลโวของทีม', posG: 'ผู้รักษาประตู', posD: 'กองหลัง', posM: 'กองกลาง', posF: 'กองหน้า', posX: 'อื่น ๆ',
    player: 'ผู้เล่น', age: 'อายุ', apps: 'ลงเล่น', goals: 'ประตู', noSquad: 'ยังไม่มีรายชื่อผู้เล่นของทีมนี้', loadingSquad: 'กำลังโหลดรายชื่อผู้เล่น',
    alerts: 'แจ้งเตือนประตู', goal: 'ประตู', install: 'ติดตั้งเป็นแอป', offline: 'ออฟไลน์อยู่ กำลังแสดงข้อมูลที่บันทึกไว้ล่าสุด',
    crestNote: 'ตราสโมสรและชื่อลีกเป็นเครื่องหมายการค้าของเจ้าของ ใช้เพื่อระบุทีมเท่านั้น เว็บนี้ไม่ได้เป็นส่วนหนึ่งของลีกหรือสโมสรใด',
    gaNote: 'เว็บนี้ใช้ Google Analytics นับจำนวนผู้เข้าชม ไม่ใช้เพื่อการโฆษณา',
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
    todayTitle: "Today's matches", noToday: 'No matches today.', lastNight: 'Last night', lastNightTitle: "Last night's results", noLastNight: 'No results since yesterday.', h2h: 'Previous meetings', preview: 'Pre-match preview', previewNote: 'Written by AI from the table and recent results. Not a prediction.', hasPreview: 'Read preview', facts: 'Pre-match facts', seeFacts: 'See the facts', last5: 'Last five matches', scorers: 'Scorers in this competition', awayAt: 'away', homeV: 'home', share: 'Share this match', copied: 'Link copied', sharePick: 'Share matches', pickHint: 'Tap the matches to share', pickedN: '{n} picked', pickAll: 'Pick all on this page', pickClear: 'Clear', pickDone: 'Share', pickCancel: 'Cancel', pickOne: 'Pick this match', shareFixtures: 'Fixtures', shareResults: 'Results', shareFoot: 'Fixtures, results and Thai TV channels for every league at', shareImg: 'Share image', saveImg: 'Save image', copyList: 'Copy text', listCopied: 'Text copied', making: 'Making the image…', close: 'Close', shareHead: 'Share with friends', scanQr: 'or scan the QR code', highlights: 'Find highlights on YouTube',
    tAll: 'All', tHome: 'Home', tAway: 'Away', agg: 'agg', squad: 'Squad', teamScorers: 'Team top scorers', posG: 'Goalkeepers', posD: 'Defenders', posM: 'Midfielders', posF: 'Forwards', posX: 'Others',
    player: 'Player', age: 'Age', apps: 'Apps', goals: 'Goals', noSquad: 'No squad list for this team yet.', loadingSquad: 'Loading the squad',
    alerts: 'Goal alerts', goal: 'Goal', install: 'Install as an app', offline: 'You are offline. Showing the last saved data.',
    crestNote: 'Club crests and league names are trademarks of their owners, shown only to identify teams. This site is not affiliated with any league or club.',
    gaNote: 'This site uses Google Analytics to count visits. It is not used for advertising.',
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

// href: where a tab leads. The page uses hash links; the build passes real page addresses for search engines.
// Every tab also carries its in-page route, so the page can switch league without a reload.
// Leagues sit in menus by region, with sub-headings inside a menu. A league missing here lands in "Other".
const NAV_GROUPS = [
  { th: 'อังกฤษ', en: 'England', parts: [{ th: 'ลีก', en: 'League', ids: ['eng.1'] }, { th: 'ถ้วย', en: 'Cups', ids: ['eng.fa', 'eng.league_cup'] }] },
  { th: 'ยุโรป', en: 'Europe', parts: [{ th: 'ลีก', en: 'Leagues', ids: ['esp.1', 'ger.1', 'ita.1', 'fra.1'] }, { th: 'ถ้วยยุโรป', en: 'European cups', ids: ['uefa.champions', 'uefa.europa'] }] },
  { th: 'ไทย เอเชีย', en: 'Thailand, Asia', parts: [{ th: 'ไทย', en: 'Thailand', ids: ['tha.1', 'tha.nt'] }, { th: 'เอเชีย', en: 'Asia', ids: ['afc.champions', 'afc.asian.cup', 'jpn.1'] }] },
];
const CHEVRON = '<svg class="chev" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export function renderLeagueTabs(leagues, current, lang, href = (id) => viewHref(id, 'matches')) {
  const logoImg = (logo) => (safeUrl(logo) ? `<img class="league-logo" src="${esc(logo)}" alt="" width="24" height="24" decoding="async">` : '');
  const link = (cls, id, label, logo) => `<a class="${cls}" href="${esc(href(id))}" data-route="${esc(viewHref(id, 'matches'))}"${id === current ? ' aria-current="page"' : ''}>${logoImg(logo)}${esc(label)}</a>`;
  const name = (l) => (lang === 'th' ? l.th : l.name);
  const byId = new Map(leagues.map((l) => [l.id, l]));
  const placed = new Set(NAV_GROUPS.flatMap((g) => g.parts.flatMap((p) => p.ids)));
  const rest = leagues.filter((l) => !placed.has(l.id)).map((l) => l.id);
  const groups = rest.length ? [...NAV_GROUPS, { th: 'อื่นๆ', en: 'Other', parts: [{ ids: rest }] }] : NAV_GROUPS;
  const menu = (g) => {
    const parts = g.parts.map((p) => ({ ...p, items: p.ids.map((id) => byId.get(id)).filter(Boolean) })).filter((p) => p.items.length);
    if (!parts.length) return '';
    const here = parts.flatMap((p) => p.items).find((l) => l.id === current);
    // The button names the league you are on, so the bar always says where you are (phones keep the region name).
    const gName = esc(lang === 'th' ? g.th : g.en);
    const label = here ? `${logoImg(here.logo)}<span class="g-here">${esc(name(here))}</span><span class="g-name">${gName}</span>` : gName;
    const body = parts.map((p) => `<div class="league-part">${parts.length > 1 && p.th ? `<p class="league-part-head">${esc(lang === 'th' ? p.th : p.en)}</p>` : ''}${p.items.map((l) => link('league-item', l.id, name(l), l.logo)).join('')}</div>`).join('');
    return `<details class="league-group" name="league-group"><summary class="league-tab"${here ? ' data-here' : ''}>${label}${CHEVRON}</summary><div class="league-menu">${body}</div></details>`;
  };
  return link('league-tab', 'today', STR[lang].today) + link('league-tab', 'results', STR[lang].lastNight) + groups.map(menu).join('');
}

// Other names people search a competition by.
const AKA = { 'eng.1': 'พรีเมียร์ลีกอังกฤษ', 'esp.1': 'ลาลีกา สเปน', 'ger.1': 'บุนเดสลีกา เยอรมัน', 'ita.1': 'กัลโช่ เซเรีย อา อิตาลี', 'fra.1': 'ลีกเอิง ฝรั่งเศส',
  'uefa.champions': 'ยูฟ่า แชมเปียนส์ลีก ยูซีแอล', 'uefa.europa': 'ยูฟ่า ยูโรปาลีก', 'eng.fa': 'เอฟเอ คัพ อังกฤษ', 'eng.league_cup': 'คาราบาว คัพ ลีกคัพอังกฤษ',
  'tha.1': 'ไทยลีก 1', 'tha.nt': 'ทีมชาติไทย ช้างศึก', 'afc.champions': 'เอเอฟซี แชมเปียนส์ลีก อีลิท ACL', 'afc.asian.cup': 'เอเชียน คัพ 2027', 'jpn.1': 'เจลีก ญี่ปุ่น J1' };

// What a page says about itself: the browser title, the description for search results and the
// line under the heading. The build and the page both use it, so a search engine reads the same
// words either way. scope: 'today', 'results' or a league id (with lg). Other scopes return null.
export function pageWords(scope, lg, lang, brand = 'เปิดบอล', team = null) {
  const th = lang === 'th';
  // A team: team = { name, th (Thai name or empty), league (Thai league name or empty) }.
  if (scope === 'team' && team) {
    const n = team.th || team.name, both = team.th ? `${team.th} (${team.name})` : team.name;
    return th
      ? { title: `${both}: โปรแกรม ผลบอล ดูบอลช่องไหน | ${brand}`,
        desc: `โปรแกรม${n}ทุกรายการ เวลาไทย ผลบอล${n}ล่าสุด${team.league ? ` อันดับใน${team.league}` : ''} และดูบอล${n}ช่องไหน อัปเดตทุกวัน`,
        lede: `โปรแกรม${n} ผลบอลล่าสุด${team.league ? ` อันดับใน${team.league}` : ''} และช่องถ่ายทอดสด เวลาไทย` }
      : { title: `${team.name}: fixtures, results and Thai TV channels | ${brand}`,
        desc: `${team.name} fixtures in Thai time, latest results${team.league ? `, ${team.league} position` : ''} and where to watch in Thailand.`,
        lede: `${team.name} fixtures, results and where to watch, in Thai time.` };
  }
  if (scope === 'today') return th
    ? { title: `โปรแกรมบอลวันนี้ ตารางบอลวันนี้ ผลบอลสด ดูบอลช่องไหน | ${brand}`,
      desc: 'โปรแกรมบอลวันนี้และตารางบอลคืนนี้ทุกลีก เวลาไทย พร้อมผลบอลสด ตารางคะแนน และช่องถ่ายทอดสด พรีเมียร์ลีก ลาลีกา แชมเปียนส์ลีก ไทยลีก ทีมชาติไทย ดูบอลช่องไหนเช็กได้ที่นี่',
      lede: 'ตารางบอลวันนี้และโปรแกรมบอลคืนนี้ทุกลีก เวลาไทย พร้อมผลบอลสดและช่องถ่ายทอดสดว่าดูบอลช่องไหน' }
    : { title: `Today's football fixtures, live scores and Thai TV channels | ${brand}`,
      desc: "Today's football fixtures in Thai time for every league, with live scores, tables and where to watch in Thailand.",
      lede: "Today's fixtures in every league, with live scores and where to watch in Thailand." };
  if (scope === 'results') return th
    ? { title: `ผลบอลเมื่อคืน ผลบอลล่าสุด ผลบอลวันนี้ทุกลีก | ${brand}`,
      desc: 'ผลบอลเมื่อคืน ผลบอลล่าสุดและผลบอลวันนี้ทุกลีก พรีเมียร์ลีก ลาลีกา บุนเดสลีกา เซเรีย อา แชมเปียนส์ลีก ไทยลีก และทีมชาติไทย พร้อมสกอร์ ผู้ทำประตู และสถิติของแต่ละคู่',
      lede: 'ผลบอลเมื่อคืนและผลบอลล่าสุดทุกลีก กดที่แต่ละคู่เพื่อดูผู้ทำประตูและสถิติ' }
    : { title: `Last night's football results and latest scores | ${brand}`,
      desc: "Last night's football results and the latest scores from every league, with scorers and match stats.",
      lede: "Last night's results and the latest scores. Open a match for scorers and stats." };
  if (!lg) return null;
  const tbl = lg.table?.length ? (th ? 'ตารางคะแนน' : 'table') : (th ? 'สายการแข่งขัน' : 'draw');
  const top = lg.leaders?.scorers?.length || lg.leaders?.goals?.length || (Array.isArray(lg.leaders) && lg.leaders.length);
  const sc = top ? (th ? ' ดาวซัลโว' : ', top scorers') : '';
  if (!th) return { title: `${lg.name}: fixtures, results, ${tbl} and Thai TV channels | ${brand}`,
    desc: `${lg.name} fixtures in Thai time, with results, the ${tbl}${sc} and where to watch in Thailand.`,
    lede: `${lg.name} fixtures, results, ${tbl}${sc} and where to watch in Thailand.` };
  const aka = AKA[lg.id] || lg.th;
  return { title: `${lg.th}: โปรแกรมบอล ผลบอล ${tbl} ถ่ายทอดสดช่องไหน | ${brand}`,
    desc: `โปรแกรม${aka} (${lg.name}) เรียงตามวัน เวลาไทย พร้อมผลบอล${lg.th}ล่าสุด ${tbl}${sc} และช่องถ่ายทอดสดในไทย อัปเดตทุกวัน`,
    lede: `โปรแกรม${aka} ผลบอลล่าสุด ${tbl}${sc} และช่องถ่ายทอดสด เวลาไทย` };
}

// The football day runs from 06:00 to 06:00, so a 02:00 kick-off sits with the evening before it.
export function todayMatches(matches, now, tz) {
  const hour = (d) => Number(timeOf(d, tz).slice(0, 2));
  const day = hour(now) >= 6 ? dayKey(now, tz) : dayKey(now - 86400e3, tz);
  const next = new Date(Date.parse(`${day}T12:00:00Z`) + 86400e3).toISOString().slice(0, 10);
  return matches.filter((m) => { const k = dayKey(m.date, tz), h = hour(m.date); return (k === day && h >= 6) || (k === next && h < 6); });
}

// Last night's results: everything that has kicked off since 06:00 on the football day before this
// one, so a 02:00 match and yesterday evening's match both count. Matches still being played stay in.
export function recentResults(matches, now, tz) {
  const hour = (d) => Number(timeOf(d, tz).slice(0, 2));
  const day = hour(now) >= 6 ? dayKey(now, tz) : dayKey(now - 86400e3, tz);
  const prev = new Date(Date.parse(`${day}T12:00:00Z`) - 86400e3).toISOString().slice(0, 10);
  return matches.filter((m) => {
    if (m.status === 'postponed' || m.status === 'canceled' || new Date(m.date).getTime() > now) return false;
    const k = dayKey(m.date, tz);
    return k > prev || (k === prev && hour(m.date) >= 6);
  });
}

const ROUNDS = {
  th: { 'first-round': 'รอบแรก', 'second-round': 'รอบสอง', 'third-round': 'รอบสาม', 'fourth-round': 'รอบสี่', 'fifth-round': 'รอบห้า', 'round-of-32': 'รอบ 32 ทีม', 'round-of-16': 'รอบ 16 ทีม',
    'knockout-round-playoffs': 'รอบเพลย์ออฟ', quarterfinals: 'รอบ 8 ทีม', semifinals: 'รอบรองชนะเลิศ', final: 'รอบชิงชนะเลิศ', 'third-place': 'ชิงอันดับสาม' },
  en: { quarterfinals: 'Quarter-finals', semifinals: 'Semi-finals', 'knockout-round-playoffs': 'Knockout play-offs', 'third-place': 'Third place' },
};
export function roundName(slug, lang) {
  const t = String(slug || '').replace(/-/g, ' ');
  return ROUNDS[lang][slug] || t.charAt(0).toUpperCase() + t.slice(1);
}
// What a place in the table leads to, in Thai. The feed's own English wording is the fallback.
export function zoneName(t, lang) {
  if (lang !== 'th') return t;
  const map = [[/champions league/i, 'ไปแชมเปียนส์ลีก'], [/europa league/i, 'ไปยูโรปาลีก'], [/conference/i, 'ไปคอนเฟอเรนซ์ลีก'], [/relegation play-?off/i, 'เพลย์ออฟหนีตกชั้น'], [/relegat/i, 'ตกชั้น'],
    [/eliminat/i, 'ตกรอบ'], [/third-placed/i, 'อันดับสามที่ดีที่สุดเข้ารอบ 16 ทีม'], [/round of 16/i, 'เข้ารอบ 16 ทีม'], [/unseeded/i, 'เพลย์ออฟ (ไม่ใช่ทีมวาง)'], [/seeded/i, 'เพลย์ออฟ (ทีมวาง)'],
    [/play-?off/i, 'เพลย์ออฟ'], [/promot/i, 'เลื่อนชั้น'], [/quarter/i, 'เข้ารอบ 8 ทีม'], [/qualif|advance/i, 'เข้ารอบต่อไป']];
  return (map.find(([re]) => re.test(t)) || [0, t])[1];
}

// A team's crest, from its table row or any match it plays, and a larger copy for the page heading.
export function teamLogo(leagues, name) {
  for (const l of leagues || []) for (const g of l.table || []) for (const r of g.rows) if (teamKey(r) === name && r.logo) return r.logo;
  for (const l of leagues || []) for (const m of l.matches || []) for (const t of [m.home, m.away]) if (teamKey(t) === name && t.logo) return t.logo;
  return '';
}
const bigLogo = (u) => (u ? u.replace(/([?&])h=\d+&w=\d+/, '$1h=160&w=160').replace(/\/tiny$/, '/small') : u);
// The heading of a team's page: its crest on a light tile (so a dark crest still shows on the pitch), then its name.
export function renderTeamTitle(label, logo) {
  const u = safeUrl(bigLogo(logo));
  return `${u ? `<span class="team-crest"><img src="${esc(u)}" alt="" width="80" height="80" decoding="async"></span>` : ''}<span>${esc(label)}</span>`;
}

export function crest(side) {
  const u = safeUrl(side.logo);
  return u ? `<img class="crest" src="${esc(u)}" alt="" width="24" height="24" loading="lazy" decoding="async">` : '<span class="crest crest-none" aria-hidden="true"></span>';
}

const FACTS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20V11M12 20V4M19 20v-6"/></svg>';
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2l2.7 5.5 6.1.9-4.4 4.3 1 6-5.4-2.8-5.4 2.8 1-6-4.4-4.3 6.1-.9z"/></svg>';
export const teamKey = (side) => side.full || side.name;
// Teams with a page of their own (team/<slug>/) link to it, so search engines can follow; a click still
// switches in place through data-route. Other teams link to the in-page team view only.
export const teamSlug = (name) => String(name).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'team';
let teamPages = new Set(), teamBase = 'https://pond1982.github.io/football/';
export function setTeamPages(names, base) { teamPages = new Set(names || []); if (base) teamBase = base; }
export const teamRoute = (name) => viewHref('team/' + encodeURIComponent(name), 'matches');
export const teamPage = (name) => (teamPages.has(name) ? `${teamBase}team/${teamSlug(name)}/` : null);
export const teamHref = (name) => teamPage(name) || teamRoute(name);
const teamAttrs = (name) => `href="${esc(teamHref(name))}" data-route="${esc(teamRoute(name))}"`;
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
  const where = [showLeague && m.league ? m.league : '', m.rd ? roundName(m.rd, lang) : ''].filter(Boolean).join(', ');
  const bits = [where ? `<span class="m-league">${esc(where)}</span>` : '', !done && status !== 'canceled' && m.watch ? `<span class="m-watch">${esc(m.watch)}</span>` : '', !scored && (m.pv || m.fs) ? `<span class="m-pv">${FACTS}${esc(m.pv ? S.hasPreview : S.seeFacts)}</span>` : ''].join('');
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
  const teamCell = (side) => `<div class="d-team"><a ${teamAttrs(teamKey(side))}>${esc(teamKey(side))}</a>${starBtn(teamKey(side), favs, lang)}${formMarks(side.form, lang)}</div>`;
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
  // Previous meetings come with the daily data; a 1 in the last slot means the sides were the other way round.
  const day = (d) => fmt(lang, 'UTC', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(`${d}T12:00:00Z`));
  const h2h = m.h2h?.length ? `<p class="d-sub">${esc(S.h2h)}</p><ol class="d-h2h">${m.h2h.map(([d, hs, as, flip]) => `<li><time datetime="${esc(d)}">${esc(day(d))}</time><span>${esc((flip ? m.away : m.home).name)} <span class="num">${esc(hs)}-${esc(as)}</span> ${esc((flip ? m.home : m.away).name)}</span></li>`).join('')}</ol>` : '';
  const yt = `https://www.youtube.com/results?search_query=${encodeURIComponent(`${teamKey(m.home)} ${teamKey(m.away)} highlights`)}`;
  const actions = `<div class="d-actions"><button type="button" class="tool" data-share="${esc(m.id)}">${esc(S.share)}</button>${m.status === 'ft' ? `<a class="tool" href="${esc(yt)}" target="_blank" rel="noopener noreferrer">${esc(S.highlights)}</a>` : ''}</div>`;
  // The preview is written ahead of the match from the daily data; once the match starts it gives way to the score.
  const pv = !done && m.pv?.[lang] ? `<div class="d-preview"><p class="d-sub">${esc(S.preview)}</p>${m.pv[lang].split(/\n\s*\n/).map((t) => `<p>${esc(t.trim())}</p>`).join('')}<p class="d-note">${esc(S.previewNote)}</p></div>` : '';
  // The facts behind the preview: each side's last five matches (oldest first) and who has been scoring.
  const day5 = (d) => fmt(lang, 'UTC', { day: 'numeric', month: 'short' }).format(new Date(`${d}T12:00:00Z`));
  const factCol = (f) => `<div>${f.last.length ? `<ol class="d-last">${f.last.map(([d, at, opp, sc, r]) => `<li title="${esc(day5(d))}"><span class="form"><span class="f-${esc(r)}">${esc(S['f' + r] || '')}</span></span><span class="d-opp">${esc(opp)} <span class="d-muted">(${esc(at === 'a' ? S.awayAt : S.homeV)})</span></span><span class="num">${esc(sc)}</span></li>`).join('')}</ol>` : ''}${f.top.length ? `<p class="d-line d-muted">${esc(S.scorers)}: ${f.top.map(([n, g]) => `${esc(n)} ${esc(g)}`).join(', ')}</p>` : ''}</div>`;
  const facts = !done && m.fs ? `<p class="d-sub d-facts-head">${FACTS}${esc(S.facts)}: ${esc(S.last5)}</p><div class="d-teams d-facts">${factCol(m.fs.h)}${factCol(m.fs.a)}</div>` : '';
  const body = evs + lines + pv + facts + extra + h2h;
  return `<div class="m-detail"><div class="d-teams">${teamCell(m.home)}${teamCell(m.away)}</div>${body || `<p class="d-line d-muted">${esc(S.noDetail)}</p>`}${actions}</div>`;
}

// One sheet: what is coming up first (from today, soonest first), then what has been played
// (newest first). A finished match shows its score, an upcoming one its kick-off time.
// played: a list of results only, newest day first, in one sheet.
export function renderMatches(matches, { lang, tz, now, showLeague = false, favs, emptyText, played = false }) {
  const S = STR[lang];
  const today = dayKey(now, tz), tomorrow = dayKey(now + 86400e3, tz), yesterday = dayKey(now - 86400e3, tz);
  const days = new Map();
  for (const m of matches) {
    const k = dayKey(m.date, tz);
    if (!days.has(k)) days.set(k, []);
    days.get(k).push(m);
  }
  const keys = [...days.keys()].sort();
  if (!keys.length) return `<div class="empty"><p>${esc(emptyText || S.noMatches)}</p></div>`;
  const day = (k) => {
    const list = days.get(k);
    const rel = k === today ? S.today : k === tomorrow ? S.tomorrow : k === yesterday ? S.yesterday : '';
    const name = fmt(lang, tz, { weekday: 'long', day: 'numeric', month: 'short' }).format(new Date(list[0].date));
    return `<section class="day${k === today ? ' is-today' : ''}">
<h3 class="day-head"><span class="day-name">${esc(name)}</span>${rel ? `<span class="day-tag">${esc(rel)}</span>` : ''}</h3>
<ul class="matches">${list.map((m) => matchRow(m, { lang, tz, now, showLeague, favs })).join('')}</ul>
</section>`;
  };
  if (played) return `<section class="sheet" aria-label="${esc(S.results)}">${keys.reverse().map(day).join('')}</section>`;
  const upcoming = keys.filter((k) => k >= today), past = keys.filter((k) => k < today).reverse();
  return `<section class="sheet" aria-label="${esc(S.fixtures)}">${upcoming.length ? upcoming.map(day).join('') : `<div class="empty"><p>${esc(S.noFixtures)}</p></div>`}</section>`
    + (past.length ? `<section class="sheet sheet-past"><h2 class="sheet-head">${esc(S.recent)}</h2>${past.map(day).join('')}</section>` : '');
}

// zones: [{ c, t }] the key to the coloured places. split: home and away tables as rows of
// [team id, P, W, D, L, GF, GA, Pts]. mode: 'all', 'home' or 'away'.
export function renderTable(groups, lang, { favs, hl, zones, split, mode = 'all' } = {}) {
  const S = STR[lang];
  if (!groups?.length) return `<div class="empty"><p>${esc(S.noTable)}</p></div>`;
  const signed = (n) => (n > 0 ? `+${n}` : String(n));
  const canSplit = groups.length === 1 && split?.home?.length;
  if (!canSplit) mode = 'all';
  let shown = groups;
  if (mode !== 'all') {
    const base = new Map(groups[0].rows.map((r) => [r.tid, r]));
    shown = [{ name: '', rows: split[mode].filter((x) => base.has(x[0])).map((x, i) => {
      const b = base.get(x[0]);
      return { name: b.name, full: b.full, logo: b.logo, rank: i + 1, p: x[1], w: x[2], d: x[3], l: x[4], gf: x[5], ga: x[6], gd: x[5] - x[6], pts: x[7] };
    }) }];
  }
  const hasForm = shown.some((g) => g.rows.some((r) => r.form));
  const seg = canSplit ? `<div class="seg" role="group" aria-label="${esc(S.table)}">${[['all', S.tAll], ['home', S.tHome], ['away', S.tAway]].map(([k, t]) => `<button type="button" data-tmode="${k}" aria-pressed="${mode === k}">${esc(t)}</button>`).join('')}</div>` : '';
  const used = new Set(shown.flatMap((g) => g.rows.map((r) => r.z).filter(Boolean)));
  const key = used.size && zones?.length ? `<ul class="zones">${zones.filter((z) => used.has(z.c)).map((z) => `<li><span class="zone-key ${esc(z.c)}" aria-hidden="true"></span>${esc(zoneName(z.t, lang))}</li>`).join('')}</ul>` : '';
  return seg + shown.map((g) => `${g.name ? `<h3 class="group-name">${esc(g.name)}</h3>` : ''}<table class="standings${hasForm ? ' has-form' : ''}">
<thead><tr><th class="num" scope="col"><span class="visually-hidden">#</span></th><th scope="col">${esc(S.team)}</th><th class="num" scope="col">${esc(S.p)}</th><th class="num wdl" scope="col">${esc(S.w)}</th><th class="num wdl" scope="col">${esc(S.d)}</th><th class="num wdl" scope="col">${esc(S.l)}</th><th class="num" scope="col">${esc(S.gd)}</th><th class="num" scope="col">${esc(S.pts)}</th>${hasForm ? `<th class="form-col" scope="col">${esc(S.form)}</th>` : ''}<th class="fav-col" scope="col"><span class="visually-hidden">${esc(S.follow)}</span></th></tr></thead>
<tbody>${g.rows.map((r) => { const k = teamKey(r); return `<tr${hl === k ? ' class="is-hl"' : ''}><td class="num rank${r.z ? ` ${esc(r.z)}` : ''}">${esc(r.rank)}</td><th scope="row"><span class="t-team">${crest(r)}<a class="m-name" ${teamAttrs(k)} title="${esc(k)}">${esc(r.name)}</a></span></th><td class="num">${esc(r.p)}</td><td class="num wdl">${esc(r.w)}</td><td class="num wdl">${esc(r.d)}</td><td class="num wdl">${esc(r.l)}</td><td class="num">${esc(signed(r.gd))}</td><td class="num pts">${esc(r.pts)}</td>${hasForm ? `<td class="form-col">${formMarks(r.form, lang)}</td>` : ''}<td class="fav-col">${starBtn(k, favs, lang)}</td></tr>`; }).join('')}</tbody>
</table>`).join('') + key;
}

// The knockout rounds of a cup, latest round first. Each tie shows its legs and who went through.
export function renderRounds(rounds, lang, tz) {
  const S = STR[lang];
  if (!rounds?.length) return '';
  const day = (d) => fmt(lang, tz, { day: 'numeric', month: 'short' }).format(new Date(d));
  const tie = (t) => {
    const played = t.legs.filter((l) => l[1] !== null);
    const sh = played.reduce((n, l) => n + l[1], 0), sa = played.reduce((n, l) => n + l[2], 0);
    const settled = played.length === t.legs.length;
    const w = t.w || (settled && sh !== sa ? (sh > sa ? 'h' : 'a') : '');
    const legs = t.legs.map((l) => (l[1] === null ? day(l[0]) : `${l[1]}-${l[2]}`)).join(', ');
    const agg = settled && t.legs.length > 1 ? ` (${S.agg} ${sh}-${sa})` : '';
    const side = (x, cls) => `<span class="tie-team tie-${cls}${w && w !== cls ? ' is-lost' : ''}">${cls === 'a' ? crest(x) : ''}<span class="m-name" title="${esc(x.name)}">${esc(x.name)}</span>${cls === 'h' ? crest(x) : ''}</span>`;
    return `<li>${side(t.h, 'h')}<span class="tie-score">${esc(legs + agg)}</span>${side(t.a, 'a')}</li>`;
  };
  return [...rounds].reverse().map((r) => `<h3 class="group-name">${esc(roundName(r.slug, lang))}</h3><ul class="ties">${r.ties.map(tie).join('')}</ul>`).join('');
}

// A club's squad by position, with this season's appearances and goals, and its top scorers first.
export function renderSquad(list, lang, state) {
  const S = STR[lang];
  if (state === 'loading') return `<p class="d-muted">${esc(S.loadingSquad)}</p>`;
  if (!list?.length) return `<div class="empty"><p>${esc(S.noSquad)}</p></div>`;
  const top = list.filter((p) => p.goals > 0).sort((a, b) => b.goals - a.goals || (a.apps ?? 99) - (b.apps ?? 99)).slice(0, 5);
  const scorers = top.length ? `<h3 class="group-name">${esc(S.teamScorers)}</h3><ol class="leaders">${top.map((p, i) => `<li><span class="l-rank">${i + 1}</span><span class="l-name">${esc(p.n)}</span><span class="l-val">${esc(p.goals)}</span></li>`).join('')}</ol>` : '';
  const v = (x) => (x === null || x === undefined ? '' : esc(x));
  const body = ['G', 'D', 'M', 'F', ''].map((pos) => {
    const rows = list.filter((p) => p.pos === pos);
    if (!rows.length) return '';
    return `<tbody><tr class="pos-row"><th colspan="5" scope="rowgroup">${esc(S[`pos${pos || 'X'}`])}</th></tr>${rows.map((p) => `<tr><td class="num">${v(p.j)}</td><th scope="row">${esc(p.n)}</th><td class="num">${v(p.age)}</td><td class="num">${v(p.apps)}</td><td class="num">${v(p.goals)}</td></tr>`).join('')}</tbody>`;
  }).join('');
  return `${scorers}<table class="squad"><thead><tr><th class="num" scope="col"><span class="visually-hidden">#</span></th><th scope="col">${esc(S.player)}</th><th class="num" scope="col">${esc(S.age)}</th><th class="num" scope="col">${esc(S.apps)}</th><th class="num" scope="col">${esc(S.goals)}</th></tr></thead>${body}</table>`;
}

export function renderLeaders(leaders, lang) {
  const S = STR[lang];
  const list = (title, rows) => (rows?.length ? `<h3 class="group-name">${esc(title)}</h3><ol class="leaders">${rows.map((r, i) => `<li><span class="l-rank">${i + 1}</span><span class="l-name">${esc(r.name)}<span class="l-team">${esc(r.team)}</span></span><span class="l-val">${esc(r.v)}</span></li>`).join('')}</ol>` : '');
  return list(S.scorers, leaders?.goals?.slice(0, 8)) + list(S.assists, leaders?.assists?.slice(0, 5));
}

// Page-head tools: follow a team, and take the fixtures into a calendar.
export function renderTools({ lang, calFile, subUrl, blob, team, favs, alerts, pick }) {
  const S = STR[lang], out = [];
  if (team) out.push(`<button type="button" class="btn btn-follow" data-fav="${esc(team)}" aria-pressed="${!!favs?.has(team)}">${esc(favs?.has(team) ? S.following : S.follow)}</button>`);
  if (calFile) out.push(`<a class="tool" href="${esc(calFile)}" download>${esc(S.cal)}</a>`);
  if (subUrl) out.push(`<a class="tool" href="${esc(subUrl)}">${esc(S.calSub)}</a>`);
  if (blob) out.push(`<button type="button" class="tool" data-cal>${esc(S.cal)}</button>`);
  if (pick) out.push(`<button type="button" class="tool" data-pick-start>${esc(S.sharePick)}</button>`);
  if (alerts !== undefined) out.push(`<button type="button" class="btn btn-follow" data-alerts aria-pressed="${!!alerts}">${esc(S.alerts)}</button>`);
  return out.join('');
}

export function renderFavChips(favs, lang) {
  return favs?.size ? `<ul class="chips">${[...favs].map((n) => `<li class="chip"><a ${teamAttrs(n)}>${esc(n)}</a>${starBtn(n, favs, lang)}</li>`).join('')}</ul>` : '';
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
