<p align="center"><img src="design/logo/kit/masters/symbol.svg" width="96" alt="Switch Tab logo" /></p>
<h1 align="center">Switch Tab</h1>
<p align="center">
  <a href="https://github.com/redisread/switch-tab/releases/latest"><img alt="GitHub release" src="https://img.shields.io/github/v/release/redisread/switch-tab?style=flat-square&amp;label=GitHub&amp;filter=v*" /></a>
  <a href="https://chromewebstore.google.com/detail/ideonahdmjchdogccohkedlkiakfdgbg"><img alt="Chrome Web Store version" src="https://img.shields.io/chrome-web-store/v/ideonahdmjchdogccohkedlkiakfdgbg?style=flat-square&amp;label=Chrome" /></a>
  <img alt="Edge Add-ons listing in review" src="https://img.shields.io/badge/Edge-in_review-lightgrey?style=flat-square" />
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-blue?style=flat-square" /></a>
</p>
<p align="center"><strong>English</strong> · <a href="README.zh-CN.md" lang="zh-CN">简体中文</a></p>

Switch between tabs in the current window in order of recent use. Switch Tab works with Chrome, Edge, and Tabbit.

With Arc set to end maintenance on December 22, I started this project because I missed its recent tab switcher.

## Installation

### Quick install

- **Chrome** — Install Switch Tab from the [Chrome Web Store](https://chromewebstore.google.com/detail/ideonahdmjchdogccohkedlkiakfdgbg).
- **Edge** — The first release is under review on Microsoft Edge Add-ons. Use the manual installation steps below in the meantime.
- **Tabbit** — Install Switch Tab from the [Chrome Web Store](https://chromewebstore.google.com/detail/ideonahdmjchdogccohkedlkiakfdgbg).

> Requires a desktop browser based on Chromium 127 or later that supports extensions.

### Manual install

1. Choose a version on [GitHub Releases](https://github.com/redisread/switch-tab/releases), download the Chromium ZIP, and unzip it.
2. Open `chrome://extensions` (or `edge://extensions` in Edge) and turn on **Developer mode**.
3. Click **Load unpacked** and select the folder containing `manifest.json`.

## Keyboard shortcuts

On macOS, the default shortcut is **Option + E**.

- **Return to the previous tab** — Tap Option + E.
- **Cycle through recent tabs** — Hold Option and press E to move forward or Shift + E to move backward. Release Option to switch to the selected tab.
- **While the switcher is open** — Use the arrow keys to select a tab, Enter to switch, or Esc to cancel.

Change the shortcut at `chrome://extensions/shortcuts`.

<a id="权限与隐私"></a>

Switch Tab keeps tab thumbnails in local memory and clears them when you quit the browser.

[Permissions and privacy (简体中文)](docs/privacy.md) · [Development and testing (简体中文)](docs/development.md)
