import { redis, hashToObj, today, cleanCode, storeReady, sameSecret } from "./_store.js";

const send = (res, code, body) => res.status(code).json(body);
const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // 去掉了容易看错的 0 O 1 I
const newCode = () => {
  const b = new Uint8Array(6);
  crypto.getRandomValues(b);
  return [...b].map((x) => ALPHA[x % ALPHA.length]).join("");
};

export default async function handler(req, res) {
  if (!process.env.ADMIN_KEY) return send(res, 500, { error: "服务器还没设置 ADMIN_KEY" });
  if (!sameSecret(req.headers["x-admin-key"], process.env.ADMIN_KEY)) return send(res, 401, { error: "管理密码不对" });
  if (!storeReady()) return send(res, 500, { error: "服务器还没连上 Upstash Redis" });

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const action = req.method === "GET" ? "list" : body.action;
  const code = cleanCode(body.code);

  if (action === "list") {
    const [codes] = await redis(["SMEMBERS", "codes"]);
    const d = today();
    const cmds = [];
    for (const c of codes) cmds.push(["HGETALL", "code:" + c], ["GET", `day:${c}:${d}`]);
    const out = cmds.length ? await redis(...cmds) : [];
    const list = codes.map((c, i) => {
      const h = hashToObj(out[i * 2]);
      return {
        code: c,
        name: h.name || "",
        active: h.active === "1",
        count: Number(h.count || 0),
        today: Number(out[i * 2 + 1] || 0),
        limit: Number(h.limit || process.env.DAILY_LIMIT || 40),
        created: Number(h.created || 0),
        last: Number(h.last || 0),
      };
    });
    list.sort((a, b) => b.last - a.last || b.created - a.created);
    return send(res, 200, { list });
  }

  if (action === "create") {
    const name = String(body.name || "").trim().slice(0, 30);
    if (!name) return send(res, 400, { error: "写一下这是给谁的" });
    let c = newCode();
    for (let i = 0; i < 5; i++) {
      const [exists] = await redis(["EXISTS", "code:" + c]);
      if (!exists) break;
      c = newCode();
    }
    const limit = Math.max(1, Math.min(500, Number(body.limit) || Number(process.env.DAILY_LIMIT || 40)));
    await redis(
      ["HSET", "code:" + c, "name", name, "active", "1", "count", "0", "created", String(Date.now()), "limit", String(limit)],
      ["SADD", "codes", c]
    );
    return send(res, 200, { code: c });
  }

  if (!code) return send(res, 400, { error: "缺少使用码" });
  const [exists] = await redis(["EXISTS", "code:" + code]);
  if (!exists) return send(res, 404, { error: "没有这个使用码" });

  if (action === "toggle") {
    await redis(["HSET", "code:" + code, "active", body.active ? "1" : "0"]);
    return send(res, 200, { ok: true });
  }
  if (action === "limit") {
    const limit = Math.max(1, Math.min(500, Number(body.limit) || 40));
    await redis(["HSET", "code:" + code, "limit", String(limit)]);
    return send(res, 200, { ok: true });
  }
  if (action === "delete") {
    await redis(["DEL", "code:" + code], ["SREM", "codes", code]);
    return send(res, 200, { ok: true });
  }
  return send(res, 400, { error: "不认识的操作" });
}
