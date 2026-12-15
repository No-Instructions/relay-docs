// As on marketing, reduce web referrals to a domain. No subdomains, ports,
// credentials, paths or queries. Ignore local addresses and invalid hosts.
function referralDomain(referrer) {
  if (!referrer) return null;
  try {
    const { protocol, hostname } = new URL(referrer);
    if (!['https:', 'http:'].includes(protocol)) return null;
    const labels = hostname.split('.');
    const suffix = labels.slice(-2).join('.');
    const compound = ['co.uk', 'org.uk', 'ac.uk', 'gov.uk', 'com.au', 'net.au', 'org.au',
      'co.jp', 'ne.jp', 'or.jp', 'co.nz', 'com.br', 'com.mx', 'co.in'];
    const count = compound.includes(suffix) ? 3 : 2;
    if (labels.length < count || !/^(?:[a-z]{2,24}|xn--[a-z0-9-]{2,59})$/.test(labels.at(-1))) return null;
    if (!labels.every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label))) return null;
    if (hostname === 'docs.relay.md') return null;
    return 'https://' + labels.slice(-count).join('.');
  } catch {
    return null;
  }
}

// The stock tracker reads both URLs verbatim. Keep its automatic engagement
// only on exact public page URLs with no referrer or a public origin alone.
function sendDocsPageview(page, campaign) {
  if (location.origin !== 'https://docs.relay.md' || navigator.webdriver ||
      window.Cypress || window._phantom || window.__nightmare) return;

  function pageview() {
    try {
      if (window.localStorage.getItem('plausible_ignore') === 'true') return;
      const publicUrl = 'https://docs.relay.md' + page;
      const referral = referralDomain(document.referrer);
      const cleanReferrer = !document.referrer || document.referrer === 'https://docs.relay.md/' ||
        (referral && (document.referrer === referral + '/' ||
          document.referrer === referral.replace('https://', 'https://www.') + '/'));
      if (!campaign && location.href === publicUrl && cleanReferrer) {
        const tracker = document.createElement('script');
        tracker.src = 'https://plausible.io/js/script.js';
        tracker.dataset.domain = 'docs.relay.md';
        document.head.append(tracker);
        return;
      }

      const url = publicUrl + (campaign ? '?' + campaign : '');
      fetch('https://plausible.io/api/event', {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        keepalive: true,
        body: JSON.stringify({ n: 'pageview', d: 'docs.relay.md', u: url, r: referral }),
      }).catch(() => {});
    } catch { /* Blocked storage or analytics must not affect navigation. */ }
  }
  if (document.prerendering) {
    document.addEventListener('prerenderingchange', pageview, { once: true });
  } else {
    pageview();
  }
}
