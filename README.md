# GitRepoTools

![Chrome Web Store](https://img.shields.io/chrome-web-store/v/jlhmngpldhnhigcjbbnldinemegmcooa)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)

Privacy-aware developer shortcuts on GitHub. Open documentation, diagrams, code context, IDEs and native repository workflows from one compact toolbar.

**Independent project by Rohit Wadhwa, India.** GitRepoTools is not affiliated with GitHub or any integrated service.

> **Release status:** v1.1.0 is a candidate; the Chrome Web Store listing may still deliver an earlier version. Verify the store version before claiming source/store parity.

## Workflow

| Group | Options |
|---|---|
| Understand | DeepWiki, GitDiagram and Gitingest (public repositories only) |
| IDE | github.dev, GitHub Codespaces, VS Code Web, CodeSandbox, StackBlitz, Ona (formerly Gitpod), optional GitHub1s |
| Repo | Copy URL, clone command, Markdown link; Issues, Pull requests, Actions, Releases, Security, dependency graph |
| AI context | Copy architecture review prompt; Repomix and copy GitMCP endpoint for public repos |

The AI context group does not submit a prompt, clone a repository, install an MCP server or transmit code. GitMCP URLs and review prompts are copied locally. Third-party services have their own policies and may require sign-in or fees. Codespaces may consume account quota; the shortcut opens its setup page only.

### Privacy-aware by default

GitRepoTools checks GitHub page metadata against the current repository path. Private and unknown repository visibility disables third-party destinations, including hosted code-ingestion tools. GitHub-native links and local clipboard actions remain available. Public external links are marked ↗ and have no referrer. There is no analytics, tracking, extension-owned backend or background network request. See [Privacy Policy](PRIVACY_POLICY.md).

## Install and try the candidate

1. Clone or download this repository.
2. Open `chrome://extensions` in a Chromium browser.
3. Enable Developer mode and select **Load unpacked**, then choose the repository folder.
4. Visit [this repository](https://github.com/rohit-wadhwa/git-repo-tools). Find the GitRepoTools toolbar beside the repository header (or the content header fallback).
5. Open **IDE**, **Repo** or **AI context**; press Escape to close a menu. Open the extension popup to control which groups and IDEs appear.

Chrome Web Store version: [GitRepoTools](https://chromewebstore.google.com/detail/gitrepotools/jlhmngpldhnhigcjbbnldinemegmcooa).

## Compatibility and limits

- Chrome/Chromium desktop with Manifest V3; Edge, Brave and Vivaldi may work but are not independently verified.
- GitHub.com only. GitHub Enterprise Server, mobile browsers and non-repository pages are not supported.
- If GitHub's metadata does not identify the current repository, the toolbar does not appear. If visibility is unknown, external tools are disabled instead of guessing.
- Links open the repository root/default-branch workflow; branch/file-specific context is a future improvement. Destination availability and account requirements can change.

## Development and tests

No bundler or runtime dependencies. Shared settings and URL definitions live in `repo-tools.js`; `content.js` renders the toolbar and `popup.js` manages preferences.

```sh
node --test tests/core.test.cjs
npm ci
npm test
# Optional unpacked extension UI test: install Playwright Chromium
npx playwright install chromium
npm run test:browser
```

See [release evidence](docs/release-evidence.md) for version, permissions, test scope and known limitations. The candidate is not a published release or independent security audit.

## Licence

[MIT License](LICENSE.md). Report issues through [GitHub Issues](https://github.com/rohit-wadhwa/git-repo-tools/issues).

[Support this project](https://buymeacoffee.com/rohitwadhwa).
