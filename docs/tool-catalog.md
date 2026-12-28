# GitRepoTools: expanded catalog research (28 December 2026)

**60 local and contextual actions across ten categories**, including 28 public-only integration/copy actions and 32 GitHub-native/local actions. The exact catalog and provider/source links are in [tool-catalog.js](../tool-catalog.js). Search by provider, category, or description. Quick shortcuts stay compact. Future integrations should be added to the registry rather than hard-coded UI buttons.

## What we added and why

- **Understanding:** Google Code Wiki (Gemini-generated public code documentation), GitSummarize, GitPodcast, Sourcegraph, existing DeepWiki and GitDiagram. Some repositories may not be indexed; service limits apply.
- **AI context:** Gitingest, Repomix, uithub, GitReverse, copy GitMCP and GitDiagram Markdown link. Copy actions never automatically invoke an AI model or MCP server.
- **Editors:** github.dev and GitHub Codespaces plus VS Code Web, GitHub1s, CodeSandbox, StackBlitz, Codeflow/pr.new, Replit and Ona.
- **Insights/security:** GitHub repository graphs, Star History, Active Forks and OpenSSF Scorecard. Scorecard displays existing published results for covered projects, not a guaranteed scan or audit.
- **Share:** Socialify at its current socialify.dev domain, shareable Star History link.
- **Deploy setup:** Vercel, Netlify, Render Blueprint and Heroku. Links open the provider setup page, not an automatic deployment; check repo trust, configuration, licence, billing and resources before approval. Render needs render.yaml; Heroku needs app.json. 
- **Native/local:** issue/PR navigation, CI, releases, wiki, discussions, tags, compare, forks, projects, activity, dependency graph, security, traffic, community profile, clone commands, Markdown, and architecture/test/onboarding prompts.

## Held back (not promoted into the installed catalog)

- OSSInsight [shut down live analytics on 4 Dec 2026](https://ossinsight.io/blog/ossinsight-is-shutting-down); static archive only.
- [Firebase Studio](https://firebase.google.com/docs/studio/migrating-project) is being sunset; do not add old Project IDX links.
- DeepGraph redirects to an unrelated business site. GitMVP now hosts a product portfolio rather than its old repository-to-prompt deeplink; GitReverse is the documented successor. Flat Viewer is archived as of August 2026.
- GitHubTree, Code2Tutorial, Gittodoc, Repomapr, RepoLens/mgithub, Repo.surf, Bolt, DevPod, Colab, additional agents (Cursor, Windsurf, Kiro, Claude Code, Codex) are backlog candidates: validate current supported deep links, required branch/file types, permissions, launch behavior and availability before inclusion.
- No third-party tokens, credentials, API keys, paid subscriptions, source uploads, automatic agent execution, deployments or new browser permissions are needed by GitRepoTools. Handbook sources support launch patterns; actual provider execution and account-level compatibility are not verified by these tests.

## Maintenance rule

Require a canonical provider/source URL, verified launch pattern, description, visibility rule, capability warning where relevant and a test for link generation. Keep discontinued/redirected integrations out. Recheck providers periodically; a long catalog is not a guarantee that every destination will work for every repository.

## Original eight launch URLs: reachability check on 28 December 2026

Unauthenticated HTTP HEAD with the actual public GitRepoTools repository; no sign-in, workspace creation, deployment or execution performed. HTTP 200 establishes a reachable page or app shell, not a successful import or generated analysis.

| Original service | Result | Decision |
|---|---|---|
| DeepWiki | 429 rate limit | Keep; full launch needs retest when service permits |
| GitDiagram | HTTP 200 | Keep; generation untested |
| Gitingest | timed out after 15 seconds | Keep documented integration; retry in normal browser later |
| VS Code Web | HTTP 200 | Keep |
| github.dev | HTTP 200 after redirect to vscode.dev/github/… | Keep; browser routes currently converge |
| CodeSandbox | legacy and devbox routes both HTTP 403 from cloud | Keep with caution; do not claim import works. [Status](https://status.codesandbox.io/) reports partial service downtime; Together AI acquisition also confirmed by provider |
| StackBlitz | HTTP 200 | Keep; actual project execution not tested |
| Gitpod | HTTP 200 at legacy page; provider [documents migration/redirect](https://ona.com/stories/gitpod-classic-payg-sunset) | Replace legacy hash URL with app.ona.com/#https://github.com/owner/repo (provider source documents hash-preserving redirect); account-level launch untested |

Additional HEAD checks: GitHub1s, Repomix, Google Code Wiki, GitSummarize and GitPodcast all returned HTTP 200 on the public GitRepoTools route. Availability varies by repository and provider. 
