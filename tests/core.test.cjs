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
