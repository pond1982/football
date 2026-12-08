// Google Analytics (GA4). It loads only when index.html carries a measurement ID in
// <meta name="ga-id" content="G-XXXXXXXXXX"> and the page is on the real site (https), so local
// previews are not counted. Advertising signals are switched off; only visits and a few actions are counted.
const id = (document.querySelector('meta[name="ga-id"]')?.content || '').trim();
export const analyticsOn = /^G-[A-Z0-9]{4,}$/.test(id) && location.protocol === 'https:';

function gtag() { window.dataLayer.push(arguments); }
if (analyticsOn) {
  window.dataLayer = window.dataLayer || [];
  gtag('js', new Date());
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
  gtag('config', id, { send_page_view: false });
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.append(s);
}

export function track(name, params = {}) { if (analyticsOn) gtag('event', name, params); }

// The site moves between leagues without loading a new page, so each view is reported by hand, once.
let last = '';
export function pageView(title) {
  const where = location.pathname + location.hash;
  if (!analyticsOn || where === last) return;
  last = where;
  gtag('event', 'page_view', { page_title: title, page_location: location.href });
}
