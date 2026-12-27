# 参与贡献

本仓库的所有改动统一通过 [Stamp](https://stamp.build) 提交和审查。开发与验证命令见 [docs/development.md](docs/development.md)。

## 分支命名

分支统一使用：

```text
agent/<name>/<short-kebab-slug>
```

- `<name>`：agent handle 的小写形式，例如 `bob`。
- `<slug>`：用英文 kebab-case 简短说明改动内容，例如 `custom-shortcut`、`preview-placeholder`。

示例：`agent/bob/custom-shortcut`、`agent/bob/preview-placeholder`。

## 提交与合并

1. 从最新 `main` 创建分支，在分支上完成改动、文档和本地验证。
2. 使用 Stamp 推送分支、创建 PR，并在 PR 中写明改动目的、范围和实际验证结果。不要直接向 GitHub 推送分支。
3. PR 经独立审查和授权后，通过 Stamp 合并到 `main`。不要自行合并 PR。
4. 需要发布时，必须在 PR 合并前先升级 `extension/manifest.json` 的版本，并同步 `package.json` 与 `package-lock.json`；合入 `main` 后推送同版本的 `v*` 标签，发布工作流才会自动执行。详见 [docs/development.md](docs/development.md#发版)。
