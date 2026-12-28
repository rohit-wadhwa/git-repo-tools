const {test} = require('node:test');
const assert = require('node:assert/strict');
const tools = require('../repo-tools.js');
const pub = tools.repository('https://github.com/owner/repo/blob/main/README.md', 'owner/repo', 'true');
test('metadata validates exact repo and visibility', () => {
  assert.equal(pub.nwo, 'owner/repo');
  assert.equal(pub.visibility, 'public');
  assert.equal(tools.repository('https://github.com/settings/profile', 'owner/repo', 'true'), null);
  assert.equal(tools.repository('https://github.com/other/repo','owner/repo','true'), null);
  assert.equal(tools.repository('https://github.com.evil.test/owner/repo','owner/repo','true'), null);
});
test('public workflow adds current, documented destinations', () => {
  const options = tools.groups(pub, {}).flatMap(g => g.entries);
  assert(options.some(x => x.url === 'https://codespaces.new/owner/repo'));
  assert(options.some(x => x.url === 'https://repomix.com/?repo=https%3A%2F%2Fgithub.com%2Fowner%2Frepo'));
  assert(options.some(x => x.copy === 'https://gitmcp.io/owner/repo'));
  assert(options.some(x => x.copy === 'git clone https://github.com/owner/repo.git'));
});
test('private and unknown repositories fail closed', () => {
  for (const visibility of ['false', undefined]) {
    const repo = tools.repository('https://github.com/owner/repo','owner/repo',visibility);
    const opts = tools.groups(repo, {}).flatMap(g => g.entries);
    assert(opts.length);
    assert(!opts.some(x => x.external || (x.url && !/^https:\/\/(github\.com|github\.dev|codespaces\.new)\//.test(x.url))));
    assert(!opts.some(x => x.copy?.includes('gitmcp.io')));
  }
});
test('settings migrate and honor disabled options', () => {
  const s = tools.settings({ categories: {showDiagram:false}, ideOptions:{showGitpod:false}});
  assert.equal(s.categories.showDiagram,false);
  assert.equal(s.categories.showGitingest,true);
  assert.equal(s.ideOptions.showGitpod,false);
  const options = tools.groups(pub,s).flatMap(g=>g.entries);
  assert(!options.some(x=>x.label==='GitDiagram' || x.label.includes('Ona')));
});

const catalog = require('../tool-catalog.js');
test('all public catalog routes are unique, resolved and HTTPS',()=>{
 const all=catalog.catalog(pub);
 assert.equal(all.length,60);
 assert.equal(new Set(all.map(x=>x.label)).size,60);
 assert.equal(all.filter(x=>x.external).length,28);
 for(const entry of all){assert(!/\{(repo|url|encodedUrl|encodedRepo)\}/.test(entry.url||entry.copy));if(entry.url)assert.equal(new URL(entry.url).protocol,'https:');if(entry.external)assert(entry.source);}
 assert(catalog.search(all,'google wiki').some(x=>x.label==='Google Code Wiki'));
 assert.equal(catalog.search(all,'zz-not-a-tool').length,0);
});
test('catalog public-only destinations never appear on private or unknown repos',()=>{
 for(const v of ['false',undefined]){
  const repo=tools.repository('https://github.com/owner/private','owner/private',v);
  const all=catalog.catalog(repo);assert.equal(all.length,32);assert(!all.some(x=>x.external));
  assert(!all.some(x=>x.url?.includes('gitmcp')||x.copy?.includes('gitmcp')));
 }
});
