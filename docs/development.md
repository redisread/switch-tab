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

设计见 [docs/design.md](design.md)，验收范围见 [docs/testing.md](testing.md)，分支与 PR 规范见 [CONTRIBUTING.md](../CONTRIBUTING.md)。

## 发版

1. **准备版本。** 确认新版本高于 Chrome 和 Edge 已发布及待审的版本。首次按标签发布的 `0.3.4` 已完成升版，发布前先确认 Edge 首发 `0.3.3` 已通过审核。以后升版时，在 PR 中修改 `extension/manifest.json` 的 `version`，再用 `npm version 0.3.5 --no-git-tag-version` 同步 npm 文件（将 `0.3.5` 换成实际版本）。
2. **合并并打标签。** PR 通过检查并合入 main 后，在仓库根目录运行：

   ```sh
   git switch main
   git pull --ff-only
   tag="v$(node -p "require('./extension/manifest.json').version")"
   git tag "$tag"
   git push origin "$tag"
   ```

3. **查看结果。** 推送标签后，[发布工作流](https://github.com/redisread/switch-tab/actions/workflows/release.yml) 会将同一个 ZIP 发布到 GitHub Releases，并分别提交 Chrome 和 Edge 审核。Tabbit 沿用 Chrome 渠道。
4. **单独重试。** 若某个商店提交失败，先在该商店后台确认这版尚未送审或发布，再用原标签重试。例如 `gh workflow run release.yml --ref v0.3.4 -f operation=retry-edge`。Chrome 使用 `retry-chrome`。详见[发布说明](release.md)。
