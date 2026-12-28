/* GitRepoTools: no remote requests, repo data only used after direct user actions. */
(() => {
  'use strict';
  const api = globalThis.GitRepoTools;
  const catalogApi = globalThis.GitRepoToolsCatalog;
  let current = api.settings(), scheduled = false, menu = null, timer = null, favorites = [];
  let refreshCatalog = null;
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
  function positionPanel(button, panel) {
    const rect=button.getBoundingClientRect(), gap=8, edge=12;
    panel.style.position='fixed';
    panel.style.right='auto'; panel.style.bottom='auto';
    const width=panel.getBoundingClientRect().width;
    const height=panel.getBoundingClientRect().height;
    const x=Math.max(edge,Math.min(rect.right-width,window.innerWidth-width-edge));
    const y=rect.bottom+gap+height<=window.innerHeight-edge ? rect.bottom+gap : Math.max(edge,rect.top-height-gap);
    panel.style.left=x+'px';panel.style.top=y+'px';
  }
  function openPanel(button,panel,focus) {
    panel.hidden=false;
    button.setAttribute('aria-expanded','true');
    menu={button,panel};
    positionPanel(button,panel);
    focus?.focus();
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
  function symbol(name) {
    const NS='http://www.w3.org/2000/svg';
    const svg=document.createElementNS(NS,'svg');
    svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('width','16');svg.setAttribute('height','16');
    svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.7');
    svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');svg.setAttribute('aria-hidden','true');
    const paths={
      external:['M13 5h6v6','M19 5l-10 10','M19 13v6H5V5h6'],
      copy:['M8 8h12v12H8z','M16 8V4H4v12h4'],
      github:['M8 6V18M8 15c1-4 6-4 8-7','M8 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4','M16 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4','M8 16a2 2 0 1 0 0 4 2 2 0 0 0 0-4'],
      search:['M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13','m15.5 15.5 4 4'],
      star:['m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1L3.2 9.4l6.1-.9L12 3z']
    };
    for (const d of paths[name]||paths.external) {const path=document.createElementNS(NS,'path');path.setAttribute('d',d);svg.append(path);}
    return svg;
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
        a.textContent=group.label; if(group.entries[0].external){a.append(symbol('external'));a.setAttribute('aria-label',group.label+' (external)');}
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
          openPanel(b,panel,panel.querySelector('a,button'));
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
      b.setAttribute('aria-haspopup','dialog');
      const panel = element('div', 'gitrepotools-menu gitrepotools-catalog');
      panel.hidden = true; panel.setAttribute('role','dialog'); panel.setAttribute('aria-label','GitRepoTools tool launcher');
      const header=element('div','gitrepotools-catalog-header');
      const branding=element('div','gitrepotools-catalog-branding');
      const emblem=element('span','gitrepotools-emblem','G');
      emblem.setAttribute('aria-hidden','true');
      const identity=element('div','gitrepotools-identity');
      identity.append(element('span','gitrepotools-catalog-kicker','GITREPOTOOLS'),element('h2','gitrepotools-catalog-title','Tool launcher'),element('p','gitrepotools-repo-label',repo.nwo));
      branding.append(emblem,identity);header.append(branding);
      const close=element('button','gitrepotools-close','×');
      close.type='button';close.setAttribute('aria-label','Close tool launcher');close.addEventListener('click',()=>dismiss(true));header.append(close);
      const inputWrap=element('div','gitrepotools-search-wrap');
      const searchIcon=element('span','gitrepotools-search-icon');searchIcon.append(symbol('search'));searchIcon.setAttribute('aria-hidden','true');
      const q=element('input','gitrepotools-search');
      q.type='search';q.placeholder='Find a tool, action or purpose…';q.setAttribute('aria-label','Search repository tools');
      inputWrap.append(searchIcon,q);
      const controls=element('div','gitrepotools-catalog-controls');
      const cat=element('select','gitrepotools-category-filter');cat.setAttribute('aria-label','Filter by category');
      const addOption=(value,label)=>{const o=element('option','',label);o.value=value;cat.append(o);};
      addOption('all','All categories');
      for(const category of new Set(entries.map(x=>x.category)))addOption(category,category);
      const fav=element('button','gitrepotools-filter-fav','☆ Favorites');
      fav.type='button';fav.setAttribute('aria-pressed','false');
      let favoritesOnly=false;
      controls.append(cat,fav);
      const count=element('div','gitrepotools-catalog-count');
      count.setAttribute('aria-live','polite');
      const listMeta=element('div','gitrepotools-list-meta');
      const privacy=element('span','gitrepotools-privacy-pill',repo.visibility==='public'?'Public repo • external links on':'Private / unknown • native only');
      listMeta.append(count,privacy);
      const results=element('div','gitrepotools-catalog-results');
      results.setAttribute('aria-label','Tool results');
      const footer=element('div','gitrepotools-catalog-footer');
      footer.append(element('span','','↑ ↓ Navigate · Esc Close'),element('span','','Open = external · Star = favorite'));
      function labelType(entry) {
        if(entry.copy) return 'COPY';
        if(entry.category.startsWith('Deploy setup')) return 'SETUP';
        if(entry.external)return 'OPEN';
        return 'GITHUB';
      }
      function filter() {
        let matches=catalogApi.search(entries,q.value);
        if(cat.value!=='all')matches=matches.filter(x=>x.category===cat.value);
        if(favoritesOnly)matches=matches.filter(x=>favorites.includes(x.label));
        count.textContent=matches.length+' of '+entries.length+' tools';
        results.replaceChildren();
        const categories=new Map();
        for(const entry of matches) {
          if(!categories.has(entry.category)) {
            const section=element('section','gitrepotools-catalog-section');
            section.append(element('h3','gitrepotools-group-label',entry.category));
            categories.set(entry.category,section);results.append(section);
          }
          const line=element('div','gitrepotools-tool-row');
          const item=action(entry,'gitrepotools-menu-item gitrepotools-catalog-option');
          item.textContent='';
          const icon=element('span','gitrepotools-tool-icon');icon.append(symbol(entry.copy?'copy':entry.external?'external':'github'));icon.setAttribute('aria-hidden','true');
          const info=element('span','gitrepotools-tool-info');
          const label=element('span','gitrepotools-tool-name',entry.label);
          const desc=element('span','gitrepotools-description',entry.description);
          info.append(label,desc);
          if(entry.warning) info.append(element('span','gitrepotools-warning',entry.warning));
          item.append(icon,info,element('span','gitrepotools-kind',labelType(entry)));
          item.setAttribute('aria-label',entry.label);
          const star=element('button','gitrepotools-star',favorites.includes(entry.label)?'★':'☆');
          star.type='button';star.setAttribute('aria-label',(favorites.includes(entry.label)?'Remove favorite: ':'Add favorite: ')+entry.label);
          star.setAttribute('aria-pressed',String(favorites.includes(entry.label)));
          star.addEventListener('click',()=>{
            favorites=favorites.includes(entry.label)?favorites.filter(v=>v!==entry.label):[...favorites,entry.label];
            const on=favorites.includes(entry.label);
            chrome.storage.sync.set({toolFavorites:favorites},()=>{if(chrome.runtime.lastError)status('Could not save favorite.');});
            if(favoritesOnly&&!on){filter();q.focus();}
            else {star.textContent=on?'★':'☆';star.setAttribute('aria-pressed',String(on));star.setAttribute('aria-label',(on?'Remove favorite: ':'Add favorite: ')+entry.label);}
          });
          line.append(item,star);categories.get(entry.category).append(line);
        }
        if(!matches.length) {
          const blank=element('div','gitrepotools-empty');
          const emptyIcon=element('span','gitrepotools-empty-icon');emptyIcon.append(symbol('search'));blank.append(emptyIcon,element('strong','','No matching tools'),element('p','',favoritesOnly?'Star a tool in the full catalog to add it to favorites.':'Try a tool name, a shorter keyword, or another category.'));
          results.append(blank);
        }
        if(menu?.panel===panel)positionPanel(b,panel);
      }
      refreshCatalog=filter;
      q.addEventListener('input',filter);
      cat.addEventListener('change',filter);
      fav.addEventListener('click',()=>{favoritesOnly=!favoritesOnly;fav.setAttribute('aria-pressed',String(favoritesOnly));fav.textContent=favoritesOnly?'★ Favorites':'☆ Favorites';filter();});
      panel.addEventListener('keydown',e=>{
        if(!['ArrowDown','ArrowUp'].includes(e.key) || e.target===cat)return;
        const items=[...results.querySelectorAll('.gitrepotools-catalog-option')];
        if(!items.length)return;
        const idx=items.indexOf(document.activeElement);
        if(e.target!==q&&idx<0)return;
        const next=idx<0?(e.key==='ArrowDown'?0:items.length-1):(idx+(e.key==='ArrowDown'?1:-1)+items.length)%items.length;
        e.preventDefault();items[next].focus();
      });
      b.addEventListener('click',()=>{
        const wasOpen=menu?.button===b;dismiss();
        if(!wasOpen){q.value='';cat.value='all';favoritesOnly=false;fav.textContent='☆ Favorites';fav.setAttribute('aria-pressed','false');filter();openPanel(b,panel,q);}
      });
      panel.append(header,inputWrap,controls,listMeta,results,footer);
      wrap.append(b,panel);row.append(wrap);filter();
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
      existing?.remove();refreshCatalog=null;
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
  chrome.storage.sync.get({...api.defaults,toolFavorites:[]}, raw => {
    current=api.settings(raw);favorites=Array.isArray(raw.toolFavorites)?raw.toolFavorites.filter(x=>typeof x==='string').slice(0,60):[];schedule();
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'sync')return;
    if (changes.toolFavorites) {
      const next=Array.isArray(changes.toolFavorites.newValue)?changes.toolFavorites.newValue.filter(x=>typeof x==='string').slice(0,60):[];
      if(JSON.stringify(next)!==JSON.stringify(favorites)){favorites=next;if(menu?.panel?.classList.contains('gitrepotools-catalog'))refreshCatalog?.();}
    }
    if(Object.keys(changes).some(x=>x!=='toolFavorites'))chrome.storage.sync.get(api.defaults, raw=>{current=api.settings(raw);schedule();});
  });
  window.addEventListener('resize',()=>{if(menu)positionPanel(menu.button,menu.panel)});
  window.addEventListener('scroll',()=>{if(menu)positionPanel(menu.button,menu.panel)},{passive:true});
})();
