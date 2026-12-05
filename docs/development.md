# 开发与验证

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

设计见 [docs/design.md](design.md)，验收范围见 [docs/testing.md](testing.md)。
