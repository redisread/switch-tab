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

下表使用 macOS 的默认快捷键。正向和反向可分别改键。

| 操作 | 效果 |
| --- | --- |
| 轻按 ⌥E | 返回上一个使用的标签 |
| 按住 ⌥，重复按 E | 在最多 5 个其他标签间循环 |
| 持续按住约 150ms | 显示居中选择面板 |
| ⌥⇧E | 反向循环 |
| 松开 ⌥ | 确认选中的标签 |
| ← / →（也支持 ↑ / ↓） | 移动选择 |
| Enter / 点击候选 | 确认 |
| Esc / 点击面板外 / 失焦 | 取消 |

循环选择时不会激活标签，也不会改变这一轮的候选顺序。不跨窗口、不恢复已关闭标签；只有一个标签时不切换。

松开快捷键后如果面板仍然显示，按 Enter 或点击卡片即可切换。可在 `chrome://extensions/shortcuts` 更改快捷键。

<a id="权限与隐私"></a>
页面缩略图仅保存在本机内存中，退出浏览器后清空。[权限与隐私说明](docs/privacy.md)

## 开发与验证

扩展无运行时依赖，也无需构建。Node.js 22+ 用于测试和打包。

```sh
npm ci
npm run check
npm test
npx playwright install chromium
npm run test:browser
npm run test:browser:headed # 完整窗口焦点测试
npm run package
```

浏览器测试使用临时配置加载真实扩展，验证消息、标签切换和 UI；通过测试注入命令消息，**不等同于验证 macOS 原生快捷键分发**。截图输出到 `test-results/`，安装包输出到 `dist/`。

设计见 [docs/design.md](docs/design.md)，验收范围见 [docs/testing.md](docs/testing.md)。
