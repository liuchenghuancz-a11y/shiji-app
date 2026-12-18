# 食记

饮食记录网页 App：热量和营养统计、喝水、小橘猫、布拉格超市商品库（含扫条码）、增肌减脂计划、中/英/捷克语。

## 文件结构

```
index.html        整个 App（单文件，HTML + CSS + JS 都在里面）
admin.html        管理后台：发 AI 使用码、看使用次数（可选，需要 Upstash）
api/ai.js         AI 代理：凭使用码调用 Claude，API Key 只在服务器上
api/admin.js      管理使用码的接口（可选，需要 Upstash）
api/_store.js     Upstash Redis 的小工具
package.json      依赖：@anthropic-ai/sdk
vercel.json       函数超时设置
```

记录保存在每个人自己的浏览器里（localStorage），用「我的」里的备份码可以换手机。
不配置 AI 也能用：手动记录、扫条码、超市商品库、计划都不需要 AI。

## 环境变量（Vercel → Settings → Environment Variables）

| 名字 | 必填 | 说明 |
|---|---|---|
| `ANTHROPIC_API_KEY` | 用 AI 时必填 | 在 console.anthropic.com 新建的 API Key |
| `ACCESS_CODES` | 用 AI 时必填 | 允许用 AI 的使用码，逗号分隔，例如 `TT2026,XIAOWANG` |
| `ADMIN_KEY` | 可选 | 你自己的管理密码；填在 App 的使用码栏里也能用 AI |
| `DAILY_LIMIT` | 可选 | 每个后台发的使用码每天最多几次，默认 40 |
| `KV_REST_API_URL` / `KV_REST_API_TOKEN` | 可选 | 在 Vercel 里添加 Upstash Redis 后自动生成；有了它才能用 admin.html 和每日次数限制 |

## 部署到 Vercel

1. vercel.com 用 GitHub 登录 → Add New → Project → 选这个仓库 → Deploy。
2. Settings → Environment Variables 加上 `ANTHROPIC_API_KEY` 和 `ACCESS_CODES`。
3. Deployments → 最新一条 → Redeploy。
4. 打开 `https://<项目名>.vercel.app`，在「我的 → AI 使用码」填一个 `ACCESS_CODES` 里的码。

想用管理后台：在 Storage 里加 Upstash Redis、设置 `ADMIN_KEY`、Redeploy，然后打开 `/admin.html`。
