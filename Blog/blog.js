const BLOG_TAGS = [
  'All',
  'Rampart',
  'Undercroft',
  'Everstead',
  'Warforged',
  'Agent OS',
  'DiscForge',
  'Career',
  'Education'
];

const BLOG_POSTS = [
  {
    date: 'Dec 20, 2026',
    title: 'Getting Rampart Ready for Browser, Mobile, and Steam',
    tags: ['Rampart', 'Undercroft'],
    icon: 'fa-solid fa-chess-rook',
    gradient: 'linear-gradient(135deg, #1d4ed8, #0f172a)',
    excerpt:
      'Building a free castle-defense game on my custom C++20 engine to validate Undercroft end-to-end before Everstead.',
    body: [
      'Rampart is the first game I am building on the Undercroft engine. Keeping the scope focused on a tight castle-defense loop lets me prove rendering, audio, input, and packaging end-to-end.',
      'My goal is to make Rampart playable right here on my portfolio website via WebAssembly, alongside free releases on Google Play and Steam.'
    ]
  },
  {
    date: 'Dec 13, 2026',
    title: 'Designing a PR-Gated Weekly AI Devlog with Agent OS',
    tags: ['Agent OS'],
    icon: 'fa-solid fa-robot',
    gradient: 'linear-gradient(135deg, #2563eb, #1e1b4b)',
    excerpt:
      'How I am setting up my homelab AI control plane to summarize each week of merged PRs into a reviewed blog post.',
    body: [
      'Most of my 2026 software projects live in private repositories, which makes it easy for my public portfolio to fall behind my actual work.',
      'The solution is a weekly automation that reads merged PR summaries, filters out private implementation details, and opens a Pull Request against this website so I can review every word before it goes live.'
    ]
  },
  {
    date: 'Dec 6, 2026',
    title: 'Why Everstead Comes Before Warforged on My Game Roadmap',
    tags: ['Everstead', 'Warforged'],
    icon: 'fa-solid fa-tree',
    gradient: 'linear-gradient(135deg, #0f766e, #1e3a5f)',
    excerpt:
      'Comparing a solo-MMO third-person fantasy life-sim against a fixed-camera narrative ARPG as a solo developer.',
    body: [
      'Everstead is my dream third-person fantasy life-sim RPG, while Warforged is a more narrative-driven Diablo-style ARPG.',
      'Putting Everstead right after Rampart keeps motivation high and lets me ship a focused Steam Early Access slice before tackling Warforged’s full story arc.'
    ]
  },
  {
    date: 'Nov 29, 2026',
    title: 'Hard 60 FPS and Asset Provenance in the Undercroft Engine',
    tags: ['Undercroft'],
    icon: 'fa-solid fa-gears',
    gradient: 'linear-gradient(135deg, #0369a1, #1e293b)',
    excerpt:
      'Building a lean C++20 engine with a deterministic 60 Hz loop, ImGui visual editor, and clean asset tracking.',
    body: [
      'Undercroft is built around three pillars: hard 60 FPS on modest hardware, sharp visual clarity, and no perceptible load screens.',
      'Inside the editor, I am also designing Undercroft Studio workflows that keep every asset cleanly documented and Steam-ready.'
    ]
  },
  {
    date: 'Nov 22, 2026',
    title: 'Automating Optical Disc Archiving with DiscForge',
    tags: ['DiscForge'],
    icon: 'fa-solid fa-compact-disc',
    gradient: 'linear-gradient(135deg, #334155, #0f172a)',
    excerpt:
      'A Windows tray app and Python background pipeline for ripping, chunked encoding, subtitle OCR, and resource-aware publishing.',
    body: [
      'DiscForge automates optical disc archiving with FastAPI workers, FFmpeg chunked encoding, and a resource guard daemon that pauses heavy jobs automatically whenever I launch a game.'
    ]
  },
  {
    date: 'Aug 1, 2025',
    title: 'How I Became a Software Engineer',
    tags: ['Career'],
    image: '../Content/Studying.jpeg',
    imageAlt: 'Studying software engineering',
    excerpt:
      "I was given the opportunity to become a Software Engineer after 10 years of pursuing it. I didn't have a degree or any work experience in the field — but what I did slowly set myself up for success.",
    body: [
      "I was given the opportunity to become a Software Engineer after 10 years of pursuing it. I didn't have a degree or any work experience in the field.",
      'By staying consistent with self-study, building practical projects, and taking every chance to learn inside the company, I earned my Software Engineer role at Fiserv.'
    ]
  },
  {
    date: 'Aug 1, 2025',
    title: 'Getting a Degree When It Feels Impossible',
    tags: ['Education'],
    image: '../Content/Back_To_Basics.jpeg',
    imageAlt: 'Back to basics studying',
    excerpt:
      'I had almost written off ever being someone to get a degree. Then I got a job that would pay for my education and a school that lets me study and test on my own time.',
    body: [
      'I had almost written off ever being someone to get a degree. It felt like something for people smarter or wealthier than me.',
      'Finding employer tuition support alongside a flexible B.S. in Computer Science program turned it into a realistic step-by-step goal alongside full-time engineering work.'
    ]
  }
];

function getInitialTag() {
  const params = new URLSearchParams(window.location.search);
  const requested = params.get('tag');
  if (requested && BLOG_TAGS.includes(requested)) {
    return requested;
  }
  return 'All';
}

let activeTag = getInitialTag();

function setTag(tag) {
  activeTag = tag;
  const url = new URL(window.location.href);
  if (tag === 'All') {
    url.searchParams.delete('tag');
  } else {
    url.searchParams.set('tag', tag);
  }
  window.history.replaceState({}, '', url);
  renderBlog();
}

function renderBlog() {
  const bar = document.getElementById('tag-filter-bar');
  const grid = document.getElementById('blog-grid');

  bar.innerHTML = BLOG_TAGS.map((tag) => {
    const activeClass = tag === activeTag ? ' active' : '';
    return `<button type="button" class="tag-pill${activeClass}" data-tag="${tag}"># ${tag}</button>`;
  }).join('');

  bar.querySelectorAll('.tag-pill').forEach((btn) => {
    btn.addEventListener('click', () => setTag(btn.dataset.tag));
  });

  const filtered = activeTag === 'All'
    ? BLOG_POSTS
    : BLOG_POSTS.filter((post) => post.tags.includes(activeTag));

  grid.innerHTML = filtered.map((post) => {
    const index = BLOG_POSTS.indexOf(post);
    const media = post.image
      ? `<img src="${post.image}" alt="${post.imageAlt || post.title}">`
      : `<div class="blog-thumb" style="background: ${post.gradient};"><i class="${post.icon}"></i></div>`;

    const tagsHtml = post.tags
      .map((tag) => `<button type="button" class="blog-tag-chip" data-tag="${tag}">#${tag}</button>`)
      .join('');

    return `
      <article class="blog-post">
        <div class="date-badge">${post.date}</div>
        ${media}
        <div class="blog-tags-row">${tagsHtml}</div>
        <h3>${post.title}</h3>
        <p>${post.excerpt}</p>
        <button type="button" class="read-more-btn" data-index="${index}">Read More</button>
      </article>
    `;
  }).join('');

  grid.querySelectorAll('.blog-tag-chip').forEach((chip) => {
    chip.addEventListener('click', () => setTag(chip.dataset.tag));
  });

  grid.querySelectorAll('.read-more-btn').forEach((btn) => {
    btn.addEventListener('click', () => openModal(Number(btn.dataset.index)));
  });
}

let lastFocusedElement = null;

function openModal(index) {
  const post = BLOG_POSTS[index];
  if (!post) return;

  lastFocusedElement = document.activeElement;
  const modal = document.getElementById('blog-modal');
  const closeBtn = document.getElementById('blog-modal-close');
  document.getElementById('blog-modal-meta').textContent =
    `${post.date} · ${post.tags.map((t) => `#${t}`).join(' ')}`;
  document.getElementById('blog-modal-title').textContent = post.title;
  document.getElementById('blog-modal-body').innerHTML = post.body
    .map((paragraph) => `<p>${paragraph}</p>`)
    .join('');

  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  closeBtn.focus();
}

function closeModal() {
  const modal = document.getElementById('blog-modal');
  if (!modal.classList.contains('open')) return;
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
    lastFocusedElement.focus();
  }
  lastFocusedElement = null;
}

function trapModalFocus(event) {
  const modal = document.getElementById('blog-modal');
  if (!modal.classList.contains('open') || event.key !== 'Tab') return;

  const focusable = modal.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );
  if (focusable.length === 0) return;

  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey) {
    if (document.activeElement === first || !modal.contains(document.activeElement)) {
      event.preventDefault();
      last.focus();
    }
  } else if (document.activeElement === last || !modal.contains(document.activeElement)) {
    event.preventDefault();
    first.focus();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const modal = document.getElementById('blog-modal');
  document.getElementById('blog-modal-close').addEventListener('click', closeModal);
  modal.addEventListener('click', (event) => {
    if (event.target === modal) closeModal();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeModal();
    trapModalFocus(event);
  });
  renderBlog();
});
