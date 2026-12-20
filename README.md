# 食记

饮食记录网页 App：热量和营养统计、喝水、小橘猫、布拉格超市商品库（含扫条码）、增肌减脂计划、中/英/捷克语。

## 文件结构

```
index.html        页面结构（HTML），按顺序引入下面的 CSS 和 JS
css/              样式，按区域拆分（base、header、meals、water、nav…）
js/vendor/        第三方库（ZXing 条码识别）
js/data/          布拉格超市商品库（本地数据）
js/i18n/          中/英/捷克语词典和翻译
js/core/          公共工具、状态、存储、AI、路由
js/features/      各个功能：今天、记录、喝水、超市、做菜、训练、计划、教程、备份…
js/main.js        启动
admin.html        管理后台：发 AI 使用码、看使用次数（可选，需要 Upstash）
api/ai.js         AI 代理：凭使用码调用 Claude，API Key 只在服务器上
api/admin.js      管理使用码的接口（可选，需要 Upstash）
api/_store.js     Upstash Redis 的小工具
package.json      依赖：@anthropic-ai/sdk
vercel.json       函数超时设置
```

打开网址就能用，不需要注册或登录。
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

## 改代码时注意

- `index.html` 里 `<link>` 和 `<script>` 的顺序就是加载顺序，不要随便调换：
  CSS 后面的规则会覆盖前面的；JS 是普通脚本、共享同一个全局作用域，后面的文件会用到前面文件里定义的东西，`js/main.js` 必须最后加载。
- 不需要构建步骤，Vercel 直接把这些文件当静态文件发出去。
