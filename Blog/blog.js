const BLOG_TAGS = [
  "All",
  "Rampart",
  "Undercroft",
  "Everstead",
  "Warforged",
  "Agent OS",
];

const BLOG_POSTS = [
  {
    date: "Dec 20, 2026",
    title: "Getting Rampart Ready for Browser, Mobile, and Steam",
    tags: ["Rampart", "Undercroft"],
    art: "rampart",
    headings: ["Why start with a castle?", "Where you\u2019ll be able to play"],
    caption: "Rampart castle above a river at sunset",
    slug: "rampart",
    excerpt:
      "Building a free castle-defense game on my custom C++20 engine to validate Undercroft end-to-end before Everstead.",
    body: [
      "Rampart is the first game I am building on the Undercroft engine. Keeping the scope focused on a tight castle-defense loop lets me prove rendering, audio, input, and packaging end-to-end.",
      "My goal is to make Rampart playable right here on my portfolio website via WebAssembly, alongside free releases on Google Play and Steam.",
    ],
  },
  {
    date: "Dec 13, 2026",
    title: "Designing a PR-Gated Weekly AI Devlog with Agent OS",
    tags: ["Agent OS"],
    art: "agentos",
    headings: [
      "Why my portfolio falls behind",
      "How I plan to review each draft",
    ],
    caption: "Agent OS terminal in a server room",
    slug: "weekly-devlog",
    excerpt:
      "How I am setting up my homelab AI control plane to summarize each week of merged PRs into a reviewed blog post.",
    body: [
      "Most of my 2026 software projects live in private repositories, which makes it easy for my public portfolio to fall behind my actual work.",
      "The solution is a weekly automation that reads merged PR summaries, filters out private implementation details, and opens a Pull Request against this website so I can review every word before it goes live.",
    ],
  },
  {
    date: "Dec 6, 2026",
    title: "Why Everstead Comes Before Warforged on My Game Roadmap",
    tags: ["Everstead", "Warforged"],
    art: "everstead",
    headings: [
      "Two different kinds of RPG",
      "Why I\u2019m starting with Everstead",
    ],
    caption: "A cabin in the Everstead woods",
    slug: "everstead",
    excerpt:
      "Comparing a solo-MMO third-person fantasy life-sim against a fixed-camera narrative ARPG as a solo developer.",
    body: [
      "Everstead is my dream third-person fantasy life-sim RPG, while Warforged is a more narrative-driven Diablo-style ARPG.",
      "Putting Everstead right after Rampart keeps motivation high and lets me ship a focused Steam Early Access slice before tackling Warforged’s full story arc.",
    ],
  },
  {
    date: "Nov 29, 2026",
    title: "Hard 60 FPS and Asset Provenance in the Undercroft Engine",
    tags: ["Undercroft"],
    art: "undercroft",
    headings: ["What I want from the engine", "Tracking every asset"],
    caption: "Undercroft wireframe landscape",
    slug: "undercroft",
    excerpt:
      "Building a lean C++20 engine with a deterministic 60 Hz loop, ImGui visual editor, and clean asset tracking.",
    body: [
      "Undercroft is built around three pillars: hard 60 FPS on modest hardware, sharp visual clarity, and no perceptible load screens.",
      "Inside the editor, I am also designing Undercroft Studio workflows that keep every asset cleanly documented and Steam-ready.",
    ],
  },
  {
    title: "Warforged and the case for fixed heroes",
    tags: ["Warforged"],
    art: "warforged",
    slug: "warforged",
    caption: "A sword beneath an eclipse in the mountains",
    excerpt:
      "Warforged is a planned action RPG for Steam. The idea is to put you in the shoes of heroes whose stories are already in motion.",
    headings: ["Who are you playing?", "Where it fits on the roadmap"],
    body: [
      "The plan for Warforged is to give you a fixed cast of playable heroes. With a known protagonist, I can write encounters around that hero’s history. Imagine how a fight might change if the hero knows the person on the other side.",
      "The plan is a fixed-camera action RPG built on Undercroft. Rampart comes first, followed by Everstead. That gives me time to develop the engine before taking on the full story of Warforged.",
    ],
  },
];

const main = document.querySelector("main");
const params = new URLSearchParams(location.search);
const currentTag = BLOG_TAGS.find((tag) => tag === params.get("tag")) || "All";
const filterUrl = (t) =>
  t === "All" ? "blog.html" : "?tag=" + encodeURIComponent(t);
const pic = (i) =>
  '<div role="img" aria-label="' +
  BLOG_POSTS[i].caption +
  '" class="cover banner-' +
  BLOG_POSTS[i].art +
  '"></div>';
const link = (i) =>
  "?post=" +
  BLOG_POSTS[i].slug +
  (currentTag === "All" ? "" : "&tag=" + encodeURIComponent(currentTag));
const tags = (p) =>
  '<div class="tags">' +
  p.tags
    .map((t) => '<a href="' + filterUrl(t) + '">' + t + "</a>")
    .join(" / ") +
  "</div>";
const info = (p, by = false) =>
  "<div class=info>" +
  (by ? "Nathan Kernan · " : "") +
  (p.date ?? "Project overview") +
  " <span>·</span> 1 min read</div>";
const button = (i) =>
  '<a class=cta href="' +
  link(i) +
  '" aria-label="Read more about ' +
  BLOG_POSTS[i].title +
  '">Read More <span>→</span></a>';

function render() {
  let i = BLOG_POSTS.findIndex((post) => post.slug === params.get("post")),
    p = BLOG_POSTS[i];
  if (p) {
    let next = (i + 1) % BLOG_POSTS.length;
    main.innerHTML = `<article><a class=back href="${filterUrl(currentTag)}">← Back to ${currentTag === "All" ? "Dev Blog" : currentTag + " posts"}</a>${tags(p)}<h1>${p.title}</h1>${info(p, true)}${pic(i)}<small>Concept illustration · ${BLOG_POSTS[i].caption}</small><div class=prose><p class=intro>${p.excerpt}</p>${p.body.map((s, k) => "<h2>" + p.headings[k] + "</h2><p>" + s + "</p>").join("")}<h2 class=line>Read next</h2>${tags(BLOG_POSTS[next])}<h3><a href="${link(next)}">${BLOG_POSTS[next].title} →</a></h3></div></article>`;
    document.title = p.title + " • Nathan Kernan";
  } else {
    let list = BLOG_POSTS.map((p, i) => i).filter(
      (i) => currentTag === "All" || BLOG_POSTS[i].tags.includes(currentTag),
    );
    // Prefer a post about the selected project over newer cross-references.
    const primary = list.findIndex((j) => BLOG_POSTS[j].tags[0] === currentTag);
    i = list.splice(Math.max(0, primary), 1)[0];
    const related =
      currentTag !== "All" &&
      list.every((j) => BLOG_POSTS[j].tags[0] !== currentTag);
    p = BLOG_POSTS[i];
    main.innerHTML = `<div class=row><h1>My <em>Dev Blog</em></h1><div class=filters role=group aria-label="Filter by project">${BLOG_TAGS.map((t) => '<a href="' + filterUrl(t) + '"' + (t === currentTag ? ' aria-current="true"' : "") + ">" + t + "</a>").join("")}</div></div>
 <section class="feature ${p.art === "rampart" ? "" : "other"}">${pic(i)}<div class=copy><div class=label>${!p.date ? "Featured project" : primary > 0 ? "Featured post" : "Latest post"} &nbsp; / &nbsp; ${currentTag === "All" ? p.tags[0] : currentTag}</div><h2><a href="${link(i)}">${p.title}</a></h2>${info(p)}<p>${p.excerpt}</p>${button(i)}</div></section>
 ${
   list.length
     ? `<h2 class=line>${related ? "Related posts" : "Earlier posts"}</h2><div class="grid ${list.length === 1 ? "single" : list.length === 4 ? "four" : ""}">` +
       list
         .map((j) => {
           let q = BLOG_POSTS[j];
           return `<div class=post><a href="${link(j)}">${pic(j)}</a><section>${tags(q)}<h3><a href="${link(j)}">${q.title}</a></h3>${info(q)}<p>${q.excerpt}</p>${button(j)}</section></div>`;
         })
         .join("") +
       "</div>"
     : ""
 }
 <details><summary>How I plan to write weekly updates with Colossus</summary><p>My plan is to run a local AI model on Colossus, my home server, to draft weekly posts from selected project summaries. I’ll check the details and decide what to publish.</p></details>`;
    document.title = "Dev Blog • Nathan Kernan";
  }
}
render();
