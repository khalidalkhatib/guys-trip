import { Redis } from "@upstash/redis";

const NAMES = ["Khalid","Beshr","Yusef","Mohamed","Abood","Mustafa","Fady","Majd"];
const DESTS = ["pc","sb","tp","cb"];
const KEY = "guys-trip-2027:people";

function redis() {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (!url || !token) throw new Error("Database not connected");
  return new Redis({ url, token });
}
const slug = s => String(s).trim().toLowerCase().replace(/[^a-z0-9]+/g, "-");

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  try {
    const db = redis();
    if (req.method === "GET") {
      const all = (await db.hgetall(KEY)) || {};
      const people = Object.values(all).map(v => (typeof v === "string" ? JSON.parse(v) : v));
      return res.status(200).json({ people });
    }
    if (req.method === "POST") {
      const b = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
      const name = NAMES.find(n => n === b.name);
      if (!name) return res.status(400).json({ error: "Unknown name" });
      const days = (Array.isArray(b.days) ? b.days : [])
        .filter(d => /^2027-0[12]-\d{2}$/.test(d)).slice(0, 60);
      const homes = (Array.isArray(b.homes) ? b.homes : [])
        .filter(h => typeof h === "string" && /^[a-zA-Z0-9]{1,8}$/.test(h)).slice(0, 40);
      const rank = (Array.isArray(b.rank) ? b.rank : []).filter(r => DESTS.includes(r)).slice(0, DESTS.length);
      const out = b.out === true;
      const doc = { name, out, days: out ? [] : [...new Set(days)].sort(), homes: [...new Set(homes)], rank: [...new Set(rank)], at: Date.now() };
      await db.hset(KEY, { [slug(name)]: JSON.stringify(doc) });
      return res.status(200).json({ ok: true });
    }
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Method not allowed" });
  } catch (e) {
    return res.status(500).json({ error: String(e.message || e) });
  }
}
