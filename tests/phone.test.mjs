// Opens the public pages and one blog post in a real browser at phone widths, light and dark.
// Needs Playwright and its Chromium on the machine (nothing is added to the repo); skipped without them.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { readFileSync, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { extname, join, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const post = JSON.parse(readFileSync(join(root, "Blog/posts.json"), "utf8"))[0].slug;
const pages = ["/", "/404", "/Experience/experience", "/Projects/projects", "/General/about", "/Blog/blog",
  "/Blog/blog?post=" + post];
const widths = [320, 360, 412];
const themes = ["light", "dark"];

const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript",
  ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg", ".webp": "image/webp", ".mp4": "video/mp4", ".webm": "video/webm",
  ".pdf": "application/pdf" };

// Serves the repo the way the host does: /a/b is a/b.html, a folder is its index.html.
function serve() {
  const server = createServer((request, response) => {
    const path = join(root, decodeURIComponent(new URL(request.url, "http://local").pathname));
    const file = (path + sep).startsWith(join(root, sep)) &&
      [path, path + ".html", join(path, "index.html")].find((f) => existsSync(f) && statSync(f).isFile());
    if (!file) return response.writeHead(404).end();
    response.writeHead(200, { "Content-Type": types[extname(file).toLowerCase()] ?? "application/octet-stream" });
    response.end(readFileSync(file));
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

async function launch() {
  const found = playwright();
  if (!found) return { why: "no browser test: Playwright is not installed on this machine" };
  try {
    return { browser: await found.chromium.launch() };
  } catch (error) {
    if (!/Executable doesn't exist/.test(error.message)) throw error;
    return { why: "no browser test: Playwright has no Chromium on this machine" };
  }
}

// Links and buttons the browser would announce with no name.
async function unnamed(page) {
  const session = await page.context().newCDPSession(page);
  const { nodes } = await session.send("Accessibility.getFullAXTree");
  const found = [];
  for (const node of nodes) {
    if (node.ignored || !["link", "button"].includes(node.role?.value) || node.name?.value?.trim()) continue;
    const { node: element } = await session.send("DOM.describeNode", { backendNodeId: node.backendDOMNodeId });
    const attributes = (element.attributes ?? []).join(" ");
    found.push(`${node.role.value} with no name: <${element.localName} ${attributes}>`);
  }
  return found;
}

test("every public page fits a phone, runs without script errors and names its links and buttons", async (t) => {
  const { browser, why } = await launch();
  if (!browser) return t.skip(why);
  const server = await serve();
  const origin = "http://127.0.0.1:" + server.address().port;
  const failures = [];
  try {
    for (const theme of themes) {
      for (const width of widths) {
        const context = await browser.newContext({ viewport: { width, height: 800 }, colorScheme: theme });
        // Nothing outside this machine is fetched, so the result does not depend on the network.
        await context.route((url) => url.origin !== origin, (route) => route.fulfill({
          contentType: route.request().resourceType() === "stylesheet" ? "text/css" : "text/javascript",
          body: "",
        }));
        for (const path of pages) {
          const where = `${path} at ${width}px, ${theme}`;
          const page = await context.newPage();
          page.on("pageerror", (error) => failures.push(`${where}: script error: ${error.message}`));
          page.on("console", (message) => {
            if (message.type() === "error") failures.push(`${where}: script error: ${message.text()}`);
          });
          await page.goto(origin + path, { waitUntil: "networkidle" });
          await page.locator("main h1").first().waitFor({ state: "attached", timeout: 5000 })
            .catch(() => failures.push(`${where}: no heading was drawn`));
          // The body too: a page that hides its overflow cuts the content off instead of scrolling.
          const wide = await page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth));
          if (wide > width) failures.push(`${where}: scrolls sideways or is cut off (${wide}px wide)`);
          failures.push(...(await unnamed(page)).map((problem) => `${where}: ${problem}`));
          await page.close();
        }
        await context.close();
      }
    }
  } finally {
    await browser.close();
    server.closeAllConnections();
    server.close();
  }
  assert.deepEqual(failures, []);
});
