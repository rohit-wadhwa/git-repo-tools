const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {JSDOM} = require('jsdom');
const root=path.resolve(__dirname,'..');
const source = file => fs.readFileSync(path.join(root,file),'utf8');
const fixture=(repo='owner/repo',visibility='true')=>`<!doctype html><html><head><meta name="octolytics-dimension-repository_nwo" content="${repo}"><meta name="octolytics-dimension-repository_public" content="${visibility}"></head><body><main><ul class="repo-header-actions"></ul></main></body></html>`;
const tick = () => new Promise(r=>setTimeout(r,50));
function setup(html,url) {
  const dom = new JSDOM(html,{url,runScripts:'outside-only',pretendToBeVisual:true});
  const {window:w}=dom;
  let current={}, listener, copied='';
  w.chrome={storage:{sync:{get:(defaults,cb)=>cb({...defaults,...current}),set:(value,cb)=>{current={...current,...value};cb();listener?.(Object.fromEntries(Object.entries(value).map(([k,v])=>[k,{newValue:v}])),'sync')}},onChanged:{addListener:cb=>listener=cb}},runtime:{}};
  Object.defineProperty(w.navigator,'clipboard',{value:{writeText:async t=>{copied=t}}});
  w.eval(source('repo-tools.js'));
  w.eval(source('tool-catalog.js'));
  w.eval(source('content.js'));
  return {dom,w,setSettings:s=>{current=s;listener({categories:{newValue:s.categories}},'sync')},get copied(){return copied}};
}
test('toolbar, destination, local copy, settings, SPA navigation and privacy', async()=>{
  const x=setup(fixture(),'https://github.com/owner/repo');
  const {w}=x;const d=w.document;
  try {
    await tick();
    const get=()=>d.querySelectorAll('[data-gitrepotools-container]');
    assert.equal(get().length,1);
    const btn=label=>[...d.querySelectorAll('button')].find(b=>b.textContent===label);
    btn('AI context ▾').click();
    assert.equal(d.querySelector('a[href^="https://repomix.com"]').rel,'noopener noreferrer');
    assert.equal(btn('AI context ▾').getAttribute('aria-expanded'),'true');
    [...d.querySelectorAll('button')].find(b=>b.textContent.includes('Copy GitMCP')).click();
    await tick();assert.equal(x.copied,'https://gitmcp.io/owner/repo');
    btn('Repo ▾').click();
    w.document.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
    assert.equal(btn('Repo ▾').getAttribute('aria-expanded'),'false');
    x.setSettings({categories:{showDeepWiki:false}});await tick();
    assert(!d.querySelector('.gitrepotools-toolbar > a[href^="https://deepwiki.com"]'));
    w.history.pushState({},'','/owner/private');
    d.querySelector('[name=octolytics-dimension-repository_nwo]').content='owner/private';
    d.querySelector('[name=octolytics-dimension-repository_public]').content='false';
    await tick();
    assert.equal(get().length,1);
    assert.match(get()[0].textContent,/External tools off/);
    assert(!get()[0].querySelector('a[href^="https://repomix.com"]'));
    assert(!get()[0].textContent.includes('Copy GitMCP'));
    assert(get()[0].querySelector('a[href="https://github.dev/owner/private"]'));
    w.history.pushState({},'','/owner/next');
    d.querySelector('[name=octolytics-dimension-repository_nwo]').content='owner/next';
    d.querySelector('[name=octolytics-dimension-repository_public]').remove();await tick();
    assert.equal(get().length,1);
    assert(!get()[0].querySelector('a[href^="https://gitingest.com"]'));
    // Replaced header should restore a single instance.
    d.querySelector('ul').replaceWith(d.createElement('ul'));d.querySelector('ul').className='repo-header-actions';await tick();assert.equal(get().length,1);
    w.history.pushState({},'','/settings/profile');
    d.querySelector('[name=octolytics-dimension-repository_nwo]').content='';await tick();assert.equal(get().length,0);
  } finally {x.dom.window.close()}
});
if(process.env.GRT_LIVE_HTML) test('actual captured GitHub public HTML has a working mount',async()=>{
 const x=setup(fs.readFileSync(process.env.GRT_LIVE_HTML,'utf8'),'https://github.com/rohit-wadhwa/git-repo-tools');
 try{await tick();assert.equal(x.w.document.querySelectorAll('[data-gitrepotools-container]').length,1);assert(x.w.document.querySelector('.repo-header-actions [data-gitrepotools-container], #repo-content-pjax-container > [data-gitrepotools-container]'));}finally{x.dom.window.close();}
});
test('popup settings save, reset, and all shared defaults have controls',()=>{
 const dom=new JSDOM(source('popup.html'),{url:'https://github.com/',runScripts:'outside-only'});
 const w=dom.window;let saved;
 try{
  w.chrome={storage:{sync:{get:(d,cb)=>cb(d),set:(v,cb)=>{saved=v;cb()}}},runtime:{}};
  w.confirm=()=>true;
  w.eval(source('repo-tools.js'));w.eval(source('popup.js'));
  const defaults=w.GitRepoTools.defaults;
  for(const g of Object.values(defaults))for(const k of Object.keys(g))assert(w.document.getElementById(k),k);
  const c=w.document.getElementById('showCodespaces');assert(c.checked);c.checked=false;c.dispatchEvent(new w.Event('change'));
  assert.equal(saved.ideOptions.showCodespaces,false);
  w.document.getElementById('resetButton').click();assert.equal(saved.ideOptions.showCodespaces,true);
  assert.equal(c.checked,true);
 }finally{w.close()}
});

test('All tools works with search, counts, and fail-closed visibility',async()=>{
 const x=setup(fixture(),'https://github.com/owner/repo');const {w}=x,d=w.document;
 try {
 await tick();
 const b=[...d.querySelectorAll('button')].find(b=>b.textContent.startsWith('All tools'));
 assert.match(b.textContent,/60/);b.click();
 const q=d.querySelector('.gitrepotools-search');
 q.value='wiki';q.dispatchEvent(new w.Event('input'));
 assert(d.querySelector('.gitrepotools-catalog-results').textContent.includes('Google Code Wiki'));
 assert(!d.querySelector('.gitrepotools-catalog-results').textContent.includes('Netlify setup'));
 q.value='zzzzz';q.dispatchEvent(new w.Event('input'));assert.match(d.querySelector('.gitrepotools-catalog-results').textContent,/No matching tools/);
 w.history.pushState({},'','/owner/private');d.querySelector('[name=octolytics-dimension-repository_nwo]').content='owner/private';d.querySelector('[name=octolytics-dimension-repository_public]').content='false';await tick();
 const b2=[...d.querySelectorAll('button')].find(b=>b.textContent.startsWith('All tools'));assert.match(b2.textContent,/32/);b2.click();
 assert(!d.querySelector('.gitrepotools-catalog-results').textContent.includes('GitPodcast'));
 assert(!d.querySelector('.gitrepotools-catalog-results').textContent.includes('Vercel setup'));
 } finally {x.dom.window.close()}
});

test('favorites, category filter, keyboard focus, and private gating',async()=>{
 const x=setup(fixture(),'https://github.com/owner/repo');const {w}=x,d=w.document;
 try{
 await tick();[...d.querySelectorAll('button')].find(b=>b.textContent.startsWith('All tools')).click();
 const q=d.querySelector('.gitrepotools-search'),cat=d.querySelector('.gitrepotools-category-filter');
 q.value='Google Code Wiki';q.dispatchEvent(new w.Event('input'));
 d.querySelector('[aria-label="Add favorite: Google Code Wiki"]').click();
 assert(d.querySelector('[aria-label="Remove favorite: Google Code Wiki"]'));
 q.value='';q.dispatchEvent(new w.Event('input'));
 d.querySelector('.gitrepotools-filter-fav').click();
 assert.equal(d.querySelectorAll('.gitrepotools-catalog-option').length,1);
 q.focus();q.dispatchEvent(new w.KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}));
 assert.equal(d.activeElement.getAttribute('aria-label'),'Google Code Wiki');
 d.querySelector('.gitrepotools-filter-fav').click();
 cat.value='Deploy setup (review costs)';cat.dispatchEvent(new w.Event('change'));
 assert.equal(d.querySelectorAll('.gitrepotools-catalog-option').length,4);
 }finally{x.dom.window.close()}
});
