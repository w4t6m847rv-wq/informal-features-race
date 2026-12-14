// Informal Features Race: tiny server with no dependencies.
// Serves the game (/), the live leaderboard (/board) and a small JSON API.
// Results are kept in memory only: they reset when the server restarts or sleeps.
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
const PIN = process.env.TEACHER_PIN || "rwac";
const PUB = path.join(__dirname, "public");
const MAX_PLAYERS = 200;

let players = new Map(); // id -> {id, name, found, total, score, fixes, secs, done, updated}

function send(res, code, body, type = "application/json") {
  res.writeHead(code, { "Content-Type": type, "Cache-Control": "no-store" });
  res.end(type === "application/json" ? JSON.stringify(body) : body);
}

function readJson(req) {
  return new Promise(resolve => {
    let data = "";
    req.on("data", c => { data += c; if (data.length > 5000) req.destroy(); });
    req.on("end", () => { try { resolve(JSON.parse(data || "{}")); } catch { resolve(null); } });
  });
}

const int = (v, lo, hi) => { v = parseInt(v, 10); return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : 0; };
const clean = s => String(s || "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 30);

function ranking() {
  return [...players.values()].sort((a, b) =>
    (b.done - a.done) ||
    (a.done ? (b.score - a.score) || (a.secs - b.secs) : (b.found - a.found) || (b.score - a.score))
  );
}

const pages = { "/": "index.html", "/board": "board.html" };

http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  const p = url.pathname;

  if (req.method === "GET" && pages[p]) {
    fs.readFile(path.join(PUB, pages[p]), (err, buf) =>
      err ? send(res, 500, "Error", "text/plain") : send(res, 200, buf, "text/html; charset=utf-8"));
    return;
  }
  if (req.method === "GET" && p === "/api/results") return send(res, 200, { players: ranking() });

  if (req.method === "POST" && p === "/api/progress") {
    const b = await readJson(req);
    if (!b || !b.id || !clean(b.name)) return send(res, 400, { ok: false });
    const id = String(b.id).slice(0, 40);
    if (!players.has(id) && players.size >= MAX_PLAYERS) return send(res, 429, { ok: false });
    const prev = players.get(id);
    if (prev && prev.done) return send(res, 200, { ok: true }); // finished results are final
    players.set(id, {
      id, name: clean(b.name),
      found: int(b.found, 0, 100), total: int(b.total, 1, 100),
      score: int(b.score, -9999, 9999), fixes: int(b.fixes, 0, 100),
      secs: int(b.secs, 0, 99999), done: !!b.done, updated: Date.now()
    });
    return send(res, 200, { ok: true });
  }

  if (req.method === "POST" && p === "/api/reset") {
    const b = await readJson(req);
    if (!b || String(b.pin) !== PIN) return send(res, 403, { ok: false });
    players = new Map();
    return send(res, 200, { ok: true });
  }

  if (p === "/healthz") return send(res, 200, "ok", "text/plain");
  send(res, 404, "Not found", "text/plain");
}).listen(PORT, () => console.log("Informal race running on port " + PORT));
