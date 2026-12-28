# GitRepoTools 1.3.0 candidate evidence

Date: 28 December 2026. Base: 9b742863119c6cb4e402495b410d6eb9482f7fc6 (1.2 candidate).

- Developer: Rohit Wadhwa (India), [listing discussion](https://github.com/smresponsibilities/awesome-indian-browser-extensions/issues/2).
- [MIT licence](../LICENSE.md); [privacy policy](../PRIVACY_POLICY.md); [manifest](../manifest.json).
- Official earlier listing: https://chromewebstore.google.com/detail/gitrepotools/jlhmngpldhnhigcjbbnldinemegmcooa. Candidate must not be represented as published until store upload, approval and version parity are verified.
- GitHub's current public repository HTML (28 Dec) contains a modern `ul.repo-header-actions` in its React render payload and repository-nwo/public metadata. The old `.pagehead-actions` selector is absent from captured HTML. Candidate supports the modern and classic selectors plus a content-container fallback. The fallback was exercised against the actual captured HTML in a DOM harness.
- A shared settings module eliminates Gitingest's inconsistent defaults. Rendering reconciles repository identity, visibility, replaced headers and settings changes. No tab-state background worker; runtime permission reduced to storage plus GitHub-only host access.
- Destination specifications: [Codespaces](https://docs.github.com/en/codespaces/setting-up-your-project-for-codespaces/setting-up-your-repository/facilitating-quick-creation-and-resumption-of-codespaces), [Ona migration/legacy redirect](https://ona.com/stories/gitpod-classic-payg-sunset), [Repomix](https://repomix.com/?repo=https%3A%2F%2Fgithub.com%2Fyamadashy%2Frepomix), [GitHub1s](https://github.com/conwnet/github1s), [GitMCP](https://github.com/idosal/git-mcp).
- Local tests check settings migration, destination URL construction, metadata validation, public/private/unknown visibility and native actions. DOM integration tests use synthetic GitHub fixtures and captured public GitHub HTML. Local checks cover settings popup, catalog filtering, favorites, keyboard navigation, public/private visibility and captured GitHub HTML. The real-browser UI harness additionally passed in Chromium 158 with the production scripts/styles and mocked extension storage, testing desktop and narrow dark-mode fixtures, favorites persistence, keyboard navigation, category search, clipboard, deployment cancel and privacy gating. Full unpacked extension installation remains unverified: cloud Chrome blocks chrome://extensions and the independent Chromium headless shell does not load the unpacked extension. External destinations were not opened or authenticated. A full independent privacy audit and live store parity review are still required.
- Known limits: URL shortcuts target repo roots; browser UI may change; third-party service access, subscriptions, pricing and repository support vary. No automatic deployments, AI requests, MCP connections, or API keys.

## Visual UI evidence (1.3)

Actual Chromium 158.0.8127.0 rendered the production scripts and CSS against a representative GitHub fixture with mocked extension storage. The screenshots are **test harness captures**, not a live installed Chrome extension.

- [Desktop launcher](ui-preview/launcher-light.png)
- [Narrow dark-mode launcher](ui-preview/launcher-mobile-dark.png)
- [Settings popup](ui-preview/settings-light.png)

11 local checks passed (including captured GitHub HTML). Real Chromium UI assertions passed for desktop/mobile bounds, search, category filter, favorites, keyboard focus, copy, deployment cancellation, settings reset and public/private gating. Full unpacked extension and Chrome Web Store parity remain unverified.
