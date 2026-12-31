import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const read = (f) => readFileSync(join(root, f), "utf8");
const files = (dir = root) => readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.name.startsWith(".") || e.name === "node_modules" ? []
    : e.isDirectory() ? files(join(dir, e.name)) : [relative(root, join(dir, e.name))]);
// Pages search engines should not list: the error page and the old leftovers.
// A new page belongs in sitemap.xml unless it is added here.
const notPublic = ["404.html", "General/contact.html", "General/placeholder.html",
  "Projects/Games/clickerGame.html", "Templates/template.html"];
// The short address the host serves a page at.
const address = (f) => "https://nathankernan.com/" + f.replace(/(^|\/)index\.html$/, "$1").replace(/\.html$/, "");

test("the site map lists exactly the public pages", () => {
  const listed = [...read("sitemap.xml").matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]);
  const expected = files().filter((f) => f.endsWith(".html") && !notPublic.includes(f)).map(address);
  assert.deepEqual(listed.sort(), expected.sort());
});

test("a page's canonical address is the one in the site map", () => {
  for (const f of files().filter((f) => f.endsWith(".html"))) {
    const canonical = read(f).match(/<link rel="canonical" href="([^"]*)"/)?.[1];
    if (!canonical) continue;
    assert.ok(!notPublic.includes(f), f + " has a canonical address but is listed as not public");
    assert.equal(canonical, address(f), f);
  }
});

test("robots.txt allows everything and names the site map", () => {
  const lines = read("robots.txt").split(/\r?\n/).filter(Boolean);
  assert.deepEqual(lines, ["User-agent: *", "Allow: /", "Sitemap: https://nathankernan.com/sitemap.xml"]);
});
