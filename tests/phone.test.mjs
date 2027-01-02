// Opens the public pages and one blog post in a real browser at phone widths, light and dark.
// Needs Playwright and its Chromium on the machine (nothing is added to the repo); skipped without them.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { launch, root, serve } from "./browser.mjs";

const post = JSON.parse(readFileSync(join(root, "Blog/posts.json"), "utf8"))[0].slug;
const pages = ["/", "/404", "/Experience/experience", "/Projects/projects", "/General/about", "/Blog/blog",
  "/Blog/blog?post=" + post];
const widths = [320, 360, 412];
const themes = ["light", "dark"];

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
