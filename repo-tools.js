/* Shared settings and route definitions. No requests are made here. */
(function (root) {
  'use strict';
  const defaults = {
    categories: { showDeepWiki: true, showDiagram: true, showGitingest: true, showIDE: true, showWorkspace: true, showAI: true, showCatalog: true },
    ideOptions: { showVSCode: true, showGithubDev: true, showCodeSandbox: true, showStackBlitz: true, showGitpod: true, showCodespaces: true, showGithub1s: false }
  };
  function settings(value = {}) {
    const merge = (base, saved) => Object.fromEntries(Object.entries(base).map(([k, v]) => [k, typeof saved?.[k] === 'boolean' ? saved[k] : v]));
    return { categories: merge(defaults.categories, value.categories), ideOptions: merge(defaults.ideOptions, value.ideOptions) };
  }
  function repository(href, metadataName, publicValue) {
    let url;
    try { url = new URL(href); } catch { return null; }
    if (url.origin !== 'https://github.com') return null;
    const [owner, name] = url.pathname.split('/').filter(Boolean);
    const valid = /^[A-Za-z0-9_.-]+$/;
    if (!owner || !name || !valid.test(owner) || !valid.test(name) || name === '.' || name === '..') return null;
    const nwo = owner + '/' + name;
    // GitHub's repo metadata proves we're on a repo, not /settings/profile or an org page.
    // It must match the current path, so stale SPA metadata cannot identify another repo.
    if (typeof metadataName !== 'string' || metadataName.toLowerCase() !== nwo.toLowerCase()) return null;
    return { nwo, url: 'https://github.com/' + nwo, visibility: publicValue === 'true' ? 'public' : publicValue === 'false' ? 'private' : 'unknown' };
  }
  const link = (label, url, external = false) => ({ label, url, external });
  const copy = (label, value) => ({ label, copy: value });
  function groups(repo, input) {
    if (!repo) return [];
    const s = settings(input), c = s.categories, i = s.ideOptions, pub = repo.visibility === 'public';
    const n = repo.nwo, u = repo.url, result = [];
    const add = (label, entries) => { if (entries.length) result.push({ label, entries }); };
    if (pub && c.showDeepWiki) add('DeepWiki', [link('DeepWiki', 'https://deepwiki.com/' + n, true)]);
    if (pub && c.showDiagram) add('Diagram', [link('GitDiagram', 'https://gitdiagram.com/' + n, true)]);
    if (pub && c.showGitingest) add('Gitingest', [link('Gitingest', 'https://gitingest.com/' + n, true)]);
    if (c.showIDE) {
      const entries = [];
      if (i.showGithubDev) entries.push(link('github.dev', 'https://github.dev/' + n));
      if (i.showCodespaces) entries.push(link('Codespaces (account / quota)', 'https://codespaces.new/' + n));
      if (pub) {
        if (i.showVSCode) entries.push(link('VS Code Web', 'https://vscode.dev/github/' + n, true));
        if (i.showCodeSandbox) entries.push(link('CodeSandbox', 'https://codesandbox.io/s/github/' + n, true));
        if (i.showStackBlitz) entries.push(link('StackBlitz', 'https://stackblitz.com/github/' + n, true));
        if (i.showGitpod) entries.push(link('Ona (formerly Gitpod)', 'https://app.ona.com/#' + u, true));
        if (i.showGithub1s) entries.push(link('GitHub1s (read only)', 'https://github1s.com/' + n, true));
      }
      add('IDE', entries);
    }
    if (c.showWorkspace) add('Repo', [
      copy('Copy HTTPS clone command', 'git clone ' + u + '.git'),
      copy('Copy repository URL', u),
      copy('Copy Markdown link', '[' + n + '](' + u + ')'),
      link('Issues', u + '/issues'), link('Pull requests', u + '/pulls'),
      link('Actions', u + '/actions'), link('Releases', u + '/releases'),
      link('Security', u + '/security'), link('Dependency graph', u + '/network/dependencies')
    ]);
    if (c.showAI) {
      const entries = [copy('Copy architecture review prompt', 'Review ' + u + ' using the files I provide or can authorize. Explain architecture, entry points, dependencies, risks and tests. Distinguish observations from assumptions. Do not execute code or disclose secrets.')];
      if (pub) {
        entries.push(link('Repomix (pack public repo)', 'https://repomix.com/?repo=' + encodeURIComponent(u), true));
        entries.push(copy('Copy GitMCP endpoint (public repo)', 'https://gitmcp.io/' + n));
      }
      add('AI context', entries);
    }
    return result;
  }
  const api = { defaults, settings, repository, groups };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.GitRepoTools = api;
})(globalThis);
