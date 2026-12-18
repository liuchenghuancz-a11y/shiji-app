import Anthropic from "@anthropic-ai/sdk";
import { redis, hashToObj, today, cleanCode, storeReady, sameSecret } from "./_store.js";

const MODEL = "claude-opus-5-5";
const DAILY_DEFAULT = Number(process.env.DAILY_LIMIT || 40); // 每个使用码每天最多几次
const client = new Anthropic(); // 读 Vercel 里设置的 ANTHROPIC_API_KEY

const SYSTEM =
  "你是饮食记录 App「食记」里的营养助手。只输出一个 JSON 值（对象或数组），不要 Markdown、代码块或任何其他文字。" +
  "数字字段一律输出数字，不要带单位。用户没要求别的语言时用简体中文。";

const send = (res, code, body) => res.status(code).json(body);

function firstJSON(text) {
  const t = text.replace(/```(?:json)?/gi, "").trim();
  try { return JSON.parse(t); } catch {}
  const starts = [t.indexOf("{"), t.indexOf("[")].filter((i) => i >= 0);
  if (!starts.length) throw new Error("no json");
  const s = Math.min(...starts);
  const close = t[s] === "{" ? "}" : "]";
  for (let e = t.lastIndexOf(close); e > s; e = t.lastIndexOf(close, e - 1)) {
    try { return JSON.parse(t.slice(s, e + 1)); } catch {}
  }
  throw new Error("bad json");
}

export default async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "只接受 POST" });
  if (!process.env.ANTHROPIC_API_KEY) return send(res, 500, { error: "服务器还没设置 ANTHROPIC_API_KEY" });

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const prompt = String(body.prompt || "").slice(0, 20000);
  if (!prompt) return send(res, 400, { error: "缺少内容" });

  // ---- 使用码检查 ----
  const isOwner = sameSecret(body.code, process.env.ADMIN_KEY);
  const code = cleanCode(body.code);
  let dayKey = null;
  // 简单模式：在环境变量 ACCESS_CODES 里写好使用码（逗号分隔），不需要数据库
  const envCodes = String(process.env.ACCESS_CODES || "").split(",").map(cleanCode).filter(Boolean);
  const isEnvCode = !!code && envCodes.includes(code);
  if (!isOwner && !isEnvCode) {
    if (!code) return send(res, 401, { error: "需要 AI 使用码", reason: "no_code" });
    if (!storeReady()) return send(res, 401, { error: "使用码不对", reason: "bad_code" });
    const [info] = await redis(["HGETALL", "code:" + code]);
    const c = hashToObj(info);
    if (!c.name) return send(res, 401, { error: "使用码不对", reason: "bad_code" });
    if (c.active !== "1") return send(res, 403, { error: "这个使用码已经被关闭", reason: "off" });
    dayKey = `day:${code}:${today()}`;
    const [used] = await redis(["GET", dayKey]);
    const limit = Number(c.limit || DAILY_DEFAULT);
    if (Number(used || 0) >= limit) return send(res, 429, { error: `今天的 ${limit} 次 AI 用完了，明天再来`, reason: "daily" });
  }

  // ---- 组装请求 ----
  const content = [];
  for (const img of (Array.isArray(body.images) ? body.images : []).slice(0, 3)) {
    const m = /^data:(image\/(?:jpeg|png|webp|gif));base64,(.+)$/.exec(String(img));
    if (m) content.push({ type: "image", source: { type: "base64", media_type: m[1], data: m[2] } });
  }
  content.push({ type: "text", text: prompt });
  const tools = body.webSearch ? [{ type: "web_search_20260318", name: "web_search", max_uses: 3 }] : undefined;
  const messages = [{ role: "user", content }];

  try {
    let msg;
    for (let turn = 0; turn < 4; turn++) {
      msg = await client.beta.messages.create({
        model: MODEL,
        max_tokens: 16000,
        system: SYSTEM,
        output_config: { effort: "low" },
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        ...(tools ? { tools } : {}),
        messages,
      });
      if (msg.stop_reason !== "pause_turn") break; // 网上搜索还没搜完就接着跑
      messages.push({ role: "assistant", content: msg.content });
    }
    if (msg.stop_reason === "refusal") return send(res, 422, { error: "AI 没有回答这个请求，换个说法试试" });
    const text = msg.content.filter((b) => b.type === "text").map((b) => b.text).join("");
    let data;
    try { data = firstJSON(text); } catch { return send(res, 502, { error: "AI 回答格式不对，请再试一次" }); }

    if (dayKey) {
      await redis(
        ["INCR", dayKey],
        ["EXPIRE", dayKey, 60 * 60 * 48],
        ["HINCRBY", "code:" + code, "count", 1],
        ["HSET", "code:" + code, "last", String(Date.now())]
      ).catch(() => {});
    }
    return send(res, 200, { data });
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) return send(res, 429, { error: "请求太频繁了，稍等一会儿再试" });
    if (e instanceof Anthropic.AuthenticationError) return send(res, 500, { error: "服务器上的 API 密钥不对" });
    if (e instanceof Anthropic.BadRequestError) return send(res, 400, { error: "请求有问题：" + String(e.message).slice(0, 200) });
    if (e instanceof Anthropic.APIError) return send(res, 502, { error: "AI 服务出错（" + e.status + "），稍后再试" });
    return send(res, 500, { error: "服务器出错：" + String(e?.message || e).slice(0, 200) });
  }
}
