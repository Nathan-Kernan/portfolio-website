import { projects, readingMinutes, validatePosts } from "./content.js";
const main = document.querySelector("main");
const params = new URLSearchParams(location.search);
const currentTag = projects.includes(params.get("tag"))
  ? params.get("tag")
  : "All";
const dateFormat = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

// Keep article text out of HTML, including titles and captions.
function el(tag, cls, ...children) {
  const element = document.createElement(tag);
  if (cls) element.className = cls;
  element.append(...children);
  return element;
}
function link(href, cls, ...children) {
  const a = el("a", cls, ...children);
  a.href = href;
  return a;
}
const filterUrl = (t) =>
  t === "All" ? "blog.html" : "?tag=" + encodeURIComponent(t);
const postUrl = (p) =>
  "?post=" +
  p.slug +
  (currentTag === "All" ? "" : "&tag=" + encodeURIComponent(currentTag));
function tags(p) {
  const list = el("div", "tags");
  for (const t of p.tags) {
    if (list.childElementCount) list.append(" / ");
    list.append(link(filterUrl(t), "", t));
  }
  return list;
}
function info(p, by = false) {
  const date = p.date
    ? dateFormat.format(new Date(p.date))
    : "Project overview";
  return el(
    "div",
    "info",
    (by ? "Nathan Kernan · " : "") + date,
    el("span", "", "·"),
    readingMinutes(p) + " min read",
  );
}
function media(image, cls) {
  const container = el("div", cls);
  for (const file of [image.file, image.darkFile].filter(Boolean)) {
    const img = el(
      "img",
      image.darkFile ? (file === image.file ? "day" : "night") : "",
    );
    img.alt = image.alt;
    img.src = "media/" + file;
    container.append(img);
  }
  return container;
}
function cover(p) {
  if (p.cover) return media(p.cover, "cover custom");
  const art = el("div", "cover banner-" + p.art);
  art.setAttribute("role", "img");
  art.setAttribute("aria-label", p.caption);
  return art;
}
function readMore(p) {
  const a = link(postUrl(p), "cta", "Read More ", el("span", "", "→"));
  a.setAttribute("aria-label", "Read more about " + p.title);
  return a;
}
function article(p, next) {
  const page = el(
    "article",
    "",
    link(
      filterUrl(currentTag),
      "back",
      "← Back to " +
        (currentTag === "All" ? "Dev Blog" : currentTag + " posts"),
    ),
    tags(p),
    el("h1", "", p.title),
    info(p, true),
    cover(p),
  );
  const caption = p.cover
    ? p.cover.caption
    : "Concept illustration · " + p.caption;
  if (caption) page.append(el("small", "", caption));
  const prose = el("div", "prose", el("p", "intro", p.excerpt));
  if (p.highlights)
    prose.append(
      el(
        "section",
        "highlights",
        el("h2", "", "Highlights"),
        el("ul", "", ...p.highlights.map((h) => el("li", "", h))),
      ),
    );
  for (const section of p.sections) {
    prose.append(
      el("h2", "", section.heading),
      ...section.paragraphs.map((s) => el("p", "", s)),
    );
    if (section.image) {
      const figure = el("figure", "", media(section.image, "screenshot"));
      if (section.image.caption)
        figure.append(el("figcaption", "", section.image.caption));
      prose.append(figure);
    }
  }
  if (next !== p)
    prose.append(
      el("h2", "line", "Read next"),
      tags(next),
      el("h3", "", link(postUrl(next), "", next.title)),
    );
  page.append(prose);
  document.title = p.title + " • Nathan Kernan";
  return page;
}
function card(p) {
  return el(
    "div",
    "post",
    link(postUrl(p), "", cover(p)),
    el(
      "section",
      "",
      tags(p),
      el("h3", "", link(postUrl(p), "", p.title)),
      info(p),
      el("p", "", p.excerpt),
      readMore(p),
    ),
  );
}
function listing(posts) {
  const filters = el("div", "filters");
  filters.setAttribute("role", "group");
  filters.setAttribute("aria-label", "Filter by project");
  for (const tag of ["All", ...projects]) {
    const a = link(filterUrl(tag), "", tag);
    if (tag === currentTag) a.setAttribute("aria-current", "true");
    filters.append(a);
  }
  const result = document.createDocumentFragment();
  result.append(
    el("div", "row", el("h1", "", "My ", el("em", "", "Dev Blog")), filters),
  );
  const list = posts.filter(
    (p) => currentTag === "All" || p.tags.includes(currentTag),
  );
  if (!list.length) {
    result.append(el("p", "", "No posts for this project yet."));
    return result;
  }
  // Highlight the newest primary project post ahead of cross-references.
  const primary = list.findIndex((p) => p.tags[0] === currentTag);
  const [p] = list.splice(Math.max(0, primary), 1);
  const label = !p.date
    ? "Featured project"
    : primary > 0
      ? "Featured post"
      : "Latest post";
  const project = currentTag === "All" ? p.tags[0] : currentTag;
  const copy = el(
    "div",
    "copy",
    el("div", "label", label + "  /  " + project),
    el("h2", "", link(postUrl(p), "", p.title)),
    info(p),
    el("p", "", p.excerpt),
    readMore(p),
  );
  result.append(
    el(
      "section",
      p.art === "rampart" && !p.cover ? "feature" : "feature other",
      cover(p),
      copy,
    ),
  );
  if (list.length) {
    const related =
      currentTag !== "All" && list.every((q) => q.tags[0] !== currentTag);
    result.append(
      el("h2", "line", related ? "Related posts" : "Earlier posts"),
      el(
        "div",
        list.length === 1
          ? "grid single"
          : list.length === 4
            ? "grid four"
            : "grid",
        ...list.map(card),
      ),
    );
  }
  result.append(
    el(
      "details",
      "",
      el("summary", "", "How I plan to write weekly updates with Colossus"),
      el(
        "p",
        "",
        "My plan is to run a local AI model on Colossus, my home server, to draft weekly posts from selected project summaries. I’ll check the details and decide what to publish.",
      ),
    ),
  );
  return result;
}
async function load() {
  try {
    const response = await fetch("posts.json");
    if (!response.ok) throw Error("Post request failed: " + response.status);
    const posts = validatePosts(await response.json());
    const index = posts.findIndex((p) => p.slug === params.get("post"));
    main.replaceChildren(
      index < 0
        ? listing(posts)
        : article(posts[index], posts[(index + 1) % posts.length]),
    );
  } catch (error) {
    console.error(error);
    const retry = el("button", "cta", "Try again");
    retry.addEventListener("click", load);
    main.replaceChildren(
      el("p", "load-error", "The devblog couldn’t load."),
      retry,
    );
  }
}
load();
