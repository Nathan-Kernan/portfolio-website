import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const read = (f) => readFileSync(join(root, f), "utf8").replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\//g, "");
// The public pages. The old leftover pages keep their links until they are deleted or kept.
const pages = ["index.html", "404.html", "Experience/experience.html", "Projects/projects.html",
  "General/about.html", "Blog/blog.html"];

const links = (f) => {
  const text = read(f);
  if (f.endsWith(".css")) return [...text.matchAll(/url\(\s*["']?([^"')]+)/g)].map((m) => m[1]);
  return [...text.matchAll(/\s(?:href|src|poster)="([^"]+)"/g)].map((m) => m[1]);
};

test("no internal link ends in .html", () => {
  const long = pages.flatMap((f) => links(f).filter((url) => !/^[a-z]+:/i.test(url) && /\.html([?#]|$)/.test(url))
    .map((url) => `${f} -> ${url}`));
  assert.deepEqual(long, []);
  assert.doesNotMatch(read("Blog/blog.js"), /\.html/);
});

test("wording: the blog is the Dev Blog, and no 'as an Software Engineer'", () => {
  for (const page of pages) {
    assert.doesNotMatch(read(page), /as an Software|My Blog|r[eé]sum[é]|résum/i, page);
    if (page !== "404.html") assert.match(read(page), />Dev Blog<\/a>/, page);
  }
});
