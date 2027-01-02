// Shared by the browser tests: a local copy of the site and a real browser, when the machine has one.
// Needs Playwright and its Chromium on the machine (nothing is added to the repo).
import { execSync } from "node:child_process";
import { readFileSync, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { extname, join, sep } from "node:path";
import { fileURLToPath } from "node:url";

export const root = fileURLToPath(new URL("..", import.meta.url));

const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript",
  ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg", ".webp": "image/webp", ".mp4": "video/mp4", ".webm": "video/webm",
  ".pdf": "application/pdf" };

// Serves the repo the way the host does: /a/b is a/b.html, a folder is its index.html.
// headers go out with every file; extra maps a made-up path (with its extension) to its text.
export function serve({ headers = {}, extra = {} } = {}) {
  const server = createServer((request, response) => {
    const name = decodeURIComponent(new URL(request.url, "http://local").pathname);
    const made = [name, name + ".html"].find((n) => n in extra);
    const path = join(root, name);
    const file = !made && (path + sep).startsWith(join(root, sep)) &&
      [path, path + ".html", join(path, "index.html")].find((f) => existsSync(f) && statSync(f).isFile());
    if (!made && !file) return response.writeHead(404, headers).end();
    response.writeHead(200, { ...headers,
      "Content-Type": types[extname(made ?? file).toLowerCase()] ?? "application/octet-stream" });
    response.end(made ? extra[made] : readFileSync(file));
  });
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve(server)));
}

// Playwright from wherever the machine has it: found from here, or installed globally.
function playwright() {
  const require = createRequire(import.meta.url);
  try {
    return require("playwright");
  } catch {
    try {
      const global = execSync("npm root -g", { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
      return require(join(global, "playwright"));
    } catch {
      return null;
    }
  }
}

// { browser }, or { why } when this machine cannot run a browser test.
export async function launch() {
  const found = playwright();
  if (!found) return { why: "no browser test: Playwright is not installed on this machine" };
  try {
    return { browser: await found.chromium.launch() };
  } catch (error) {
    if (!/Executable doesn't exist/.test(error.message)) throw error;
    return { why: "no browser test: Playwright has no Chromium on this machine" };
  }
}
