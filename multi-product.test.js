const test = require('node:test');
const assert = require('node:assert/strict');
const { getProducts, versionForUrl, versionPageUrl, productForUrl, getNavigation } = require('./products');
const { stripHtml } = require('./generate-llms-full');
const { execFileSync } = require('node:child_process');
test('normal builds omit draft and hidden products; preview flags are independent', () => {
 const catalog=require('./docs-products.json');
 const publicProducts=getProducts(catalog,{previewSoon:false,previewDrafts:false});
 assert.deepEqual(publicProducts.map(p=>p.slug),['relay','relay-comments','relay-mcp']);
 assert.equal(productForUrl('/console/connected-apps/').slug,'relay-mcp');
 const fixture=catalog.map(p=>['relay-comments','relay-mcp'].includes(p.slug)?{...p,draft:true}:p);
 assert.deepEqual(getProducts(fixture,{previewSoon:false,previewDrafts:false}).map(p=>p.slug),['relay']);
 assert.deepEqual(getProducts(fixture,{previewSoon:true,previewDrafts:false}).map(p=>p.slug),['relay','relay-cli']);
 assert.deepEqual(getProducts(fixture,{previewSoon:false,previewDrafts:true}).map(p=>p.slug),['relay','relay-comments','relay-mcp']);
});
test('Obsidian navigation preserves the live structure byte for byte as data',()=>{
 assert.deepEqual(getNavigation().groups.filter(g=>g.productId==='relay'&&!g.version).map(({productId,...g})=>g),require('./docs-nav.json').groups);
 assert.equal(productForUrl('/'),null); assert.equal(productForUrl(false),null);
 assert.equal(productForUrl('/guides/collaborate-with-an-agent/').slug,'relay');
});
test('preview ownership uses whole path prefixes',()=>{
 const output=execFileSync(process.execPath,['-e',"console.log(require('./products').productForUrl('/comments/cli-commands/').slug);console.log(require('./products').productForUrl('/comments-extra/').slug)"],{env:{...process.env,DOCS_PREVIEW_DRAFTS:'1'}}).toString().trim();
 assert.equal(output,'relay-comments\nrelay');
});
test('version selection recognizes deep archived paths, falling back to the current version',()=>{
 const product={versions:[{label:'current',url:'/introduction/'},{label:'archived',url:'/v1/',urlPrefix:'/v1/'}]};
 assert.equal(versionForUrl(product,'/guides/example/').label,'current');
 assert.equal(versionForUrl(product,'/v1/guides/example/').label,'archived');
});
test('LLM excerpts exclude JSON-LD, navigation, dialogs and TOCs but retain article and code',()=>{
 const text=stripHtml('<nav>Product menu</nav><dialog>Company menu</dialog><main><nav>Breadcrumb</nav><script type="application/ld+json">{"@type":"BreadcrumbList"}</script><h1>Title</h1><details class="toc-disclosure">On this page</details><p>Actual article.</p><pre>&lt;script&gt;example&lt;/script&gt;</pre></main>');
 assert.equal(text,'Title Actual article. <script>example</script>');
});

test('real version template renders static text once and a real destination dropdown for multiple versions',()=>{
 const nunjucks=require('nunjucks');
 const environment=new nunjucks.Environment(new nunjucks.FileSystemLoader('src/_includes'));
 environment.addFilter('versionForUrl',versionForUrl);
 environment.addFilter('versionPageUrl',versionPageUrl);
 const product={name:'Fixture product',version:'current',versions:[{label:'current',url:'/introduction/'},{label:'archived',url:'/v1/',urlPrefix:'/v1/'}]};
 const html=environment.render('product-version.njk',{product,page:{url:'/v1/deep/'}});
 const $=require('cheerio').load(html);
 assert.equal($('select').attr('aria-label'),'Fixture product version');
 assert.equal($('option[selected]').attr('value'),'/v1/');
 assert.equal($('option').length,2);
 product.versions.pop();
 const single=environment.render('product-version.njk',{product,page:{url:'/introduction/'}});
 assert(!single.includes('<select'));assert(single.includes('current'));
});

test('product-specific OG slugs avoid troubleshooting collisions without renaming live assets',()=>{
 const result=execFileSync(process.execPath,['-e',"const {productOgSlug}=require('./products');console.log(productOgSlug('troubleshooting','/troubleshooting/'));console.log(productOgSlug('cli-commands','/comments/cli-commands/'));"],{env:{...process.env,DOCS_PREVIEW_DRAFTS:'1'}}).toString().trim();
 assert.equal(result,'troubleshooting\nrelay-comments-cli-commands');
});

test('Obsidian 0.8.12 archive resolves to its own version, nav and OG slugs without swallowing Comments',()=>{
 const {products,productForUrl,versionForUrl,versionPageUrl,productOgSlug,getNavigation}=require('./products');
 const relay=products.find(p=>p.slug==='relay');
 assert.equal(productForUrl('/0.8.12/guides/share-a-folder/').slug,'relay');
 assert.equal(productForUrl('/comments/0.5.2/suggest-edits/').slug,'relay-comments');
 assert.equal(versionForUrl(relay,'/guides/share-a-folder/').label,'0.8.13');
 assert.equal(versionForUrl(relay,'/0.8.12/guides/share-a-folder/').label,'0.8.12');
 const [current,archive]=relay.versions;
 assert.equal(versionPageUrl(relay,archive,'/guides/share-a-folder/'),'/0.8.12/guides/share-a-folder/');
 assert.equal(versionPageUrl(relay,current,'/0.8.12/guides/share-a-folder/'),'/guides/share-a-folder/');
 assert.equal(versionPageUrl(relay,archive,'/guides/resolve-a-name-conflict/'),'/0.8.12/introduction/');
 assert.equal(productOgSlug('share-a-folder','/guides/share-a-folder/'),'share-a-folder');
 assert.equal(productOgSlug('share-a-folder','/0.8.12/guides/share-a-folder/'),'relay-0.8.12-share-a-folder');
 const archived=getNavigation().groups.filter(g=>g.productId==='relay'&&g.version==='0.8.12');
 assert(archived.length>0&&archived.every(g=>g.path.startsWith('0.8.12/')));
});
test('archived pages name their current equivalent as canonical, or themselves when none exists',()=>{
 const { canonicalPageUrl } = require('./products');
 assert.equal(canonicalPageUrl('/0.8.12/guides/private-shared-folders/'),'/guides/private-shared-folders/');
 assert.equal(canonicalPageUrl('/guides/private-shared-folders/'),'/guides/private-shared-folders/');
 assert.equal(canonicalPageUrl('/comments/0.5.2/suggest-edits/'),'/comments/suggest-edits/');
 assert.equal(canonicalPageUrl('/comments/suggest-edits/'),'/comments/suggest-edits/');
 assert.equal(canonicalPageUrl('/0.8.12/not-a-current-page/'),'/0.8.12/not-a-current-page/');
});
