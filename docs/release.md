# 发布 Switch Tab

Chrome、Edge 和 GitHub 下载使用同一份 Chromium ZIP。PR 和 main 执行 CI。正式发布使用 main 历史中的三段数字版本标签，每段 0–65535，无前导零。

1. 查看 Chrome 已发布和待审版本（下方 status 命令），并在 Edge Partner Center 查看已发布和待审版本。新版本必须高于这些版本。迁移基线为 Chrome 0.3.3.16、Edge 首发 0.3.3，下一版准备为 0.3.4。
2. 在发布 PR 中更新 `extension/manifest.json` 的 version，并运行以下命令同步两个 npm 文件。通过 CI 和审查后合入 main。

   ```sh
   npm version "$(node -p "require('./extension/manifest.json').version")" --allow-same-version --no-git-tag-version
   ```

3. 在已更新的 main 上打标签：

   ```sh
   git switch main
   git pull --ff-only
   tag="v$(node -p "require('./extension/manifest.json').version")"
   git tag "$tag"
   git push origin "$tag"
   ```

Release 提供带版本号的 Chromium ZIP 和固定下载名 switch-tab.zip。两个商店分别下载带版本号的附件，核验 GitHub 记录的 SHA-256、包内版本和文件内容，再提交审核。商店各自决定上架时间。

## 查状态与重试

```sh
gh workflow run release.yml --ref main -f operation=status
gh run list --workflow release.yml
```

若送审失败，先在商店后台确认该版本尚未送审或发布，尤其是在网络超时之后。仅重试失败的渠道，使用原有标签和 Release 附件。例如：

```sh
gh workflow run release.yml --ref v0.3.4 -f operation=retry-chrome
# 或仅重试 Edge
gh workflow run release.yml --ref v0.3.4 -f operation=retry-edge
```

保留已发布的标签和附件。需要更改扩展时发布新版本。

## 仓库变量

- `CWS_PUBLISHER_ID`
- `CWS_ITEM_ID`
- `GCP_WORKLOAD_IDENTITY_PROVIDER`，完整的 projects/编号/locations/global/workloadIdentityPools/池/providers/提供方
- `GCP_SERVICE_ACCOUNT`，服务账号邮箱

Cloud 项目需要启用 Chrome Web Store API、IAM Credentials API、STS API。服务账号须在商店开发者后台关联。WIF provider 限制 GitHub 仓库数字 ID `1457530980` 和 owner ID `60874660`，限制 main 或版本标签，并限制 release.yml 工作流；目标服务账号只授予匹配仓库主体 `roles/iam.workloadIdentityUser`。请求令牌使用 chromewebstore scope。

## Microsoft Edge Add-ons

首次上架需在 [Microsoft Partner Center](https://partner.microsoft.com/dashboard/microsoftedge/overview) 注册 Edge 开发者、创建扩展，上传[最新安装包](https://github.com/redisread/switch-tab/releases/latest/download/switch-tab.zip)，填写商品详情及[隐私说明](privacy.md)的公开链接，然后提交审核。

首次上架后，在 Partner Center 的 Publish API 页面创建 v1.1 凭据。在 GitHub 仓库 Settings → Secrets and variables → Actions 中保存：

- Secret `EDGE_API_KEY`：Publish API 密钥。
- Variable `EDGE_CLIENT_ID`：对应的 Client ID。
- Variable `EDGE_PRODUCT_ID`：扩展在 Partner Center 的 Product ID（GUID）。

Edge 首发通过后，核实公开商店链接，再把 README 中的审核标记换成链接和基于该商品真实版本的徽章。
