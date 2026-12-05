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

### Chrome 的边界

- 扩展不能通过 Chrome commands 接管原生 Control+Tab。
- `chrome://`、Chrome 网上应用店、PDF 阅读器等无法注入浮层的页面，使用相对来源 Chrome 窗口居中的独立小窗口。快捷键打开后松开对应修饰键确认；点击工具栏图标打开时用 Enter 或点击确认。
- 地址栏获得焦点时使用居中的独立小窗口。浏览器拦截事件、首次加载或焦点变化时，页面可能收不到松键事件；此时用 Enter 或点击确认。不会通过等待超时自动切换。
- 自定义快捷键含 Control、Command 或 Option 时，松开对应的修饰键确认。未收到松键事件时，使用 Enter 或点击确认。正向和反向快捷键需分别在 Chrome 设置中配置。
- 首版不支持无痕模式。排序以 Chrome 的 `lastAccessed` 为依据；浏览器恢复会话时不保证精确还原上次退出前的顺序。

面板只保留缩略图卡片，不显示关闭或快捷键设置按钮；改键请前往 `chrome://extensions/shortcuts`。独立小窗口的系统标题栏与关闭按钮无法通过 Chrome 扩展窗口 API 隐藏，位置受操作系统限制。失焦会取消，确认后回到来源窗口。若在小窗口监听器安装之前已松开确认键，仍需 Enter 或点击确认，不会用超时猜测松键。

## 权限与隐私

- `tabs`：读取当前窗口标签的标题、网址和最近激活时间。
- `storage`：在内存会话存储中保存候选标签 ID、会话令牌和缩略图，支持服务工作线程休眠。浏览器退出即清空。
- `scripting`：在已打开的普通网页中补齐内容脚本，修复安装/更新后无预览的问题；不刷新页面、不自动激活后台标签。
- `favicon`：使用 Chrome 本地 favicon 服务显示网站图标。
- `<all_urls>` 主机权限：Chrome 截取已访问网页的可见区域需要此权限。实现仅采集普通 HTTP/HTTPS 页面，不采集无痕、内部页面或文件。缩略图可能包含页面上的私人信息，只保存在本机临时内存中。
- 普通 HTTP/HTTPS 网页上的内容脚本：显示居中浮层、监听切换所需的按键。脚本在隔离环境中运行，不读取页面正文，不记录输入内容。

不设置账户、服务器、遥测或远程图标服务；不保存网页正文或浏览历史数据库；缩略图仅保存在会话内存中（最多 20 张、约 4MB），关闭标签或页面导航时清理，退出浏览器即清空。点击候选只激活现有标签，不重新访问或打开它的 URL。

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

## 品牌资源

标志采用 B「跳格 S」：两段错位的轮廓组成 S，主色为紫罗兰色 `#6355D9`。矢量文件、黑白版、横竖组合、网页图标及使用说明位于 [design/logo/kit](design/logo/kit)。插件已内置 16、24、32、48、128px PNG 图标。
