// Opens every page of the site in a real browser with exactly the policy line _headers sends,
// and fails on a file the policy blocks, a file that does not load, or a script error.
// Needs Playwright and its Chromium on the machine (nothing is added to the repo); skipped without them.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { launch, root, serve } from "./browser.mjs";

const name = "Content-Security-Policy";
const policy = readFileSync(join(root, "_headers"), "utf8").match(/^ {2}Content-Security-Policy: (.+)$/m)[1];

// Every .html file in the repo, as the address the host gives it.
const htmlFiles = (dir = root) => readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.name.startsWith(".") || e.name === "node_modules" ? []
    : e.isDirectory() ? htmlFiles(join(dir, e.name))
      : e.name.endsWith(".html") ? [relative(root, join(dir, e.name))] : []);
const address = (file) => "/" + file.split(sep).join("/").replace(/(^|\/)index\.html$|\.html$/, "");
const post = JSON.parse(readFileSync(join(root, "Blog/posts.json"), "utf8"))[0].slug;
const pages = [...htmlFiles().map(address).sort(), "/Blog/blog?post=" + post];

// A page that breaks the policy three ways and has one script error, to prove the check sees each.
const broken = {
  "/broken-on-purpose.html": `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>Broken</title>
<link rel="stylesheet" href="https://example.invalid/outside.css">
<script src="/broken-on-purpose.js"></script>
<script>document.title = "inline script ran";</script>
</head><body><main><h1 style="color: red">Broken on purpose</h1></main></body></html>`,
  "/broken-on-purpose.js": `throw new Error("broken on purpose");`,
};

// What goes wrong when one page is opened: blocked files, files that do not load, script errors.
async function problems(context, origin, path, act) {
  const found = [];
  const page = await context.newPage();
  await page.exposeFunction("policyBlocked", (what) => found.push("blocked by the policy: " + what));
  page.on("pageerror", (error) => found.push("script error: " + error.message));
  page.on("console", (message) => {
    // The browser also prints each blocked file; those are already counted above.
    if (message.type() === "error" && !message.text().includes("Content Security Policy")) found.push("script error: " + message.text());
  });
  page.on("response", (response) => {
    if (response.status() >= 400) found.push(`does not load (${response.status()}): ${response.url()}`);
  });
  page.on("requestfailed", (request) => {
    const why = request.failure()?.errorText ?? "";
    // A clip stopped part way by the browser is not a failure; a blocked file is reported above.
    if (!/ERR_ABORTED|BLOCKED_BY_CSP/i.test(why)) found.push(`does not load (${why}): ${request.url()}`);
  });
  await page.goto(origin + path, { waitUntil: "networkidle" });
  // To the bottom and back, so pictures that wait until they are on screen load too.
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 600) {
      scrollTo(0, y);
      await new Promise((done) => setTimeout(done, 20));
    }
  });
  await page.waitForLoadState("networkidle");
  if (act) await act(page, found);
  await page.close();
  return found.map((problem) => `${path}: ${problem}`);
}

async function withSite(t, run) {
  const { browser, why } = await launch();
  if (!browser) return t.skip(why);
  const server = await serve({ headers: { [name]: policy }, extra: broken });
  const origin = "http://127.0.0.1:" + server.address().port;
  try {
    for (const theme of ["light", "dark"]) {
      const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: theme });
      // Reports each blocked file by what was blocked and which rule blocked it.
      await context.addInitScript(() => addEventListener("securitypolicyviolation", (event) =>
        window.policyBlocked(`${event.blockedURI} (${event.effectiveDirective})`)));
      // Nothing outside this machine is fetched, so the result does not depend on the network.
      await context.route((url) => url.origin !== origin, (route) => route.abort());
      await run(context, origin, theme);
      await context.close();
    }
  } finally {
    await browser.close();
    server.closeAllConnections();
    server.close();
  }
}

test("the policy allows this site's own files only", () => {
  const rules = Object.fromEntries(policy.split("; ").map((rule) => [rule.split(" ")[0], rule.split(" ").slice(1)]));
  for (const kind of ["default-src", "script-src", "style-src", "img-src", "font-src"]) {
    assert.deepEqual(rules[kind], ["'self'"], kind);
  }
  assert.doesNotMatch(policy, /unsafe|data:|https?:|\*/);
});

test("every page loads and runs under the policy in _headers", async (t) => {
  assert.ok(pages.length >= 10, "pages found: " + pages.length);
  const failures = [];
  await withSite(t, async (context, origin, theme) => {
    for (const path of pages) {
      const act = path.endsWith("/clickerGame") && (async (page, found) => {
        // The click handler lives in the script file now: a click still counts.
        await page.getByRole("button", { name: "Click Me!" }).click();
        const score = await page.locator("#score").textContent();
        if (score !== "1") found.push("the click did not count: score " + score);
      });
      failures.push(...(await problems(context, origin, path, act)).map((problem) => `${theme}: ${problem}`));
    }
  });
  assert.deepEqual(failures, []);
});

test("a page broken on purpose is caught", async (t) => {
  await withSite(t, async (context, origin) => {
    const found = (await problems(context, origin, "/broken-on-purpose")).join("\n");
    assert.match(found, /blocked by the policy: https:\/\/example\.invalid\/outside\.css \(style-src-elem\)/);
    assert.match(found, /blocked by the policy: inline \(script-src-elem\)/);
    assert.match(found, /blocked by the policy: inline \(style-src-attr\)/);
    assert.match(found, /script error: broken on purpose/);
  });
});
