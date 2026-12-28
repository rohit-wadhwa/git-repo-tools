/* GitRepoTools: no remote requests, repo data only used after direct user actions. */
(() => {
  'use strict';
  const api = globalThis.GitRepoTools;
  const catalogApi = globalThis.GitRepoToolsCatalog;
  let current = api.settings(), scheduled = false, menu = null, timer = null;
  const selector = '[data-gitrepotools-container]';
  const statusName = 'gitrepotools-status';
  const meta = name => document.querySelector('meta[name="' + name + '"]')?.content;
  function context() {
    return api.repository(location.href, meta('octolytics-dimension-repository_nwo'), meta('octolytics-dimension-repository_public'));
  }
  function dismiss(focus = false) {
    if (!menu) return;
    menu.panel.hidden = true;
    menu.button.setAttribute('aria-expanded', 'false');
    if (focus && menu.button.isConnected) menu.button.focus();
    menu = null;
  }
  function status(text) {
    const region = document.querySelector('.' + statusName);
    if (!region) return;
    region.textContent = text;
    clearTimeout(timer);
    timer = setTimeout(() => { if(region.isConnected) region.textContent = ''; }, 2500);
  }
  function element(tag, classes, text) {
    const e = document.createElement(tag);
    if (classes) e.className = classes;
    if (text) e.textContent = text;
    return e;
  }
  function action(entry, css) {
    if (entry.url) {
      const a = element('a', css, entry.label + (entry.external ? ' ↗' : ''));
      a.href = entry.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.referrerPolicy = 'no-referrer';
      if (entry.external) a.title = 'External service: opens with the public repository identifier. Its own privacy policy applies. ' + (entry.warning || '');
      if (entry.category?.startsWith('Deploy setup')) a.addEventListener('click', e => { if (!window.confirm('Open deployment setup? Review repository trust, account, resources and costs before approving any deployment.')) e.preventDefault(); });
      return a;
    }
    const b = element('button', css, entry.label);
    b.type = 'button';
    b.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(entry.copy);
        status('Copied to clipboard');
      } catch {
        status('Clipboard access denied. Try again from an active GitHub tab.');
      }
      dismiss();
    });
    return b;
  }
  function build(repo, groups, key, useList) {
    const node = element(useList ? 'li' : 'div', 'gitrepotools-host');
    node.setAttribute('data-gitrepotools-container', 'true');
    node.dataset.renderKey = key;
    const row = element('div', 'gitrepotools-toolbar');
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', 'GitRepoTools');
    const mark = element('span', 'gitrepotools-brand', 'GitRepoTools');
    row.append(mark);
    const badge = element('span', 'gitrepotools-badge', repo.visibility === 'public' ? 'Public' : 'External tools off');
    badge.title = repo.visibility === 'public' ? 'Public repository. External destinations marked ↗.' : 'Private or unverified repository. External destinations are disabled.';
    row.append(badge);
    for (const group of groups) {
      if (group.entries.length === 1 && group.entries[0].url) {
        const a = action(group.entries[0], 'gitrepotools-btn');
        a.textContent = group.label + (group.entries[0].external ? ' ↗' : '');
        row.append(a);
        continue;
      }
      const wrap = element('div', 'gitrepotools-menu-wrap');
      const b = element('button', 'gitrepotools-btn', group.label + ' ▾');
      b.type = 'button';
      b.setAttribute('aria-expanded', 'false');
      const panel = element('div', 'gitrepotools-menu');
      panel.hidden = true;
      for (const entry of group.entries) panel.append(action(entry, 'gitrepotools-menu-item'));
      b.addEventListener('click', () => {
        const wasOpen = menu?.button === b;
        dismiss();
        if (!wasOpen) {
          panel.hidden = false;
          b.setAttribute('aria-expanded', 'true');
          menu = { button: b, panel };
          panel.querySelector('a,button')?.focus();
        }
      });
      wrap.append(b, panel);
      row.append(wrap);
    }
    if (current.categories.showCatalog && catalogApi) {
      const entries = catalogApi.catalog(repo);
      const wrap = element('div', 'gitrepotools-menu-wrap');
      const b = element('button', 'gitrepotools-btn gitrepotools-catalog-button', 'All tools (' + entries.length + ') ▾');
      b.type = 'button'; b.setAttribute('aria-expanded', 'false');
      const panel = element('div', 'gitrepotools-menu gitrepotools-catalog');
      panel.hidden = true;
      const q = element('input','gitrepotools-search');
      q.type='search'; q.placeholder='Search tools, e.g. wiki, deploy, security'; q.setAttribute('aria-label','Search repository tools');
      const count=element('div','gitrepotools-catalog-count');
      count.setAttribute('aria-live','polite');
      const results=element('div','gitrepotools-catalog-results');
      function filter() {
        const matches=catalogApi.search(entries,q.value);
        count.textContent=matches.length+' of '+entries.length+' tools';
        results.replaceChildren();
        const categories=new Map();
        for(const entry of matches) {
          if(!categories.has(entry.category)) {
            const section=element('section','gitrepotools-catalog-section');
            section.append(element('h3','gitrepotools-group-label',entry.category));
            categories.set(entry.category,section); results.append(section);
          }
          const item=action(entry,'gitrepotools-menu-item gitrepotools-catalog-option');
          item.append(element('span','gitrepotools-description',entry.description + (entry.warning ? ' · '+entry.warning : '')));
          categories.get(entry.category).append(item);
        }
        if(!matches.length)results.append(element('p','gitrepotools-description','No matches. Try another search.'));
      }
      q.addEventListener('input',filter);
      b.addEventListener('click',()=>{
        const wasOpen=menu?.button===b;dismiss();
        if(!wasOpen){q.value='';filter();panel.hidden=false;b.setAttribute('aria-expanded','true');menu={button:b,panel};q.focus();}
      });
      panel.append(q,count,results);wrap.append(b,panel);row.append(wrap);filter();
    }
    const live = element('span', statusName);
    live.setAttribute('role', 'status');
    live.setAttribute('aria-live', 'polite');
    row.append(live);
    node.append(row);
    return node;
  }
  function render() {
    scheduled = false;
    const repo = context(), existing = document.querySelector(selector);
    // Modern GitHub header first; classic header and stable content container are fallbacks.
    const parent = document.querySelector('ul.repo-header-actions, ul.pagehead-actions') ||
      document.querySelector('#repository-container-header, #repo-content-pjax-container');
    const groups = api.groups(repo, current);
    if (!repo || !parent || (!groups.length && !current.categories.showCatalog)) {
      dismiss();
      existing?.remove();
      return;
    }
    const key = JSON.stringify([repo.nwo, repo.visibility, current]);
    if (existing?.dataset.renderKey === key && existing.parentElement === parent) return;
    dismiss();
    existing?.remove();
    const isList = parent.tagName === 'UL';
    const node = build(repo, groups, key, isList);
    if (isList) parent.append(node); else parent.prepend(node);
  }
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(render);
  }
  document.addEventListener('click', e => {
    if (menu && !menu.panel.contains(e.target) && !menu.button.contains(e.target)) dismiss();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu) { e.preventDefault(); dismiss(true); }
  });
  document.addEventListener('turbo:load', schedule);
  document.addEventListener('turbo:render', schedule);
  window.addEventListener('popstate', schedule);
  const observer = new MutationObserver(schedule);
  observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['content'] });
  chrome.storage.sync.get(api.defaults, raw => { current = api.settings(raw); schedule(); });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'sync') chrome.storage.sync.get(api.defaults, raw => { current = api.settings(raw); schedule(); });
  });
})();
