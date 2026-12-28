// Real browser rendering and input against an isolated GitHub-like fixture.
// Runs actual production scripts and styles with chrome.storage mocked.
// Unlike browser-test.cjs, this is not an unpacked-extension installation test.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const root=path.resolve(__dirname,'..');
const out=process.env.GRT_SCREENSHOTS||path.join(root,'test-output');
const fixture=(name='rohit-wadhwa/git-repo-tools',visibility='true')=>`<!doctype html><html><head><meta charset="utf-8"><meta name="octolytics-dimension-repository_nwo" content="${name}"><meta name="octolytics-dimension-repository_public" content="${visibility}"><meta name="viewport" content="width=device-width, initial-scale=1"><style>
*{box-sizing:border-box}html{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;font-size:14px;background:#fff;color:#24292f}body{margin:0}header{height:60px;background:#f6f8fa;border-bottom:1px solid #d0d7de;display:flex;align-items:center;padding:0 28px;gap:12px}header strong{font-size:18px}main{max-width:1200px;margin:auto;padding:24px}h1{font-size:24px}.repo-header-actions{display:flex;flex-wrap:wrap;gap:10px;margin:16px 0;padding:0;list-style:none}.base{font-size:13px;padding:6px 10px;background:#f6f8fa;border:1px solid #d0d7de;border-radius:6px}.content{border:1px solid #d0d7de;border-radius:6px;padding:24px}.muted{color:#59636e}.nav{border-bottom:1px solid #d0d7de;padding:12px 0;display:flex;gap:20px}.current{border-bottom:2px solid #fd8c73;font-weight:bold}
@media(prefers-color-scheme:dark){html{background:#0d1117;color:#e6edf3;--fgColor-default:#e6edf3;--fgColor-muted:#8c959f;--bgColor-default:#0d1117;--overlay-bgColor:#161b22;--bgColor-muted:#161b22;--borderColor-default:#30363d;--fgColor-accent:#58a6ff;--bgColor-accent-muted:#172e4c;--fgColor-success:#3fb950;--fgColor-attention:#d29922}header,.base{background:#161b22}header,.base,.content,.nav{border-color:#30363d}.muted{color:#8c959f}}
</style></head><body><header><strong>GitHub</strong><span class="muted">${name}</span></header><main><h1>${name}</h1><div class="nav"><span class="current">Code</span><span>Issues</span><span>Pull requests</span><span>Actions</span></div><ul class="repo-header-actions"><li class="base">Star ☆</li><li class="base">Fork</li></ul><div class="content"><h2>GitRepoTools</h2><p class="muted">Representative repository fixture for UI verification — no network launches.</p><h3>README.md</h3><p>Privacy-aware GitHub repository shortcuts.</p></div></main></body></html>`;
async function init(page,visibility='true'){
 await page.route('https://github.com/**',r=>r.fulfill({contentType:'text/html',body:fixture('rohit-wadhwa/git-repo-tools',visibility)}));
 await page.goto('https://github.com/rohit-wadhwa/git-repo-tools');
 await page.evaluate(()=>{
  const saved={};const callbacks=[];
  window.chrome={storage:{sync:{get:(defaults,cb)=>cb({...defaults,...saved}),set:(v,cb)=>{const changes=Object.fromEntries(Object.entries(v).map(([k,newValue])=>[k,{oldValue:saved[k],newValue}]));Object.assign(saved,v);cb?.();callbacks.forEach(f=>f(changes,'sync'));}},onChanged:{addListener:f=>callbacks.push(f)}},runtime:{}};
  Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{window.__copied=t}}});
 });
 await page.addStyleTag({path:path.join(root,'content.css')});
 for(const f of ['repo-tools.js','tool-catalog.js','content.js'])await page.addScriptTag({path:path.join(root,f)});
 await page.locator('[data-gitrepotools-container]').waitFor();
}
async function bounds(page) {
 const panel=page.getByRole('dialog',{name:'GitRepoTools tool launcher'});
 const box=await panel.boundingBox();const size=page.viewportSize();
 assert(box && box.x>=0 && box.y>=0 && box.x+box.width<=size.width+1 && box.y+box.height<=size.height+1,JSON.stringify({box,size}));
}
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({executablePath:process.env.GRT_CHROMIUM||undefined,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 console.log('Chromium',await browser.version());
 const p=await browser.newPage({viewport:{width:1240,height:820},colorScheme:'light'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await init(p);
 const trigger=p.getByRole('button',{name:'All tools (60) ▾'});
 await trigger.click();await bounds(p);
 await p.screenshot({path:path.join(out,'launcher-light.png')});
 const q=p.getByRole('searchbox',{name:'Search repository tools'});
 await q.fill('google wiki');
 assert.equal(await p.locator('.gitrepotools-catalog-option').count(),1);
 await p.getByRole('button',{name:'Add favorite: Google Code Wiki'}).click();
 await q.fill('');
 await p.getByRole('button',{name:'☆ Favorites'}).click();
 assert.equal(await p.locator('.gitrepotools-catalog-option').count(),1);
 await q.focus();await q.press('ArrowDown');
 assert.equal(await p.locator(':focus').getAttribute('aria-label'),'Google Code Wiki');
 await p.keyboard.press('Escape');
 assert.equal(await trigger.getAttribute('aria-expanded'),'false');
 await trigger.click();await p.getByRole('button',{name:'☆ Favorites'}).click();
 assert.equal(await p.locator('.gitrepotools-catalog-option').count(),1);
 await p.getByRole('button',{name:'★ Favorites'}).click();
 await p.getByRole('combobox',{name:'Filter by category'}).selectOption('Deploy setup (review costs)');
 assert.equal(await p.locator('.gitrepotools-catalog-option').count(),4);
 await p.screenshot({path:path.join(out,'launcher-deploy.png')});
 // Cancel the deployment confirmation; no external navigation occurs.
 let confirmSeen=false;
 p.once('dialog',async dialog=>{confirmSeen=dialog.message().includes('Review repository trust');await dialog.dismiss()});
 await p.getByRole('link',{name:'Vercel setup',exact:true}).click();assert(confirmSeen);

 await p.keyboard.press('Escape');
 await p.getByRole('button',{name:'AI context ▾'}).click();
 await p.getByRole('button',{name:'Copy GitMCP endpoint (public repo)'}).click();
 assert.equal(await p.evaluate(()=>window.__copied),'https://gitmcp.io/rohit-wadhwa/git-repo-tools');
 await p.evaluate(()=>{history.pushState({},'','/rohit-wadhwa/private');document.querySelector('[name=octolytics-dimension-repository_nwo]').content='rohit-wadhwa/private';document.querySelector('[name=octolytics-dimension-repository_public]').content='false';});
 await p.getByRole('button',{name:'All tools (32) ▾'}).click();
 assert.equal(await p.locator('.gitrepotools-catalog-option').count(),32);
 assert.equal(await p.locator('.gitrepotools-catalog-option[aria-label="Google Code Wiki"]').count(),0);
 assert.equal(await p.locator('.gitrepotools-catalog-option[aria-label="Vercel setup"]').count(),0);
 assert.deepEqual(errors,[]);
 const mobile=await browser.newPage({viewport:{width:390,height:844},colorScheme:'dark'});
 await init(mobile);await mobile.getByRole('button',{name:'All tools (60) ▾'}).click();await bounds(mobile);
 await mobile.getByRole('searchbox',{name:'Search repository tools'}).fill('AI context');
 assert(await mobile.locator('.gitrepotools-catalog-option').count()>0);
 await mobile.screenshot({path:path.join(out,'launcher-mobile-dark.png')});
 const popup=await browser.newPage({viewport:{width:340,height:790},colorScheme:'light'});
 await popup.setContent(fs.readFileSync(path.join(root,'popup.html'),'utf8').replace(/<script[^>]*>[\s\S]*?<\/script>/g,''));
 await popup.evaluate(()=>{window.chrome={storage:{sync:{get:(d,cb)=>cb(d),set:(v,cb)=>{window.__popupSaved=v;cb()}}},runtime:{}};window.confirm=()=>true});
 await popup.addScriptTag({path:path.join(root,'repo-tools.js')});await popup.addScriptTag({path:path.join(root,'popup.js')});
 await popup.getByLabel('Searchable All tools catalog').uncheck();
 assert.equal(await popup.evaluate(()=>window.__popupSaved.categories.showCatalog),false);
 await popup.getByRole('button',{name:'Reset to Defaults'}).click();
 assert.equal(await popup.evaluate(()=>window.__popupSaved.categories.showCatalog),true);
 assert.deepEqual(await popup.evaluate(()=>window.__popupSaved.toolFavorites),[]);
 await popup.screenshot({path:path.join(out,'settings-light.png'),fullPage:true});
 await browser.close();console.log('PASS Chromium UI: desktop/mobile bounds, search, favorites, keyboard, category filter, copy, public/private gating.');
})().catch(e=>{console.error(e);process.exit(1)});
