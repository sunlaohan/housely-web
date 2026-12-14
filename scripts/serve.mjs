import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, isAbsolute, relative, resolve } from "node:path";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    host: { type: "string", default: "127.0.0.1" },
    port: { type: "string", default: "4174" },
  },
});
const root = fileURLToPath(new URL(`../${positionals[0] ?? "site"}/`, import.meta.url));
const port = Number(values.port);
const types = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ttf": "font/ttf",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

async function fileInfo(file) {
  const info = await stat(file).catch((error) => {
    if (error.code === "ENOENT" || error.code === "ENOTDIR") return null;
    throw error;
  });
  return info?.isFile() ? info : null;
}

function plain(response, status, message, headers = {}) {
  response.writeHead(status, { "Content-Type": "text/plain; charset=utf-8", ...headers });
  response.end(message);
}

const server = createServer(async (request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return plain(response, 405, "Method not allowed", { Allow: "GET, HEAD" });
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
  } catch {
    return plain(response, 400, "Invalid URL");
  }

  const requestedFile = resolve(root, "." + pathname);
  const pathFromRoot = relative(root, requestedFile);
  if (pathFromRoot.startsWith("..") || isAbsolute(pathFromRoot) || pathname.includes("\0")) {
    return plain(response, 400, "Invalid path");
  }

  try {
    let file = extname(pathname) ? requestedFile : resolve(requestedFile, "index.html");
    let info = await fileInfo(file);
    let status = 200;
    const notFound = /^\/(?:en\/)?404(?:\.html)?\/?$/.test(pathname);
    if (!info || notFound) {
      if (pathname.startsWith("/assets/")) return plain(response, 404, "Asset not found");
      status = 404;
      file = resolve(root, pathname.startsWith("/en/") ? "en/404.html" : "404.html");
      info = await fileInfo(file);
      if (!info) return plain(response, 404, "Page not found");
    }

    response.writeHead(status, {
      "Cache-Control": "no-cache",
      "Content-Length": info.size,
      "Content-Type": types[extname(file)] ?? "application/octet-stream",
    });
    if (request.method === "HEAD") return response.end();
    await pipeline(createReadStream(file), response);
  } catch (error) {
    if (!response.headersSent) plain(response, 500, "Could not read the requested page");
    if (error.code !== "ERR_STREAM_PREMATURE_CLOSE") console.error(error);
  }
});

await stat(root);
server.listen(port, values.host, () => {
  const host = values.host.includes(":") ? `[${values.host}]` : values.host;
  console.log(`Margin Journal is running at http://${host}:${server.address().port}/`);
});
