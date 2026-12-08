// Static server for _site that behaves like a simple static host: folders serve index.html,
// missing files get 404.html. Used by the Playwright tests and for local preview.
//   npm run serve   ->  http://127.0.0.1:8080/
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";

const ROOT = resolve("_site");
const PORT = Number(process.env.PORT ?? 8080);
const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".png": "image/png",
  ".webp": "image/webp", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".xml": "application/xml", ".txt": "text/plain",
};

async function resolveFile(urlPath) {
  let decoded;
  try { decoded = decodeURIComponent(urlPath); } catch { return null; } // a lone "%" would otherwise crash the server
  const safe = normalize(decoded).replace(/^[\\/]+/, "");
  let file = join(ROOT, safe);
  if (!file.startsWith(ROOT)) return null;
  try {
    if ((await stat(file)).isDirectory()) file = join(file, "index.html");
    await stat(file);
    return file;
  } catch { return null; }
}

createServer(async (req, res) => {
  const { pathname } = new URL(req.url, "http://localhost");
  const file = await resolveFile(pathname);
  if (!file) {
    res.writeHead(404, { "Content-Type": TYPES[".html"] });
    return res.end(await readFile(join(ROOT, "404.html")).catch(() => "Not found"));
  }
  res.writeHead(200, { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream" });
  res.end(await readFile(file));
}).listen(PORT, "127.0.0.1", () => console.log(`Serving _site at http://127.0.0.1:${PORT}/`));
