# 食记

个人饮食追踪：记录每天吃了什么，统计热量、蛋白质、碳水、脂肪，喝水打卡，还有小橘猫。

- `/` 主版本，`/try/` 体验版（给朋友用）
- `/admin.html` 管理后台：给朋友发 AI 使用码、看谁用过、随时关闭
- `api/ai.js` AI 转发：拿使用码换一次 Claude 调用，API 密钥只放在服务器上
- `api/admin.js` 管理使用码

记录保存在各自手机的浏览器里（体验版可以用备份码换手机）。

## 在 Vercel 上开 AI（一次性设置）

1. 打开 vercel.com，用 GitHub 登录，Add New → Project，导入 `shiji-app` 仓库，先点 Deploy。
2. 项目里 Storage → Create → 选 Upstash Redis（免费档），连到这个项目。
3. Settings → Environment Variables 加两个：
   - `ANTHROPIC_API_KEY`：在 console.anthropic.com 的 API Keys 里新建的密钥
   - `ADMIN_KEY`：自己想一个管理密码（长一点）
   - 可选 `DAILY_LIMIT`：每个使用码每天最多几次，默认 40
4. Deployments → 最新一条 → Redeploy，让设置生效。
5. 打开 `https://<你的项目>.vercel.app/admin.html`，输入管理密码，给朋友生成使用码。

AI 只在 Vercel 的网址上能用，GitHub Pages 的网址没有后台。
