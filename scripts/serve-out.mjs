/* Tiny static server for the exported out/ folder — used to verify the build. */
import http from "http";
import fs from "fs";
import path from "path";

const root = path.resolve(import.meta.dirname, "..", "out");
const port = process.env.PORT || 3000;

const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".txt": "text/plain",
  ".xml": "application/xml",
};

http
  .createServer((req, res) => {
    const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
    let fp = path.join(root, urlPath);
    if (!fp.startsWith(root)) {
      res.writeHead(403);
      return res.end();
    }
    if (fs.existsSync(fp) && fs.statSync(fp).isDirectory()) fp = path.join(fp, "index.html");
    if (!fs.existsSync(fp) && !path.extname(fp)) fp += ".html";
    if (!fs.existsSync(fp)) {
      res.writeHead(404, { "content-type": "text/html" });
      return res.end("<h1>404</h1>");
    }
    res.writeHead(200, { "content-type": mime[path.extname(fp)] || "application/octet-stream" });
    fs.createReadStream(fp).pipe(res);
  })
  .listen(port, "0.0.0.0", () => console.log(`serving out/ on :${port}`));
