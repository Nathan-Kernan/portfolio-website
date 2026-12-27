import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { validatePosts, readingMinutes } from "../Blog/content.js";

const published = JSON.parse(
  readFileSync(new URL("../Blog/posts.json", import.meta.url), "utf8"),
);
const sample = {
  ...published[0],
  date: "2026-10-19",
  slug: "example",
  highlights: ["One highlight"],
};
test("all published articles and media are present", () => {
  const posts = validatePosts(published);
  for (const p of posts) {
    if (!p.cover) {
      for (const suffix of ["", "-dark"])
        assert.ok(
          statSync(
            new URL(
              "../Content/Art/" + p.art + suffix + ".png",
              import.meta.url,
            ),
          ).isFile(),
        );
    }
    for (const image of [p.cover, ...p.sections.map((s) => s.image)].filter(
      Boolean,
    )) {
      for (const file of [image.file, image.darkFile].filter(Boolean)) {
        assert.ok(
          statSync(new URL("../Blog/media/" + file, import.meta.url)).isFile(),
        );
      }
    }
  }
});
test("sorts dates descending, keeping undated project overviews last", () => {
  const overview = { ...sample, slug: "overview", date: undefined };
  const newer = { ...sample, slug: "newer", date: "2026-10-20" };
  assert.deepEqual(validatePosts([overview, sample, newer]), [
    newer,
    sample,
    overview,
  ]);
});
test("reading time includes highlights, headings, and body at 200 words per minute", () => {
  const article = {
    excerpt: "One",
    highlights: ["Two"],
    sections: [{ heading: "Three", paragraphs: ["word ".repeat(197)] }],
  };
  assert.equal(readingMinutes(article), 1);
  article.sections[0].paragraphs.push("Another");
  assert.equal(readingMinutes(article), 2);
});
test("rejects ambiguous links, malformed content, and unsafe media paths", () => {
  assert.throws(() => validatePosts([sample, sample]));
  for (const change of [
    { date: "2026-02-30" },
    { slug: "bad slug" },
    { tags: ["unknown"] },
    { highlights: [42] },
    { sections: [] },
    { cover: { file: "../test.png", alt: "test" } },
    { cover: { file: "test.png", alt: "", darkFile: "night.png" } },
    {
      sections: [
        {
          heading: "Title",
          paragraphs: ["Story"],
          image: { file: "https://example.org/a.jpg", alt: "test" },
        },
      ],
    },
  ]) {
    assert.throws(() => validatePosts([{ ...sample, ...change }]));
  }
});
