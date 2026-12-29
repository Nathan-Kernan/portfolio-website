export const projects = [
  "Rampart",
  "Undercroft",
  "Everstead",
  "Warforged",
  "Agent OS",
];
const covers = projects.map((name) => name.toLowerCase().replaceAll(" ", ""));
const text = (value) => typeof value === "string" && value.trim().length > 0;
const texts = (list) =>
  Array.isArray(list) && list.length > 0 && list.every(text);
const filename = (value) =>
  text(value) && /^[a-zA-Z0-9_-]+\.(?:png|jpe?g|webp|gif|avif)$/i.test(value);
function media(image) {
  return (
    image &&
    filename(image.file) &&
    text(image.alt) &&
    (image.caption === undefined || text(image.caption)) &&
    (image.darkFile === undefined || filename(image.darkFile))
  );
}
function validDate(date) {
  if (!text(date) || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const d = new Date(date);
  return Number.isFinite(d.valueOf()) && d.toISOString().startsWith(date);
}

export function validatePosts(posts) {
  if (!Array.isArray(posts) || !posts.length)
    throw Error("Expected a nonempty post list");
  const seen = new Set();
  for (const [i, p] of posts.entries()) {
    const check = (ok, field) => {
      if (!ok) throw Error("Post " + (i + 1) + ": invalid " + field);
    };
    check(
      text(p?.slug) &&
        /^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug) &&
        !seen.has(p.slug),
      "or duplicate slug",
    );
    seen.add(p.slug);
    check(text(p.title) && text(p.excerpt), "title or excerpt");
    check(p.date === undefined || validDate(p.date), "date");
    check(
      texts(p.tags) &&
        p.tags.every((t) => projects.includes(t)) &&
        new Set(p.tags).size === p.tags.length,
      "tags",
    );
    check(
      p.cover === undefined
        ? covers.includes(p.art) && text(p.caption)
        : media(p.cover),
      "cover",
    );
    check(p.highlights === undefined || texts(p.highlights), "highlights");
    check(
      Array.isArray(p.sections) &&
        p.sections.length > 0 &&
        p.sections.every(
          (s) =>
            text(s?.heading) &&
            texts(s.paragraphs) &&
            (s.image === undefined || media(s.image)),
        ),
      "sections",
    );
  }
  return [...posts].sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
}

export function readingMinutes(post) {
  const words = [
    post.excerpt,
    ...(post.highlights ?? []),
    ...post.sections.flatMap((s) => [s.heading, ...s.paragraphs]),
  ]
    .join(" ")
    .trim()
    .split(/\s+/);
  return Math.max(1, Math.ceil(words.length / 200));
}
