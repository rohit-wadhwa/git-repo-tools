# GitRepoTools

![Chrome Web Store](https://img.shields.io/chrome-web-store/v/jlhmngpldhnhigcjbbnldinemegmcooa)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)

Privacy-aware developer shortcuts on GitHub. Open documentation, diagrams, code context, IDEs and native repository workflows from one compact toolbar.

**Independent project by Rohit Wadhwa, India.** GitRepoTools is not affiliated with GitHub or any integrated service.

> **Release status:** v1.3.0 is a candidate; the Chrome Web Store listing may still deliver an earlier version. Verify the store version before claiming source/store parity.

## Workflow

| Group | Options |
|---|---|
| Understand | DeepWiki, GitDiagram and Gitingest (public repositories only) |
| IDE | github.dev, GitHub Codespaces, VS Code Web, CodeSandbox, StackBlitz, Ona (formerly Gitpod), optional GitHub1s |
| Repo | Copy URL, clone command, Markdown link; Issues, Pull requests, Actions, Releases, Security, dependency graph |
| AI context | Copy architecture review prompt; Repomix and copy GitMCP endpoint for public repos |
| **All tools** | **60 searchable actions across 10 categories**: 32 native/local actions plus 28 public-only integrations and copy actions. Includes Code Wiki, GitSummarize, GitPodcast, GitReverse, uithub, Sourcegraph, Star History, Active Forks, OpenSSF Scorecard, Socialify, Replit, Codeflow, and deployment setup links. |

The AI context group does not submit a prompt, clone a repository, install an MCP server or transmit code. GitMCP URLs and review prompts are copied locally. Third-party services have their own policies and may require sign-in or fees. Codespaces may consume account quota; the shortcut opens its setup page only.

### Privacy-aware by default

GitRepoTools checks GitHub page metadata against the current repository path. Private and unknown repository visibility disables third-party destinations, including hosted code-ingestion tools. GitHub-native links and local clipboard actions remain available. Public external links are marked ↗ and have no referrer. There is no analytics, tracking, extension-owned backend or background network request. See [Privacy Policy](PRIVACY_POLICY.md).

## Install and try the candidate

1. Clone or download this repository.
2. Open `chrome://extensions` in a Chromium browser.
3. Enable Developer mode and select **Load unpacked**, then choose the repository folder.
4. Visit [this repository](https://github.com/rohit-wadhwa/git-repo-tools). Find the GitRepoTools toolbar beside the repository header (or the content header fallback).
5. Open **IDE**, **Repo**, **AI context**, or search **All tools** by name, category or purpose. Filter by category, save favorites (star a tool), use arrow keys to navigate results, and press Escape to close the launcher. The desktop/mobile launcher and settings popup follow GitHub light/dark colors and respect viewport bounds. Quick shortcut settings remain separate from the full catalog. Private/unknown visibility keeps only 32 native/local actions; no third-party links. Deployment setup links never deploy automatically from GitRepoTools. Review repository trust, provider account, plan and costs before approving anything.

Chrome Web Store version: [GitRepoTools](https://chromewebstore.google.com/detail/gitrepotools/jlhmngpldhnhigcjbbnldinemegmcooa).

## Candidate UI

[Desktop launcher](docs/ui-preview/launcher-light.png) · [Narrow dark mode](docs/ui-preview/launcher-mobile-dark.png) · [Settings](docs/ui-preview/settings-light.png)

Screenshots captured in a real Chromium UI test harness, not an installed store build.

## Compatibility and limits

- Chrome/Chromium desktop with Manifest V3; Edge, Brave and Vivaldi may work but are not independently verified.
- GitHub.com only. GitHub Enterprise Server, mobile browsers and non-repository pages are not supported.
- If GitHub's metadata does not identify the current repository, the toolbar does not appear. If visibility is unknown, external tools are disabled instead of guessing.
- Links open the repository root/default-branch workflow; branch/file-specific context is a future improvement. Destination availability and account requirements can change.

## Development and tests

No bundler or runtime dependencies. Shared settings and quick URL definitions live in `repo-tools.js`; the extensible catalog (with per-tool source references) is in `tool-catalog.js`; `content.js` renders the toolbar and `popup.js` manages preferences.

```sh
node --test tests/core.test.cjs
npm ci
npm test
# Optional unpacked extension UI test: install Playwright Chromium
npx playwright install chromium
npm run test:browser
# Real-browser UI harness (mocked browser extension storage)
npm run test:ui
```

See [catalog research and status](docs/tool-catalog.md) and [release evidence](docs/release-evidence.md) for version, permissions, test scope and known limitations. The candidate is not a published release or independent security audit.

## Licence

[MIT License](LICENSE.md). Report issues through [GitHub Issues](https://github.com/rohit-wadhwa/git-repo-tools/issues).

[Support this project](https://buymeacoffee.com/rohitwadhwa).
