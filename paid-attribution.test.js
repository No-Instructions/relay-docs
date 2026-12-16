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

test('Google pairs with or without a reviewed market and exact social, QA and legacy entries', () => {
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

test('ChatGPT ads reject channel swaps, country suffixes, macros and legacy creative mixups', () => {
  for (const content of chatgptCreatives) {
    for (const query of [
      tags('x', 'paid-social', 'b23-chatgpt-dec26', content),
      tags('chatgpt', 'paid-social', 'b23-chatgpt-dec26', content),
      tags('chatgpt', 'paid-chat', 'b23-chatgpt-dec26-us', content),
      tags('chatgpt', 'paid-chat', 'b23-chatgpt-dec26-{{country}}', content),
      tags('chatgpt', 'paid-chat', 'chatgpt-v1', content),
      tags('chatgpt', 'paid-chat', 'b23-chatgpt-dec26', content + '-us'),
      tags('chatgpt', 'paid-chat', 'b23-chatgpt-dec26', content) + '&UTM_CONTENT=chat-01',
    ]) assert.equal(paidCampaign(query), null, query);
  }
  for (const content of ['chat-01', 'edit-note-02', 'edit-chat-02', 'use-obsidian', 'think-1',
    'connect-02', 'context-01-us', 'save-chat-02', 'teams', 'Teams-01', '{{ad.id}}', '{creative}', '']) {
    assert.equal(paidCampaign(tags('chatgpt', 'paid-chat', 'b23-chatgpt-dec26', content)), null, content);
  }
});

test('Google campaigns reject mismatched creatives and malformed market suffixes', () => {
  for (const [campaign, content] of googlePairs) {
    const name = 'b23-google-' + campaign;
    for (const [otherCampaign, otherContent] of googlePairs) {
      if (campaign === otherCampaign) continue;
      for (const suffix of ['', '-us']) {
        const query = tags('google', 'cpc', name + suffix, otherContent);
        assert.equal(paidCampaign(query), null, query);
      }
    }
    for (const suffix of ['-uk', '-zz', '-CA', '-us-us', '-de-x', '-']) {
      const query = tags('google', 'cpc', name + suffix, content);
      assert.equal(paidCampaign(query), null, query);
    }
  }
});

test('missing, duplicate, cross-campaign and unregistered tags fail as one unit', () => {
  for (const key of keys) {
    const query = new URLSearchParams(google);
    for (const duplicate of [key, key.toUpperCase(), key.replace('_', '%5f')]) {
      assert.equal(paidCampaign(google + '&' + duplicate + '=' + query.get(key)), null);
    }
    query.delete(key);
    assert.equal(paidCampaign(query), null);
    for (const value of ['', 'private@example.org', 'abc123', '12345678-1234-5678-90ab-123456789abc', 'folder-both-01\n']) {
      query.set(key, value);
      assert.equal(paidCampaign(query), null);
    }
  }
  for (const query of [
    '', extras, reddit.replace('reddit', 'x'), google.replace('cpc', 'paid-social'),
    tags('google', 'cpc', 'b23-qa-landing-dec26-us', 'qa-landing-01'),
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

test('Obsidian MCP accepts only the exact X and Reddit pairs without country suffixes', () => {
  const hrefs = ['https://relay.md/go/obsidian-mcp', origin + '/mcp/connect-claude/', 'https://console.relay.md/start'];
  for (const [source, campaign, content] of obsidianMcpSocial) {
    const query = tags(source, 'paid-social', campaign, content);
    const { links, requests } = visit(query + '&' + extras, { hrefs, referrer: hrefs[0] });
    assert.deepEqual(links, hrefs.map(href => href + '?' + query));
    assert.equal(JSON.parse(requests[0].options.body).u, origin + '/mcp/?' + query);
    for (const invalid of [
      tags(source === 'x' ? 'reddit' : 'x', 'paid-social', campaign, content),
      tags(source, 'cpc', campaign, content),
      tags(source, 'paid-social', campaign + '-us', content),
      tags(source, 'paid-social', campaign, 'folder-both-01'),
      tags(source, 'paid-social', campaign, 'obsidian-folder-02'),
      tags(source, 'paid-social', campaign, 'obsidian-network-02'),
      tags(source, 'paid-social', source === 'x' ? 'b23-x-mcp-dec26' : 'b23-collab-reddit-dec26', content),
      query + '&UTM_CONTENT=' + content,
    ]) assert.equal(paidCampaign(invalid), null, invalid);
  }
});

test('X MCP accepts only the four registered creatives on their exact channel and campaign', () => {
  const hrefs = ['https://docs.relay.md/mcp/connect-claude/', 'https://relay.md/pricing', 'https://console.relay.md/start'];
  for (const content of xMcpCreatives) {
    const query = tags('x', 'paid-social', 'b23-x-mcp-dec26', content);
    const { links, requests } = visit(query + '&' + extras, { hrefs });
    assert.deepEqual(links, hrefs.map(href => href + '?' + query));
    assert.equal(JSON.parse(requests[0].options.body).u, origin + '/mcp/?' + query);
    for (const invalid of [
      tags('reddit', 'paid-social', 'b23-x-mcp-dec26', content),
      tags('x', 'cpc', 'b23-x-mcp-dec26', content),
      tags('x', 'paid-social', 'b23-x-mcp-dec26-us', content),
      tags('x', 'paid-social', 'b23-x-collab-dec26', content),
      query + '&utm_content=' + content,
    ]) assert.equal(paidCampaign(invalid), null, invalid);
  }
  for (const content of ['d31', 'd31-04', 'd31-5', 'D21', 'r65', 'c1-collab-dec26']) {
    assert.equal(paidCampaign(tags('x', 'paid-social', 'b23-x-mcp-dec26', content)), null, content);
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

test('Plausible receives only a build-time URL, optional registered tags and reduced referral domain', () => {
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
