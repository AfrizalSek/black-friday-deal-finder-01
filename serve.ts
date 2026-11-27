// serve.ts — a tiny static server for local testing only (not part of
// the entry). Serves app/ at http://localhost:8080 so the site can be
// opened in a browser and screenshotted. Usage: node serve.ts [--port N]

import { createReadStream, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("./app", import.meta.url)));
const port = Number(process.argv.find((a) => a.startsWith("--port="))?.split("=")[1] ?? 8080);

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
};

createServer((req, res) => {
  const path = normalize(join(root, decodeURIComponent(new URL(req.url, "http://x").pathname))).replace(/\/$/, "/index.html");
  if (!path.startsWith(root + sep)) { res.writeHead(403); res.end(); return; }
  try {
    statSync(path);
    res.writeHead(200, { "content-type": types[extname(path)] ?? "application/octet-stream" });
    createReadStream(path).pipe(res);
  } catch {
    res.writeHead(404); res.end("not found");
  }
}).listen(port, () => console.log(`DealBeacon test server on http://localhost:${port}`));
