import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (f) => readFileSync(new URL("../" + f, import.meta.url), "utf8").replace(/<!--[\s\S]*?-->/g, "");
// The public pages. The old leftover pages are waiting on a delete-or-keep decision.
const pages = ["index.html", "404.html", "Experience/experience.html", "Projects/projects.html",
  "General/about.html", "Blog/blog.html"];

test("every page has one main and one h1", () => {
  for (const page of pages) {
    const html = read(page);
    assert.equal(html.match(/<main\b/g)?.length, 1, page + " main");
    // The blog page's h1 is drawn by blog.js: one for the list, one for a post.
    if (page !== "Blog/blog.html") assert.equal(html.match(/<h1\b/g)?.length, 1, page + " h1");
  }
});

test("pictures open and close with the keyboard", () => {
  const html = read("Experience/experience.html");
  assert.doesNotMatch(html, /<img[^>]*onclick/);
  assert.match(html, /<button type="button" class="cert-open"[^>]*><img /);
  assert.match(html, /<dialog id="cert-modal"/);
  assert.match(html, /<button type="button" class="cert-modal-close" aria-label="Close">/);
  assert.match(read("Experience/script.js"), /showModal\(\)/);
});

test("every page turns motion off on request", () => {
  assert.match(read("theme.css"), /prefers-reduced-motion: reduce/);
  for (const page of pages) assert.match(read(page), /theme\.css/, page);
  assert.match(read("loops.js"), /prefers-reduced-motion: reduce/);
});
