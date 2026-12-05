# Switch Tab

<img src="design/logo/kit/masters/horizontal.svg" width="360" alt="Switch Tab 标志：跳格 S" />

一个面向 Chrome、Edge、Tabbit 等浏览器的最近标签切换扩展。按最近使用顺序，在当前窗口的标签之间快速切换。

arc 浏览器将停止维护，我怀念 arc 浏览器的切换最近标签页面切换功能，所以开启了这个项目.

## 安装

### 快速安装

在 Chrome 或 Edge 中打开 [Chrome 应用商店的 Switch Tab 页面](https://chromewebstore.google.com/detail/ideonahdmjchdogccohkedlkiakfdgbg)，点击安装。Edge 如有提示，先允许安装来自其他商店的扩展。

### 从安装包安装

1. [下载 Switch Tab 安装包](https://github.com/redisread/switch-tab/releases/latest/download/switch-tab.zip)，解压到一个长期保留的文件夹。
2. 打开 `chrome://extensions`（Edge 用 `edge://extensions`），开启「开发者模式」。
3. 点击「加载已解压的扩展程序」，选择包含 `manifest.json` 的文件夹。

要求 Chrome 127 或兼容的 Chromium 浏览器。

## 操作

macOS 默认快捷键：

- **返回上一标签**：轻按 ⌥E。
- **选择最近标签**：按住 ⌥，重复按 E 向前选，按 ⇧E 反向选，松开 ⌥ 即可切换。
- **面板打开时**：用方向键选择，按 Enter 确认或按 Esc 取消。

可在 `chrome://extensions/shortcuts` 更改快捷键。

<a id="权限与隐私"></a>
页面缩略图仅保存在本机内存中，退出浏览器后清空。[权限与隐私说明](docs/privacy.md)

[开发与验证](docs/development.md)
