import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const files = (dir = root) => readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.name.startsWith(".") || e.name === "node_modules" ? []
    : e.isDirectory() ? files(join(dir, e.name)) : [relative(root, join(dir, e.name))]);
const read = (f) => readFileSync(join(root, f), "utf8").replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\//g, "");
// The public pages. The old leftover pages keep their links until they are deleted or kept.
const pages = ["index.html", "404.html", "Experience/experience.html", "Projects/projects.html",
  "General/about.html", "Blog/blog.html"];

// Where a link lands, the way the host serves it: /a/b is a/b.html, a folder is its index.html.
function missing(from, url) {
  if (/^([a-z]+:|\/\/|#|\?)/i.test(url) || url.includes("${")) return false;
  const path = decodeURIComponent(url.split(/[?#]/)[0]);
  const target = path.startsWith("/") ? join(root, path) : join(root, dirname(from), path);
  if (existsSync(target) && statSync(target).isFile()) return false;
  return !existsSync(target + ".html") && !existsSync(join(target, "index.html"));
}

const links = (f) => {
  const text = read(f);
  if (f.endsWith(".css")) return [...text.matchAll(/url\(\s*["']?([^"')]+)/g)].map((m) => m[1]);
  return [...text.matchAll(/\s(?:href|src|poster)="([^"]+)"/g)].map((m) => m[1]);
};

test("no internal link or picture points at something that does not exist", () => {
  const dead = files().filter((f) => /\.(html|css)$/.test(f))
    .flatMap((f) => links(f).filter((url) => missing(f, url)).map((url) => `${f} -> ${url}`));
  for (const post of JSON.parse(read("Blog/posts.json"))) {
    for (const [, name] of JSON.stringify(post).matchAll(/"([^"]+\.(?:png|jpe?g|webp|gif|mp4|webm))"/gi))
      if (!files().some((f) => f.endsWith(name))) dead.push("Blog/posts.json -> " + name);
  }
  assert.deepEqual(dead, []);
});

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
