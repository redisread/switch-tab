# Chrome Web Store 发布

工作流 `.github/workflows/release.yml` 使用 Google Cloud Workload Identity Federation 和服务账号获取短期令牌。

## 使用

合并含 `extension/` 改动的 PR 后，`main` 的推送会自动触发 Chrome Web Store 工作流。它把运行序号追加到源码版本末尾，例如 `0.3.3.42`。同一次运行的重试使用同一版本。工作流先完整验证这个版本，再上传该次验证生成的 ZIP 并提交审核。商店审核通过后自动上架。

日常合并无需打标签。PR 的 CI 校验扩展清单、JavaScript 语法、Node 单元测试和 ZIP。发布流程对实际发布提交执行同样的校验，并使用当次校验生成的 ZIP。浏览器回归在本地按需运行。源码版本仍使用三段数字。Chrome 的每段上限为 65535，包括自动追加的运行序号。手动版本标签发布仍可用，标签必须匹配源码版本，且待发布版本必须高于商店当前版本。Actions 的 `status` 用于查看已发布与待审版本。

并发合并时，GitHub Actions 保留正在运行的发布和最新排队的发布。已有待审或暂存版本时，新的发布运行会停止。等上一版处理完毕，在 Actions 对最新一次因待审而停止的发布选择「Re-run failed jobs」，复用已验证的 ZIP。已提交或已发布的同一版本会跳过，低于商店的版本也会跳过。异步上传超时或 HTTP 错误后先查询状态，再决定是否重跑。提交成功表示已送审，正式上架以商店的已发布版本为准。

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
- Variable `EDGE_PRODUCT_ID`：扩展在 Partner Center 的 Product ID（GUID）。最后设置这一项以开启自动提交。

此后推送到 main 的扩展变更会触发 Microsoft Edge Add-ons 工作流，也可在 Actions 中手动选择 main 运行。CI 用工作流运行序号生成第四段版本号，测试并打包后上传 ZIP，再提交认证。微软审核及上架状态请到 Partner Center 查看。[微软发布 API 文档](https://learn.microsoft.com/en-us/microsoft-edge/extensions/update/api/using-addons-api)
