'use strict';

const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { test } = require('node:test');
const { Script } = require('node:vm');
const nunjucks = require('nunjucks');
const { load } = require('cheerio');
const { paidCampaign } = require('./src/_includes/paid-campaign');

const origin = 'https://docs.relay.md';
const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];
function tags(...values) {
  return new URLSearchParams(keys.map((key, index) => [key, values[index]])).toString();
}
const google = tags('google', 'cpc', 'b23-google-obsidian-mcp-ca', 'folder-both-01');
const reddit = tags('reddit', 'paid-social', 'b23-collab-reddit-dec26', 'c1-collab-dec26');
// Fixed regression samples from the last registry. New B23 labels need no additions here.
const xMcpCreatives = ['d21', 'd26', 'r64', 'd31-4'];
const chatgptLandings = {
  'https://relay.md/go/obsidian-mcp': [
    'edit-note-01', 'edit-chat-01', 'handoff-01', 'save-chat-01',
    'read-note-01', 'use-obsidian-01', 'connect-01', 'context-01',
  ],
  'https://relay.md/go/teams': ['teams-01', 'share-folder-01', 'think-01'],
};
const chatgptCreatives = Object.values(chatgptLandings).flat();
const obsidianMcpSocial = [
  ['x', 'b23-x-obsidian-mcp', 'obsidian-folder-01'],
  ['x', 'b23-x-obsidian-mcp', 'obsidian-network-01'],
  ['reddit', 'b23-obsidian-mcp-reddit', 'obsidian-folder-01'],
  ['reddit', 'b23-obsidian-mcp-reddit', 'obsidian-network-01'],
];
const extras = 'gclid=id&gbraid=id&wbraid=id&twclid=id&rdt_cid=id&li_fat_id=id&utm_term=term&email=name%40example.org&src=other&c=other&extra=value';

const googlePairs = [
  ['obsidian-mcp', 'folder-both-01'], ['obsidian-mcp', 'folder-claude-01'],
  ['brand-dec26', 'brand-history-01'], ['collab-dec26', 'collab-history-01'],
  ['starter-dec26', 'obsidian-team-01'],
  ['share-dec26', 'share-folder-01'], ['sync-dec26', 'host-sync-01'], ['ai-dec26', 'claude-notes-01'],
  ['generic-dec26', 'generic-obsidian-01'],
];

test('all 207 previously registered combinations still work, including Google country suffixes', () => {
  const accepted = [
    reddit,
    tags('x', 'paid-social', 'b23-x-collab-dec26', 'c1-collab-dec26'),
    ...xMcpCreatives.map(content => tags('x', 'paid-social', 'b23-x-mcp-dec26', content)),
    ...obsidianMcpSocial.map(([source, campaign, content]) => tags(source, 'paid-social', campaign, content)),
    tags('x', 'paid-social', 'b23-x-starter-dec26', 'c1-starter-dec26'),
    tags('linkedin', 'paid-social', 'b23-linkedin-starter-dec26', 'team-01'),
    tags('google', 'cpc', 'b23-qa-landing-dec26', 'qa-landing-01'),
    ...chatgptCreatives.map(content => tags('chatgpt', 'paid-chat', 'b23-chatgpt-dec26', content)),
    tags('chatgpt', 'paid-chat', 'chatgpt-v1', 'chat-01'),
    ...['paid-social', 'paid_social'].map(medium => tags('linkedin', medium, 'obsidian_for_work', 'Ad_1_22Oct2026')),
    ...['claude', 'chatgpt', 'singularity'].map(name => tags('reddit', 'paid-social', 'move-context', 'd15-' + name)),
    ...['a1', 'a2', 'a3'].map(name => tags('x', 'paid-social', 'any-ai-v1', name)),
    ...['b1', 'b2', 'b3'].map(name => tags('x', 'paid-social', 'teams-v1', name)),
  ];
  for (const country of ['', ...'at au be ca ch de dk es fi fr gb ie it nl no nz se us'.split(' ')]) {
    for (const [campaign, content] of googlePairs) {
      accepted.push(tags('google', 'cpc', 'b23-google-' + campaign + (country && '-' + country), content));
    }
  }
  assert.equal(accepted.length, 207);
  for (const expected of accepted) {
    const input = new URLSearchParams(extras + '&' + expected);
    assert.equal(paidCampaign(input)?.toString(), expected);
    assert.equal(input.get('extra'), 'value');
  }
});

const channels = [
  ['chatgpt', 'paid-chat', 'b23-chatgpt-new-notes'],
  ['google', 'cpc', 'b23-google-notes-jp'],
  ['x', 'paid-social', 'b23-x-new-launch'],
  ['reddit', 'paid-social', 'b23-new-launch-reddit'],
  ['linkedin', 'paid-social', 'b23-linkedin-new-launch'],
];

test('new B23 campaigns and independent creatives work only for the matching source and medium', () => {
  for (const [source, medium, campaign] of channels) {
    for (const content of ['plain', 'd22', 'edit-note-02', 'abc123', 'share-folder-01', 'new-label-uk']) {
      const query = tags(source, medium, campaign, content);
      assert.equal(paidCampaign(query)?.toString(), query);
    }
    for (const [otherSource, otherMedium] of channels) {
      if (otherSource === source) continue;
      assert.equal(paidCampaign(tags(otherSource, otherMedium, campaign, 'fresh')), null);
      if (otherMedium !== medium) assert.equal(paidCampaign(tags(source, otherMedium, campaign, 'fresh')), null);
    }
  }
  for (const query of [
    tags('chatgpt', 'paid-chat', 'b23-chatgpt-dec26-us', 'edit-note-02'),
    tags('google', 'cpc', 'b23-google-obsidian-mcp-ca', 'brand-history-01'),
    tags('x', 'paid-social', 'b23-x-mcp-dec26-us', 'd31-5'),
    tags('reddit', 'paid-social', 'b23-collab-reddit-dec26', 'fresh'),
    tags('reddit', 'paid-social', 'b23-obsidian-mcp-reddit', 'obsidian-network-02'),
  ]) assert.equal(paidCampaign(query)?.toString(), query);
});

test('the 40-character limit is inclusive for each field', () => {
  const campaign = 'b23-google-new-workflows-for-our-team-gb';
  const content = 'collaborate-on-project-notes-from-mobile';
  const query = tags('google', 'cpc', campaign, content);
  assert.equal(paidCampaign(query)?.toString(), query);
  assert.equal(paidCampaign(tags('google', 'cpc', campaign + 's', content)), null);
  assert.equal(paidCampaign(tags('google', 'cpc', campaign, content + 's')), null);
});

test('unsafe labels in either field invalidate the whole tuple', () => {
  for (const label of [
    '', '-note', 'note-', 'one--two', 'Mixed', 'a_b', 'a.b', 'a/b', 'a b', 'a+b', 'é',
    'abc\n', 'abc\0', 'name@example.org', '{{ad.id}}', '{creative}', '%7Bprivate%7D',
    '123', '12-34', 'ad-123456789', 'ad-12345-67890', 'zz00001zz00002a', 'id-zz00001zz00002a-new',
    'abcdef0123456789abcdef01', '12345678-1234-5678-90ab-123456789abc', 'a9b8c7d6e5f4g3h2',
    'gclid', 'tag-wbraid', 'gbraid', 'twclid', 'rdt-cid', 'li-fat-id', 'fbclid', 'msclkid',
    'click-id', 'user-id', 'sessionid', 'device-id', 'ad-id', 'campaign-id', 'api-key', 'token',
    'placeholder', 'private-secret', 'password', 'bearer', 'jwt',
  ]) {
    assert.equal(paidCampaign(tags('x', 'paid-social', 'b23-x-' + label, 'safe')), null, label);
    assert.equal(paidCampaign(tags('x', 'paid-social', 'b23-x-notes', label)), null, label);
  }
});

test('connector enrollment and ambiguous Reddit campaigns stay out of public navigation', () => {
  for (const campaign of ['b23-reddit-example', 'b23-reddit-example-reddit', 'b23-reddit',
    'b23-collab-reddit-dec27', 'b23-x-notes-reddit', 'b23-google-reddit', 'b23-linkedin-new-reddit',
    'b23-chatgpt-edit-reddit']) {
    for (const [source, medium] of channels) {
      assert.equal(paidCampaign(tags(source, medium, campaign, 'fresh')), null, campaign);
    }
  }
  for (const content of ['connectors', 'connectors-v1-owned', 'b23-reddit-example']) {
    for (const [source, medium, campaign] of channels) {
      assert.equal(paidCampaign(tags(source, medium, campaign, content)), null, content);
    }
  }
});

test('missing, duplicate, mixed-case, unsupported and non-exact historical tuples fail as one unit', () => {
  for (const key of keys) {
    const query = new URLSearchParams(google);
    for (const duplicate of [key, key.toUpperCase(), key.replace('_', '%5f')]) {
      assert.equal(paidCampaign(google + '&' + duplicate + '=' + query.get(key)), null);
    }
    const mixedCase = new URLSearchParams(google);
    mixedCase.set(key.toUpperCase(), mixedCase.get(key));
    mixedCase.delete(key);
    assert.equal(paidCampaign(mixedCase), null);
    query.delete(key);
    assert.equal(paidCampaign(query), null);
    for (const value of ['', 'private@example.org', 'bad--slug', '12345678-1234-5678-90ab-123456789abc', 'folder-both-01\n']) {
      query.set(key, value);
      assert.equal(paidCampaign(query), null);
    }
  }
  for (const query of [
    '', extras, reddit.replace('reddit', 'x'), google.replace('cpc', 'paid-social'),
    tags('other', 'paid-social', 'b23-other-spring', 'notes'),
    tags('google', 'cpc', 'b23-qa-landing-dec26', 'qa-landing-02'),
    tags('google', 'cpc', 'b23-qa-landing-dec26-us', 'qa-landing-01'),
    tags('x', 'paid-social', 'b23-qa-landing-dec26', 'qa-landing-01'),
    tags('linkedin', 'paid_social', 'b23-linkedin-work', 'notes'),
    tags('linkedin', 'paid-social', 'obsidian_for_work', 'Ad_2_22Oct2026'),
    tags('chatgpt', 'paid-chat', 'chatgpt-v1', 'edit-note-02'),
    tags('x', 'paid-social', 'connectors-v1', 'connectors-v1-owned'),
    tags('reddit', 'paid-social', 'move-context', 'a4-1a'),
    tags('x', 'paid-social', 'teams-v1', 'a1'),
    tags('linkedin', 'paid_social', 'b23-linkedin-starter-dec26', 'team-01'),
    tags('chatgpt', 'paid-chat', 'chatgpt-v1', 'chat-02'),
  ]) assert.equal(paidCampaign(query), null, query);
});

// Render the actual Eleventy templates with a tiny public docs collection.
// No browser storage, requests or live endpoints are used by the tests.
const templates = new nunjucks.Environment(new nunjucks.FileSystemLoader('src/_includes'));
function render(file, data) {
  const template = readFileSync('src/' + file, 'utf8').replace(/^---\n[\s\S]*?\n---\n/, '');
  return templates.renderString(template, data);
}
const pages = ['/', '/mcp/', '/mcp/connect-claude/', '/mcp/connect-chatgpt/', '/guides/install-relay-for-obsidian/', '/0.8.12/introduction/'];
const navigation = new Script(render('paid-navigation.njk', { collections: { all: pages.map(url => ({ url })) } }));

function visit(search, { hrefs = [], page = '/mcp/', host = origin, optedOut = false, address,
  referrer = 'https://sub.search.example.co.uk/path?email=name@example.org#private', webdriver = false } = {}) {
  const location = new URL(address ?? host + page + '?' + search + '#private');
  const requests = [];
  const scripts = [];
  const elements = hrefs.map(href => ({
    href,
    getAttribute(name) { return this[name]; },
    setAttribute(name, value) { this[name] = value; },
  }));
  const option = { ...elements[0], value: '/0.8.12/introduction/' };
  const document = {
    currentScript: { dataset: { page } }, referrer, baseURI: location.href,
    createElement: tag => ({ tag, dataset: {} }),
    head: { append: script => scripts.push(script) },
    querySelectorAll: selector => selector.startsWith('a[') ? elements : (elements.length ? [option] : []),
  };
  const reads = [];
  const window = { localStorage: { getItem(key) {
    reads.push(key);
    if (optedOut === 'blocked') throw new Error('storage unavailable');
    return String(optedOut);
  } } };
  navigation.runInNewContext({ location, document, window, navigator: { webdriver }, URL, URLSearchParams,
    fetch: async (endpoint, options) => { requests.push({ endpoint, options }); } });
  assert.ok(reads.every(name => name === 'plausible_ignore'));
  return { links: elements.map(element => element.href), option: option.value, requests, scripts };
}

test('desktop and mobile Docs menus link to MCP in every edition and retain paid attribution', async () => {
  const { default: Eleventy } = await import('@11ty/eleventy');
  const rendered = await new Eleventy(undefined, undefined, { quietMode: true }).toJSON();
  const html = new Map(rendered.map(page => [page.url, page.content]));
  const editions = require('./products').products.flatMap(product =>
    product.versions.length ? product.versions.map(version => version.url) : [product.landingUrl]);
  const menus = [
    '.main-nav-link[href="/"] + .dropdown-menu a',
    '#mobile-nav-dialog .mobile-nav-link[href="/"] + .mobile-nav-section a',
  ];
  for (const page of ['/', ...editions]) {
    const $ = load(html.get(page));
    for (const menu of menus) {
      const links = $(menu).toArray();
      const names = links.map(link => $(link).text().trim());
      const index = names.indexOf('Relay MCP');
      assert.equal(names.filter(name => name === 'Relay MCP').length, 1, page + ' ' + menu);
      assert.deepEqual(names.slice(index - 1, index + 2), ['Relay for Obsidian', 'Relay MCP', 'Relay Comments']);
      const hrefs = [$(links[index]).attr('href')];
      assert.deepEqual(hrefs, ['/mcp/']);
      assert.deepEqual(visit(google + '&' + extras, { page, hrefs }).links, [origin + '/mcp/?' + google]);
    }
  }
});

test('ChatGPT ad handoffs keep eleven distinct headline labels and only the four approved fields', () => {
  const urls = new Map();
  for (const [landing, creatives] of Object.entries(chatgptLandings)) {
    const hrefs = [landing, origin + '/mcp/connect-chatgpt/', 'https://console.relay.md/start'];
    for (const creative of creatives) {
      const query = tags('chatgpt', 'paid-chat', 'b23-chatgpt-dec26', creative);
      const { links, requests } = visit(query + '&' + extras, { hrefs, referrer: landing });
      assert.deepEqual(links, hrefs.map(href => href + '?' + query));
      assert.equal(JSON.parse(requests[0].options.body).u, origin + '/mcp/?' + query);
      urls.set(creative, links[0]);
    }
  }
  assert.equal(urls.size, 11);
  for (const [original, variant] of [['edit-note-01', 'edit-chat-01'], ['handoff-01', 'save-chat-01']]) {
    assert.equal(urls.get(original).replace('utm_content=' + original, 'utm_content=' + variant), urls.get(variant));
  }
});

test('fresh B23 tags survive docs, marketing and signup without leaking extra inputs or onboarding flags', () => {
  const hrefs = [origin + '/mcp/connect-chatgpt/#in-your-browser', 'https://relay.md/pricing',
    'https://console.relay.md/start', 'https://console.relay.md/buy?plan=starter'];
  const external = 'https://chatgpt.com/plugins';
  for (const [source, medium, campaign] of channels) {
    const query = tags(source, medium, campaign, 'fresh-creative-02');
    const landing = visit(query + '&' + extras + '&intent=connectors&click_id=private', { hrefs: [...hrefs, external] });
    const expected = hrefs.map(href => {
      const destination = new URL(href);
      destination.search = destination.search ? destination.search + '&' + query : query;
      return destination.href;
    });
    assert.deepEqual(landing.links, [...expected, external]);
    assert.equal(JSON.parse(landing.requests[0].options.body).u, origin + '/mcp/?' + query);
    const next = new URL(landing.links[0]);
    assert.deepEqual(visit(next.search.slice(1), { page: next.pathname, hrefs }).links, expected);
  }
  for (const content of ['connectors', 'connectors-v1-owned', 'b23-reddit-example', 'gclid', '{{ad.id}}']) {
    const rejected = visit(tags('chatgpt', 'paid-chat', 'b23-chatgpt-new-notes', content), { hrefs });
    assert.deepEqual(rejected.links, hrefs);
    assert.equal(JSON.parse(rejected.requests[0].options.body).u, origin + '/mcp/');
  }
});

test('Google generic from the teams landing survives docs and returns only the approved tags', () => {
  const generic = tags('google', 'cpc', 'b23-google-generic-dec26-gb', 'generic-obsidian-01');
  const hrefs = ['https://relay.md/go/teams', 'https://relay.md/pricing', 'https://console.relay.md/start'];
  const { links, requests } = visit(generic + '&' + extras, {
    hrefs, page: '/guides/install-relay-for-obsidian/', referrer: hrefs[0] + '?' + extras,
  });
  assert.deepEqual(links, hrefs.map(href => href + '?' + generic));
  assert.equal(JSON.parse(requests[0].options.body).u, origin + '/guides/install-relay-for-obsidian/?' + generic);
});

test('first touch replaces stale paid fields on published routes, survives reload and keeps plan and anchors', () => {
  const hrefs = [
    'connect-claude/#on-your-phone', '/guides/install-relay-for-obsidian/', '/',
    'https://relay.md/mcp', '/mcp/#connect-your-assistants', '/mcp/#read-your-first-note',
    'https://relay.md/pricing?' + reddit + '&gclid=id#plans',
    'https://relay.md/go/obsidian-mcp', 'https://relay.md/go/teams', 'https://relay.md/go/teams-work',
    'https://console.relay.md/', 'https://console.relay.md/start', 'https://console.relay.md/relays',
    'https://console.relay.md/mcp/connections', 'https://console.relay.md/buy?plan=starter&quantity=2',
  ];
  const landing = visit(google + '&' + extras, { hrefs });
  for (const [index, link] of landing.links.entries()) {
    const original = new URL(hrefs[index], origin + '/mcp/');
    const expected = original.origin + original.pathname + '?' +
      (original.pathname === '/buy' ? 'plan=starter&quantity=2&' : '') + google + original.hash;
    assert.equal(link, expected);
  }
  assert.equal(landing.option, origin + '/0.8.12/introduction/?' + google);
  const next = new URL(landing.links[0]);
  assert.deepEqual(visit(next.search.slice(1), { page: next.pathname, hrefs: hrefs.slice(1) }).links, landing.links.slice(1));
  assert.deepEqual(visit('gclid=id', { hrefs }).links, hrefs);
  assert.deepEqual(visit('', { hrefs, address: origin + '/mcp/' }).links, hrefs);
});

test('skip same-page anchors, external apps, credentials, private routes, assets and auth flows', () => {
  const hrefs = [
    '#on-your-phone', 'mailto:help@example.org', 'obsidian://open?vault=private',
    'claude://claude.ai/customize/connectors?connectorUrl=https%3A%2F%2Fmcp.relay.md%2Fmcp',
    'https://mcp.relay.md/mcp', 'https://claude.ai/plugins', 'https://chatgpt.com/plugins',
    'https://example.org/', 'https://system3.md/', 'https://discord.relay.md/', '//relay.md.evil.test/',
    'https://relay.md:8080/', 'https://user@relay.md/', 'http://relay.md/', 'https://relay.md/company',
    'https://relay.md/purchase/secret', 'https://relay.md/account/oauth2-redirect-success',
    '/assets/demo/index.html', '/unlisted/', '/auth/login', '/mcp/authorize', 'https://[',
    ...['auth/', 'auth/callback', 'oauth/authorize', 'mcp/authorize', 'mcp/connections?state=abc',
      'relays?next=private', 'relays#private', 'relays/id', 'sessions', 'share/id', 'purchase/secret',
      'start?redirect_uri=https://example.org', '?code=secret'].map(path => 'https://console.relay.md/' + path),
  ];
  assert.deepEqual(visit(google + '&' + extras, { hrefs }).links, hrefs);
});

test('ordinary visits load the stock tracker once without a second pageview and respect opt-out', () => {
  const address = origin + '/mcp/';
  for (const referrer of ['', origin + '/', 'https://relay.md/', 'https://www.google.com/']) {
    const { scripts, requests } = visit('', { address, referrer });
    assert.deepEqual(scripts, [{ tag: 'script', src: 'https://plausible.io/js/script.js', dataset: { domain: 'docs.relay.md' } }]);
    assert.equal(requests.length, 0);
  }
  for (const conditions of [{ optedOut: true }, { optedOut: 'blocked' }, { webdriver: true }]) {
    const { scripts, requests } = visit('', { address, referrer: '', ...conditions });
    assert.equal(scripts.length + requests.length, 0);
  }
});

test('sensitive landings and referrers get only one reconstructed pageview', () => {
  const clean = origin + '/mcp/';
  for (const [address, referrer] of [
    [clean + '?' + google, ''], [clean + '?gclid=private', ''], [clean + '?email=test@example.org', ''],
    [clean + '#private', ''], [clean + '?', ''], [clean + '#', ''], [clean + 'index.html', ''],
    [origin + '/private/', ''], [clean, origin + '/?gclid=private'], [clean, 'https://relay.md/private'],
    [clean, 'https://private.example.org/'], [clean, 'https://user@example.org/'], [clean, 'bad'],
  ]) {
    const { scripts, requests } = visit('', { address, referrer });
    assert.equal(scripts.length, 0);
    assert.equal(requests.length, 1);
    assert.equal(JSON.parse(requests[0].options.body).u, address.endsWith(google) ? address : clean);
  }
});

test('Plausible receives only a build-time URL, optional validated tags and reduced referral domain', () => {
  const base = readFileSync('src/_includes/base.njk', 'utf8');
  assert.doesNotMatch(base, /plausible\.io\/js/);
  assert.match(base, /name="referrer" content="strict-origin"/);
  for (const search of [google + '&' + extras, extras, google + '&UTM_CONTENT=x', 'gclid=id', '']) {
    const { requests, scripts } = visit(search);
    assert.equal(scripts.length, 0);
    assert.equal(requests.length, 1);
    const [{ endpoint, options }] = requests;
    assert.equal(endpoint, 'https://plausible.io/api/event');
    assert.equal(options.referrerPolicy, 'no-referrer');
    assert.equal(options.credentials, 'omit');
    assert.deepEqual(JSON.parse(options.body), {
      n: 'pageview', d: 'docs.relay.md', r: 'https://example.co.uk',
      u: origin + '/mcp/' + (search === google + '&' + extras ? '?' + google : ''),
    });
  }
  for (const referrer of [origin + '/?q=private', 'file:///private', 'https://127.0.0.1/', 'bad']) {
    assert.equal(JSON.parse(visit('', { referrer }).requests[0].options.body).r, null);
  }
  for (const conditions of [{ optedOut: true }, { optedOut: 'blocked' }, { host: 'https://preview.test' },
    { page: '/not-a-page/' }, { webdriver: true }]) {
    const { links, requests } = visit(google, { ...conditions, hrefs: ['https://console.relay.md/start'] });
    assert.equal(requests.length, 0);
    assert.deepEqual(links, ['https://console.relay.md/start?' + google]);
  }
});

test('fixed redirects filter queries, preserve plugin release versions and remap old anchors', () => {
  const link = require('./src/_data/pluginLinks.json')[0];
  for (const [file, fragment, expected] of [
    ['plugin-links.njk', 'help', link.to + '?' + google + '&version=0.8.13#help'],
    ['guides/delete-a-shared-folder.html', 'preserve-changes-you-need', '/guides/delete-folders-and-notes/?' + google + '#before-you-start-backups'],
    ['troubleshooting/stack-icon-gray.html', 'common-causes', '/guides/resolve-local-conflicts/?' + google + '#find-the-affected-notes'],
    ['_includes/home-redirect.njk', 'welcome', '/introduction/?' + google + '#welcome'],
  ]) {
    const $ = load(render(file, { link, products: [{}], homeDestination: '/introduction/' }));
    const script = new Script($('script').text());
    const location = new URL(origin + '/?' + google + '&version=0.8.13&' + extras + '#' + fragment);
    let redirect;
    location.replace = href => { redirect = href; };
    script.runInNewContext({ location, URL, URLSearchParams });
    assert.equal(redirect, origin + expected);
  }
});
