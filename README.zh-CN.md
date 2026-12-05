<p align="center"><img src="design/logo/kit/masters/symbol.svg" width="96" alt="Switch Tab 标志：跳格 S" /></p>
<h1 align="center">Switch Tab</h1>
<p align="center">
  <a href="https://github.com/redisread/switch-tab/releases/latest"><img alt="GitHub 下载版本" src="https://img.shields.io/github/v/release/redisread/switch-tab?style=flat-square&amp;label=GitHub&amp;filter=v*" /></a>
  <a href="https://chromewebstore.google.com/detail/ideonahdmjchdogccohkedlkiakfdgbg"><img alt="Chrome 商店版本" src="https://img.shields.io/chrome-web-store/v/ideonahdmjchdogccohkedlkiakfdgbg?style=flat-square&amp;label=Chrome" /></a>
  <img alt="Edge 首发审核中" src="https://img.shields.io/badge/Edge-审核中-lightgrey?style=flat-square" />
  <a href="LICENSE"><img alt="MIT 许可证" src="https://img.shields.io/badge/license-MIT-blue?style=flat-square" /></a>
</p>
<p align="center"><a href="README.md" lang="en">English</a> · <strong>简体中文</strong></p>

一个面向 Chrome、Edge、Tabbit 等浏览器的最近标签切换扩展。按最近使用顺序，在当前窗口的标签之间快速切换。

arc 浏览器将于 12.22 停止维护，我怀念 arc 浏览器的切换最近标签页面切换功能，所以开启了这个项目。

## 安装

### 快速安装

- **Chrome**：从 [Chrome 应用商店](https://chromewebstore.google.com/detail/ideonahdmjchdogccohkedlkiakfdgbg) 安装。
- **Edge**：Microsoft Edge 加载项商店首发审核中，可先使用下面的安装包。
- **Tabbit**：从 [Chrome 应用商店](https://chromewebstore.google.com/detail/ideonahdmjchdogccohkedlkiakfdgbg) 安装。

> 支持基于 Chromium 127 或更高版本、允许安装扩展的桌面浏览器。

### 手动安装

1. 从 [GitHub Releases](https://github.com/redisread/switch-tab/releases) 选择版本，下载 Chromium ZIP 并解压。
2. 打开 `chrome://extensions`（Edge 用 `edge://extensions`），开启「开发者模式」。
3. 点击「加载已解压的扩展程序」，选择包含 `manifest.json` 的文件夹。

## 操作

macOS 默认快捷键：

- **返回上一标签**：轻按 ⌥E。
- **选择最近标签**：按住 ⌥，重复按 E 向前选，按 ⇧E 反向选，松开 ⌥ 即可切换。
- **面板打开时**：用方向键选择，按 Enter 确认或按 Esc 取消。

可在 `chrome://extensions/shortcuts` 更改快捷键。

<a id="权限与隐私"></a>
页面缩略图仅保存在本机内存中，退出浏览器后清空。

[权限与隐私说明](docs/privacy.md)
[开发与验证](docs/development.md)
