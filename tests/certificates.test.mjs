import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const file = (f) => new URL("../" + f, import.meta.url);
const read = (f) => readFileSync(file(f), "utf8").replace(/<!--[\s\S]*?-->/g, "");

// Course names as printed on each certificate, where the file name spells them differently.
const printed = {
  "Learning Csharp": "Learning C#",
  "Mainframe The Complete COBOL Course From Beginner To Expert": "Mainframe: The Complete COBOL Course From Beginner To Expert",
  "GitHub Essential Training 1 The Basics": "GitHub Essential Training: 1 The Basics",
  "Getting Started with Technology - Think Like an Engineer": "Getting Started with Technology: Think Like an Engineer",
  "Tech Career Skills Effective Technical Communication": "Tech Career Skills: Effective Technical Communication",
  "Mastering the Fundamentals of Math": "Master the Fundamentals of Math",
  "Python for NonProgrammers": "Python for Non-Programmers",
  "Intro to Enterprise Computing": "Introduction to Enterprise Computing",
};

// Width and height from a JPEG's frame header.
function size(path) {
  const data = readFileSync(file(path));
  for (let i = 2; i < data.length; i += 2 + data.readUInt16BE(i + 2))
    if (data[i + 1] >= 0xc0 && data[i + 1] <= 0xc3) return [data.readUInt16BE(i + 7), data.readUInt16BE(i + 5)];
  throw Error("no size in " + path);
}

test("every certificate picture names its course, has its real size and loads lazily", () => {
  const pictures = [...read("Experience/experience.html").matchAll(/<img\b[^>]*src="\.\.\/(Content\/Certificates\/[^"]+)"[^>]*>/g)];
  assert.equal(pictures.length, 24);
  for (const [tag, src] of pictures) {
    const attr = (name) => tag.match(new RegExp(` ${name}="([^"]*)"`))?.[1];
    const name = src.split("/").pop().replace(/\.jpg$/, "");
    assert.equal(attr("alt"), "Certificate: " + (printed[name] ?? name), src);
    assert.deepEqual([Number(attr("width")), Number(attr("height"))], size(src), src);
    assert.equal(attr("loading"), "lazy", src);
  }
});

// A heading may go at most one level deeper than the one before it, starting from h1.
function noSkips(levels, where) {
  let last = 0;
  for (const level of levels) {
    assert.ok(level <= last + 1, `${where}: h${level} follows ${last ? "h" + last : "no heading"}`);
    last = level;
  }
}

test("no public page skips a heading level", () => {
  for (const page of ["index.html", "404.html", "Experience/experience.html", "Projects/projects.html", "General/about.html"])
    noSkips([...read(page).matchAll(/<h([1-6])\b/g)].map((m) => Number(m[1])), page);
});

// The blog page is drawn by blog.js, so draw each of its views into a stand-in document.
test("no blog view skips a heading level", async () => {
  const posts = JSON.parse(read("Blog/posts.json"));
  const el = (tag) => ({ tag, children: [], childElementCount: 0, setAttribute() {}, addEventListener() {},
    append(...more) { this.children.push(...more); this.childElementCount = this.children.length; } });
  const levels = (node) => typeof node !== "object" ? []
    : [...(/^h[1-6]$/.test(node.tag) ? [Number(node.tag[1])] : []), ...node.children.flatMap(levels)];
  const views = ["", ...posts.map((p) => "?post=" + p.slug), ...posts.flatMap((p) => p.tags.map((t) => "?tag=" + encodeURIComponent(t)))];
  for (const [i, search] of [...new Set(views)].entries()) {
    const shown = await new Promise((resolve) => {
      globalThis.location = { search };
      globalThis.document = { createElement: el, createDocumentFragment: () => el("fragment"),
        querySelector: () => ({ replaceChildren: (...nodes) => resolve(nodes) }) };
      globalThis.fetch = async () => ({ ok: true, json: async () => posts });
      import(file("Blog/blog.js").href + "?view=" + i);
    });
    const found = shown.flatMap(levels);
    assert.ok(found.length, "no heading drawn for " + search);
    noSkips(found, "blog " + (search || "list"));
  }
});
