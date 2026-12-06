// Petit serveur local qui imite Vercel (adresses sans .html, page 404).
import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../dist");
const PORT = +process.env.PORT || 4321;
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8", ".xml": "application/xml", ".webmanifest": "application/manifest+json" };

async function tryFile(p) { try { const st = await fs.stat(p); return st.isFile() ? p : null; } catch { return null; } }
http.createServer(async (req, res) => {
  const u = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (u.endsWith(".html") && u !== "/404.html") { res.writeHead(308, { Location: u.replace(/(index)?\.html$/, "") || "/" }); return res.end(); }
  const base = path.join(DIST, path.normalize(u).replace(/^(\.\.[/\\])+/, ""));
  const file = (await tryFile(base)) || (await tryFile(base + ".html")) || (await tryFile(path.join(base, "index.html")));
  if (!file) { res.writeHead(404, { "Content-Type": TYPES[".html"] }); return res.end(await fs.readFile(path.join(DIST, "404.html"))); }
  res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-cache" });
  res.end(await fs.readFile(file));
}).listen(PORT, () => console.log(`Internport en local : http://localhost:${PORT}`));
