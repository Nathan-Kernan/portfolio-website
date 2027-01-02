// No page may load a heavy picture: a phone on a slow connection waits for every byte.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const limit = 500 * 1024;
// Pictures that were already over the limit when this test was written. Shrink one, then take it off this list.
const known = [];

const files = (dir = root) => readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.name.startsWith(".") || e.name === "node_modules" ? []
    : e.isDirectory() ? files(join(dir, e.name)) : [relative(root, join(dir, e.name))]);
const read = (f) => readFileSync(join(root, f), "utf8").replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\//g, "");
const picture = /\.(?:png|jpe?g|webp|gif|avif|svg)$/i;

// Every picture a page, a style sheet or the blog's post list names, as a path from the top of the repo.
function used() {
  const found = new Set();
  const add = (from, url) => {
    if (/^([a-z]+:|\/\/|#)/i.test(url) || url.includes("${")) return;
    const path = decodeURIComponent(url.split(/[?#]/)[0]);
    if (!picture.test(path)) return;
    const target = path.startsWith("/") ? join(root, path) : join(root, dirname(from), path);
    if (existsSync(target)) found.add(relative(root, target).split("\\").join("/"));
  };
  for (const f of files().filter((f) => /\.(html|css)$/.test(f))) {
    const text = read(f);
    for (const [, url] of text.matchAll(/url\(\s*["']?([^"')]+)/g)) add(f, url);
    if (f.endsWith(".html")) {
      for (const [, url] of text.matchAll(/\s(?:href|src|poster|content)="([^"]+)"/g)) add(f, url);
      for (const [, set] of text.matchAll(/\ssrcset="([^"]+)"/g))
        for (const part of set.split(",")) add(f, part.trim().split(/\s+/)[0]);
    }
  }
  const all = files().filter((f) => picture.test(f)).map((f) => f.split("\\").join("/"));
  for (const [, name] of readFileSync(join(root, "Blog/posts.json"), "utf8").matchAll(/"([^"]+\.(?:png|jpe?g|webp|gif|avif|svg))"/gi))
    for (const f of all) if (f.endsWith(name.replace(/^(\.\.?\/)+/, ""))) found.add(f);
  return [...found].sort();
}

test("no page uses a picture over 500 KB", () => {
  const pictures = used();
  assert.ok(pictures.length > 10, "the test found the site's pictures");
  const heavy = pictures.filter((f) => statSync(join(root, f)).size > limit);
  assert.deepEqual(heavy.filter((f) => !known.includes(f)).map((f) =>
    `${f} is ${Math.round(statSync(join(root, f)).size / 1024)} KB`), []);
  assert.deepEqual(known.filter((f) => !heavy.includes(f)), [], "now light enough: take it off the known list");
});

test("the contact page's photos are light and carry no location", () => {
  const photos = used().filter((f) => f.startsWith("Content/Contact/"));
  assert.equal(photos.length, 6);
  let total = 0;
  for (const f of photos) {
    const bytes = readFileSync(join(root, f));
    total += bytes.length;
    // Camera and location details sit in an Exif block; a cleaned photo has none.
    assert.equal(bytes.includes(Buffer.from("Exif\0\0")), false, f + " still carries camera or location data");
  }
  assert.ok(total < 1.5 * 1024 * 1024, `the six photos weigh ${Math.round(total / 1024)} KB together`);
});
