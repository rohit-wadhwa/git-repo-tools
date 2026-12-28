/* A local, extensible catalog. Every entry is explicit, no external code or calls. */
(function(root) {
  'use strict';
  // [label, description, URL or clipboard template, source, optional warning]
  // {repo} = validated owner/name, {url} = canonical GitHub URL, {encodedUrl} = URI-encoded URL.
  const external = {
    'Understand & document': [
      ['DeepWiki','AI repository documentation and Q&A','https://deepwiki.com/{repo}','https://deepwiki.com/'],
      ['Google Code Wiki','Gemini-powered public code wiki (may not be indexed)','https://codewiki.google/github.com/{repo}','https://developers.googleblog.com/introducing-code-wiki-accelerating-your-code-understanding/'],
      ['GitSummarize','Generate navigable repository documentation','https://gitsummarize.com/{repo}','https://github.com/antarixxx/gitsummarize'],
      ['GitDiagram','Architecture diagrams and explanations','https://gitdiagram.com/{repo}','https://github.com/ahmedkhaleel2004/gitdiagram'],
      ['GitPodcast','Listen to generated repository explanations','https://www.gitpodcast.com/{repo}','https://www.gitpodcast.com/'],
      ['Sourcegraph','Browse/search public indexed repositories','https://sourcegraph.com/github.com/{repo}','https://sourcegraph.com/docs/integration/code-hosts','Repository may not be indexed'],
    ],
    'AI context & MCP': [
      ['Gitingest','Codebase text digest','https://gitingest.com/{repo}','https://github.com/coderamp-labs/gitingest'],
      ['Repomix','Pack code into AI-friendly formats','https://repomix.com/?repo={encodedUrl}','https://repomix.com/guide/remote-repository-processing'],
      ['uithub','Token-counted repository context and filtering','https://uithub.com/{repo}','https://github.com/janwilmake/uithub','May require login'],
      ['GitReverse','Generate a prompt from public code','https://www.gitreverse.com/{repo}','https://www.gitreverse.com/'],
      ['Copy GitMCP endpoint','Public-repository remote MCP server; copies URL only','https://gitmcp.io/{repo}','https://github.com/idosal/git-mcp','clipboard'],
      ['Copy GitDiagram Markdown URL','Markdown representation of generated architecture diagram','https://gitdiagram.com/{repo}.md','https://github.com/ahmedkhaleel2004/gitdiagram','clipboard']
    ],
    'Editors & coding': [
      ['VS Code Web','Edit and browse in the browser','https://vscode.dev/github/{repo}','https://code.visualstudio.com/docs/setup/vscode-web'],
      ['GitHub1s','Read-only file explorer','https://github1s.com/{repo}','https://github.com/conwnet/github1s'],
      ['CodeSandbox','Cloud workspace import (route needs live confirmation)','https://codesandbox.io/s/github/{repo}','https://codesandbox.io/','Account and usage limits may apply'],
      ['StackBlitz','Run compatible projects with WebContainers','https://stackblitz.com/github/{repo}','https://developer.stackblitz.com/guides/integration/open-from-github','May execute project code; trust repository first'],
      ['Codeflow / pr.new','Contribution workspace / web editor','https://pr.new/github.com/{repo}','https://developer.stackblitz.com/codeflow/using-pr-new','May execute project code; trust repository first'],
      ['Replit','Import an app into Replit','https://replit.com/github.com/{repo}','https://docs.replit.com/build/import-from-providers','Account and usage limits may apply'],
      ['Ona (formerly Gitpod)','Cloud dev environment setup; current Ona URL','https://app.ona.com/#{url}','https://ona.com/stories/gitpod-classic-payg-sunset','Account and usage limits may apply']
    ],
    'Insights & security': [
      ['Star History','Repository popularity history (data availability varies)','https://www.star-history.com/{repo}','https://github.com/star-history/star-history'],
      ['Active Forks','Find useful maintained forks','https://techgaun.github.io/active-forks/index.html#{encodedRepo}','https://github.com/techgaun/active-forks'],
      ['OpenSSF Scorecard','Published supply-chain risk checks; not a vulnerability audit','https://scorecard.dev/viewer/?uri=github.com/{repo}','https://github.com/ossf/scorecard','May not have a report for this repository']
    ],
    'Share & release': [
      ['Socialify','Create a repository social preview','https://socialify.dev/{repo}','https://github.com/wei/socialify'],
      ['Copy Star History link','Share the public popularity chart','https://www.star-history.com/{repo}','https://github.com/star-history/star-history','clipboard']
    ],
    'Deploy setup (review costs)': [
      ['Vercel setup','Open project creation; check source, visibility and costs','https://vercel.com/new/clone?repository-url={encodedUrl}','https://vercel.com/docs/deploy-button','Requires explicit setup and deploy approval on provider'],
      ['Netlify setup','Open repository deploy setup','https://app.netlify.com/start/deploy?repository={encodedUrl}&fullConfiguration=true','https://docs.netlify.com/deploy/create-deploys/','Requires explicit setup and deploy approval on provider'],
      ['Render Blueprint setup','Requires render.yaml; review all resources and costs','https://render.com/deploy?repo={encodedUrl}','https://render.com/docs/deploy-to-render','Requires explicit setup and deployment approval on provider'],
      ['Heroku setup','Requires app.json; review plan and costs','https://heroku.com/deploy?template={encodedUrl}','https://devcenter.heroku.com/articles/heroku-button','Requires explicit setup and deploy approval on provider']
    ]
  };
  const native = {
    'GitHub repository': [
      ['Repository home','Open repository','{url}'],
      ['Issues','Bugs and feature requests','{url}/issues'],
      ['Pull requests','Review changes','{url}/pulls'],
      ['Discussions','Community discussions (if enabled)','{url}/discussions'],
      ['Actions','Workflows and CI/CD','{url}/actions'],
      ['Releases','Release downloads and notes','{url}/releases'],
      ['Tags','Version tags','{url}/tags'],
      ['Branches','Branch list','{url}/branches'],
      ['Forks','Fork list','{url}/forks'],
      ['Wiki','Repository wiki (if enabled)','{url}/wiki'],
      ['Compare','Compare branches or revisions','{url}/compare'],
      ['Projects','Project boards (if enabled)','{url}/projects'],
      ['Activity','Repository activity','{url}/activity']
    ],
    'GitHub insights & security': [
      ['Security','Security overview','{url}/security'],
      ['Dependency graph','Dependencies (when available)','{url}/network/dependencies'],
      ['Pulse','Issue, pull request and commit activity','{url}/pulse'],
      ['Contributors','Contributor graph','{url}/graphs/contributors'],
      ['Community standards','Open source community profile','{url}/community'],
      ['Traffic','Maintainer traffic data (access required)','{url}/graphs/traffic'],
      ['Network','Fork network','{url}/network'],
      ['Stargazers','People who starred this repository','{url}/stargazers'],
      ['Watchers','Repository watchers','{url}/watchers']
    ],
    'GitHub editors': [
      ['github.dev','GitHub web editor','https://github.dev/{repo}'],
      ['Codespaces','Creation page (account and quota)','https://codespaces.new/{repo}']
    ],
    'Local copy tools': [
      ['Copy repository URL','Copy only; no network action','{url}'],
      ['Copy HTTPS clone command','Requires Git; user runs command','git clone {url}.git'],
      ['Copy SSH clone command','Requires configured SSH credentials','git clone git@github.com:{repo}.git'],
      ['Copy GitHub CLI clone command','Requires gh CLI; user runs command','gh repo clone {repo}'],
      ['Copy Markdown link','Use in documentation','[{repo}]({url})'],
      ['Copy architecture-review prompt','Review with your own AI; no automatic submission','Review {url} using only authorized files. Summarize architecture, entry points, dependencies, risks and tests. Separate observations from assumptions. Do not execute code or expose secrets.'],
      ['Copy test-plan prompt','Review with your own AI; no automatic submission','Create a test plan for {url} using authorized context. Identify unit, integration, regression and security cases. Do not execute code or expose secrets.'],
      ['Copy onboarding prompt','Review with your own AI; no automatic submission','Explain how to onboard to {url} using authorized files. Include setup, architecture, main flows and test commands. Verify claims from evidence; do not execute code or disclose secrets.']
    ]
  };
  function resolve(template, repo) {
    return template.replace(/\{(repo|url|encodedUrl|encodedRepo)\}/g,(_,k)=>({repo:repo.nwo,url:repo.url,encodedUrl:encodeURIComponent(repo.url),encodedRepo:encodeURIComponent(repo.nwo)})[k]);
  }
  function catalog(repo) {
    if(!repo) return [];
    const entries=[];
    for (const [category,items] of Object.entries(native)) for(const [label,description,template] of items) {
      const result={category,label,description,external:false};
      result[category==='Local copy tools'?'copy':'url']=resolve(template,repo);
      entries.push(result);
    }
    if(repo.visibility==='public') for(const [category,items] of Object.entries(external)) for(const [label,description,template,source,warning] of items) {
      const result={category,label,description,source,external:true};
      if(warning==='clipboard'){result.copy=resolve(template,repo);result.copyOnly=true}
      else {result.url=resolve(template,repo);result.warning=warning}
      entries.push(result);
    }
    const order=['Understand & document','AI context & MCP','Editors & coding','Insights & security','Share & release','Deploy setup (review costs)','GitHub repository','GitHub insights & security','GitHub editors','Local copy tools'];
    return entries.sort((a,b)=>order.indexOf(a.category)-order.indexOf(b.category));
  }
  function search(entries,query) {
    const words=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return entries.filter(e=>words.every(word=>[e.label,e.category,e.description].join(' ').toLowerCase().includes(word)));
  }
  const api={catalog,search};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.GitRepoToolsCatalog=api;
})(globalThis);
