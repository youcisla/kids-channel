// studio_server.mjs — static server for the Tiny Encounters studio renderer.
// Serves kids-channel/ at "/", maps "/core" and "/node_modules" to the explainer-video engine
// checkout so scenes can import the engine runtime unchanged.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const KIDS_ROOT = path.resolve(__dirname, "..");
export const ENGINE_ROOT = path.resolve(KIDS_ROOT, "..", "engine");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".ttf": "font/ttf",
  ".woff2": "font/woff2",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".wav": "audio/wav",
  ".mp3": "audio/mpeg",
};

function resolveFile(pathname) {
  const rel = decodeURIComponent(pathname);
  if (rel.startsWith("/core/") || rel === "/core") {
    return path.join(ENGINE_ROOT, rel.slice(1));
  }
  if (rel.startsWith("/node_modules/")) {
    return path.join(ENGINE_ROOT, rel.slice(1));
  }
  const p = path.resolve(KIDS_ROOT, "." + rel);
  if (!p.startsWith(KIDS_ROOT)) return null;
  return p;
}

export function startStudioServer(port = 0, host = "127.0.0.1") {
  return new Promise((resolve, reject) => {
    const srv = http.createServer((req, res) => {
      try {
        const u = new URL(req.url, "http://localhost");
        let file = resolveFile(u.pathname);
        if (!file) {
          res.writeHead(403);
          return res.end("forbidden");
        }
        if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
        if (!fs.existsSync(file)) {
          res.writeHead(404);
          return res.end("not found: " + u.pathname);
        }
        const ext = path.extname(file).toLowerCase();
        res.writeHead(200, {
          "Content-Type": MIME[ext] || "application/octet-stream",
          "Cache-Control": "no-store",
          "Access-Control-Allow-Origin": "*",
        });
        fs.createReadStream(file).pipe(res);
      } catch (e) {
        res.writeHead(500);
        res.end(String(e));
      }
    });
    srv.on("error", reject);
    srv.listen(port, host, () => resolve({ server: srv, port: srv.address().port, baseUrl: `http://${host}:${srv.address().port}` }));
  });
}

if (process.argv[1] && process.argv[1].endsWith("studio_server.mjs")) {
  const port = Number(process.argv[2] || 4179);
  startStudioServer(port).then(({ baseUrl }) => console.log("studio server:", baseUrl));
}
