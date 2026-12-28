# GitRepoTools privacy policy

**Candidate revision: 28 December 2026 (v1.3.0).** Applies to this source version; the published store build may differ.

GitRepoTools works on GitHub.com. It reads the current page's repository identifier and public/private metadata to render appropriate shortcuts. It does not collect usage analytics, send telemetry, use an extension-owned server, scrape repository files, or automatically make network requests to external providers.

## Preferences

Tool visibility settings and favorite tool names (not repository identifiers) are stored using Chrome's `storage.sync` API. Chrome may sync these preferences across signed-in browsers according to the user's Chrome settings. Repository identifiers, code, credentials and browsing history are not saved by the extension. Clipboard actions copy only the explicitly selected text on the user's device.

## Permissions

- `storage`: saves preferences.
- `https://github.com/*`: host access and content script match, required to render controls and read GitHub repository page metadata. No additional host or activeTab permission in the candidate.

## External links

The [bundled catalog](tool-catalog.js) includes public repository shortcuts for documentation, AI context, editors, insights, promotion and deployment setup. Links open external websites only when deliberately clicked, with the public repository identifier in the URL. Deployment setup includes a confirmation and may incur provider charges if the user later approves deployment. Searching the catalog happens locally; no personal queries are sent to providers. External destinations may receive the usual network information (IP address, browser information) and process that repository under their own terms. Links use `noopener noreferrer`; GitRepoTools does not send code, API keys or credentials. GitMCP copies a public endpoint URL; the extension does not connect to it. Users must decide whether to connect it to an AI client. A copied prompt does not submit anything to an AI service.

Private repositories and unknown visibility do not expose external shortcuts. GitHub-native workflows and local copy commands remain available. Codespaces opens GitHub's creation page, which may require authentication and incur account usage or fees. The support link navigates only on click.

## Contact

This is an independent open-source project: https://github.com/rohit-wadhwa/git-repo-tools. Report privacy concerns through repository issues or contact the developer at rohit.wadhwa52@gmail.com.
