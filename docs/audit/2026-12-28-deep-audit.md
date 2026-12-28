# Deep audit of the portfolio site, 2026-12-28

Read-only audit of nathankernan.com and nathankernan.dev. **No site code is changed by this pull request.**

- Head checked: `main` at `553e250`. Live pages read on 2026-12-28 and equal to `main`, apart from the host's
  email masking and its statistics script (W10).
- It follows the short audit of 2026-12-27 (colossus-infra #514, items P01 to P09) and does not repeat it.
  Where an item here builds on one of those, it says so.
- Open pull request read: #3 (blog content moved to a data file). The Rampart release plan read: rampart PR #16.
- **Seen** means read in the code or on the live page. **Measured** means run against the live site in a headless
  browser at a phone size (390 px wide) and a desktop size (1280 px wide), in both colour themes.
- This file sits in a public repository, and the host serves every file in it (W14). It holds nothing private.

Nothing below invents experience, projects, numbers or quotes. Where the site needs a fact only Nathan has, it is a
question in part 6.

## Summary

The site is tidy, loads without errors, and fits a phone with no sideways scrolling. Its problem is not polish. A
hiring manager can tell who Nathan is, but cannot **check** anything: every project is unfinished, private and
shown with a drawing, and the pages that should back up the home page (Experience, the résumé) describe a
different, more junior person than the home page does.

The five changes that would help most are W01 to W04 and W07. For the game, the site needs little and is close:
the plan's build is small and needs no special headers. One decision is cheap today and costly later: which of the
two domains is the main one (W08).

## 1. The ten-second test

What a hiring manager sees first on a phone (measured, first screen of the home page):

1. A dark bar with the name, a Light/Dark switch and five links.
2. "Welcome!", "I'm Nathan Kernan," and "Software Engineer", three headings that carry one fact.
3. One sentence: works in financial services at Fiserv, builds a C++20 game engine, indie games and AI tools.
4. Three buttons: Let's Talk, Projects, Dev Blog. The photo starts below the first screen.

| Question | Answer in ten seconds? |
|---|---|
| Who is this? | **Yes.** Name, title and employer are on the first screen. |
| What can they do? | **Partly.** "C++20 game engine" is a strong, specific claim. Nothing on the first screen, or behind it, lets the visitor check it. |
| What should I look at? | **No.** "Projects" leads to five cards. None has a screenshot, a video, a playable build or code. Each links only to a two-paragraph post about plans. |
| Are they studying, and what do they want? | **No.** The degree is on the About page only, with no end date. No page says what kind of role Nathan wants, or when. |

Strong portfolios in 2026 lead with one piece of finished or running work the visitor can try or watch within one
tap, say plainly what the person wants, and keep everything else short. This site leads with a greeting and ends
every path at a plan.

What already works and should be kept: the plain first sentence, the consistent look, the theme switch, the honest
"planned" wording added on Dec 27, the working not-found page, and a home page with no layout faults on a phone.

## 2. Ranked findings

Severity is about the site's two jobs: being taken seriously by a hiring manager, then hosting the game.
"Work" is a rough size for a builder once Nathan's answers are in: S under an hour, M a few hours, L a day or more.

### High

| ID | What is wrong | Evidence | Smallest fix | Work |
|---|---|---|---|---|
| W01 | **Nothing can be checked.** All five projects are private and unfinished, and each is shown with a concept drawing. The GitHub link leads to a profile whose public repositories are this site, the profile page and a COBOL repository due to be deleted. A visitor has to take every claim on trust. | Seen: `Projects/projects.html` has five cards, each with one link, to the blog. `Blog/blog.js:131` labels each picture "Concept illustration". Repository list on 2026-12-28: three public, twelve private. No page links to a repository, a build, a video or a real screenshot. | Give each project Nathan wants to be judged on **one real piece of evidence that exists today**: a screenshot or short clip of the game and the editor running, measured facts from the repository's own records, or a code sample he is willing to publish. Remove or shrink the cards that have nothing yet (see Q2). | M, after Q2 |
| W02 | **The first screen says neither what Nathan wants nor that he is finishing a degree.** The largest heading is "Welcome!". The browser tab and any search result read "My Portfolio". | Seen: `index.html:6` title, `index.html:32-34` headings. The degree appears only in `General/about.html` as "Nov 2024 - Present". | One headline that states the role and the strongest fact, one line with the degree and its end date, and a page title "Nathan Kernan, Software Engineer". See the picture linked from the pull request, and Q1. | S |
| W03 | **The Experience page and the résumé contradict the home page.** Home leads with C++20, Python and FastAPI. The Experience page's skills table lists none of them: it is headed "Mainframe-Oriented Developer Toolkit", rates COBOL and SQL "Intermediate" and five tools "Beginner" with red dots, and rates VS Code "Advanced". The résumé names no programming language at all, lists soft skills only, has no projects and gives the degree with no date. | Seen: `Experience/experience.html`, stack section (the three tables) and the first card, "Web Development", which is template text. Résumé text extracted from the live PDF: no language, framework or project named. | One skills list that matches the projects shown, without self-ratings. Replace the "Web Development" card. Nathan refreshes the résumé so it names the same tools and projects as the site (Q3). | S for the page, résumé is Nathan's |
| W04 | **Counters and mission text that cannot be backed up.** "10+ Projects Completed", "5+ Industries Covered", "3+ Years of Experience" sit above a projects page that lists five projects, none complete. The paragraph beside them ("My mission is to deliver innovative and user-friendly solutions that empower businesses and individuals") is the kind of text reviewers skip. Both appear twice, on Home and About, each time with the same photo. | Seen: `index.html:103-122`, `General/about.html`. The earlier audit could not confirm the numbers either. | Remove the counters, or replace them with facts Nathan confirms (Q4). Replace the mission paragraph with two plain sentences about what he builds and why. Show the block once. | S |

### Medium

| ID | What is wrong | Evidence | Smallest fix | Work |
|---|---|---|---|---|
| W05 | **The blog reads as five announcements.** Every post is two paragraphs about a plan, and "1 min read" is written into the code for all of them. Four of five are dated within one month (the date question is P03). | Seen: `Blog/blog.js:9-97` and `:118`. PR #3 moves the same text to a data file and computes the reading time; it adds no content. | Do not add more plan posts. One post with something measured or shown (a frame-rate log, an editor screenshot, a bug and its fix) is worth more than the five. Until then, call the section "Notes" or fold the posts into the project cards. | M, needs Nathan's material |
| W06 | **Twenty-four course certificates fill most of the Experience page.** Most are short video-course completions. Together they outweigh the work itself and signal "beginner". They are also the heaviest thing on the page. | Seen and measured: 24 images, about 1.7 MB of the page's 2.1 MB, each 1,000 px wide and shown at 118 px. Alternative text is "COBOL Certificate 1" and so on. | Keep a short text list of the few that matter to the role (Q3), each with its name and issuer, and drop the picture wall. | S |
| W07 | **A shared link shows nothing, and search has little to go on.** No page has a description, a preview title or image, or an address marked as the main one. There is no site icon. Titles are "My Portfolio", "Experience", "My Projects", "My Blog", "About Me". There is no site map. | Measured on every page: no `description`, `og:` or `twitter:` tags, no `canonical`, no icon link; `/favicon.ico` and `/sitemap.xml` return 404. The standard phone test scored search 83 on Home, failing "meta description". | About eight lines in each page's head, one 1200 by 630 preview picture, an icon made from the castle mark already in the header, and a small site map. | S |
| W08 | **Two domains serve the same pages and neither points to the other.** Search engines see two copies. For the game it is worse: a browser keeps saved progress per domain, so a player who saves on one and returns on the other finds nothing. | Measured: both domains return the same bytes with status 200; no redirect between them, no `canonical`. The release plan names nathankernan.dev. | Nathan picks the main domain (Q5). The other redirects to it at the host, and pages name the main one as canonical. **Do this before the first public build.** | S, at the host |
| W09 | **The blog exists only inside JavaScript.** Every post has the address `blog?post=…`. A link-preview fetcher or a visitor without JavaScript gets an empty page titled "My Blog". | Seen: `Blog/blog.html` has an empty `<main>`; posts are built by `Blog/blog.js`. PR #3 keeps this and adds a "please enable JavaScript" line. | When the first real post exists (W05), give each post its own plain page. A small build step from PR #3's data file would do it. Not worth doing for the current five. | M, wait |
| W10 | **The site counts visitors, and the records say it does not.** The host adds its statistics script to every page. It sets no cookie. The legal review of 2026-12-23 recorded "no form, analytics or embed", and the Rampart plan's privacy advice is to collect nothing. | Measured: every page loads `static.cloudflareinsights.com/beacon.min.js` and posts timing data to `/cdn-cgi/rum`; the script is not in the repository, it is added at the host. No cookies were set. | Nathan decides (Q6): turn it off in the host's dashboard, or keep it and say so in one line on a privacy page. Either way, correct the legal review's row. | S |
| W11 | **Slow first picture on a phone.** In the standard phone test the home page's largest element appears after 5.0 s. | Measured (Lighthouse, phone profile): performance 80, largest paint 5.0 s, page weight 1.0 MB. The portrait is 3255 by 2400 px and 610 KB, shown at 300 px. The icon font is 295 KB from another server for about a dozen icons, and it blocks drawing. | Resize the portrait to about 700 px wide. Replace the icon font with the few icons drawn inline, which also closes P06's outside-script point. | S |
| W12 | **Leftover files are live.** Old pages nobody links to still open: `/General/contact` (40 MB of photos, P07), `/General/placeholder`, `/Projects/Games/clickerGame`, `/Templates/template`. So do `AGENTS.md`, `CLAUDE.md`, `README.md` and the licence text. About 30 MB of unused stock photos sit under `Content/`, one carrying its photographer's name in its data. This audit file will be served too once merged. | Measured: each address returns 200. Seen: no page references `Content/Back_To_Basics.jpeg`, `Coworkers_Congradulating.jpeg`, `Studying.jpeg`, `HTML_CSS_Code.jpeg` or `Content/Projects/*`. Builds on P05, P07 and P08. | Move the site into one folder and publish only that folder, or delete the unused pages and photos. Do it before the game arrives, so build by-products are never published by accident. | S to M |

### Low

| ID | What is wrong | Evidence | Smallest fix | Work |
|---|---|---|---|---|
| W13 | **Accessibility gaps.** Automated score is 96, so the base is sound. The gaps: five pages have no main region; Home has four top-level headings; certificate pictures open only with a mouse click and close only with a click; link targets in the blog's tag rows are 17 px tall; animations ignore the "reduce motion" setting. | Measured with axe on every page: `landmark-one-main`, `heading-order`, `scrollable-region-focusable` (serious, Experience). Seen: `onclick` on `<img>` in `Experience/experience.html`; no `prefers-reduced-motion` rule in any stylesheet. | Wrap each page's content in `<main>`, one `h1` per page, and make the certificate list plain text (W06 removes the click problem). | S |
| W14 | **Missing safety headers.** Beyond P06: the .com domain sends no instruction to always use HTTPS (the .dev domain gets this from its ending). There is no policy on framing or on device features. The certificate viewer's inline click handlers would block a strict content policy. | Measured: response headers on both domains have `nosniff` and a referrer policy only. | One `_headers` file, written together with the game's caching rules in part 4. | S |
| W15 | **Every menu click takes an extra hop.** Links end in `.html`; the host answers each with a redirect to the address without it. | Measured: `/Experience/experience.html` returns 308 to `/Experience/experience`. | Link to the short addresses. Low value; fold into W02's edit. | S |
| W16 | **The résumé names a past employer's client.** | Seen: live résumé PDF, the Five Nines entry. | Nathan confirms that is fine to publish, or rewords it (Q3). The phone numbers from P01 are gone from the current file; the copies in history are still P01's open decision. | Nathan |
| W17 | **The site and the release plan disagree on where Rampart will be.** The site says "Web & Steam" and "Google Play and Steam". The plan's first release is Nathan's own site and itch.io. The plan also lists "name chosen and checked" as still to do, while the site already uses the name. | Seen: `index.html:138-143`, `Projects/projects.html`, `Blog/blog.js:12`; rampart PR #16, checklist steps 8 and 11. | Say only what is decided: "free, in your browser". Add stores when they are real (Q7). | S |
| W18 | **Small text slips.** "as an Software Engineer"; "IT Placement Engineer" on the site and "Placement IT Engineer" on the résumé; the degree is named two ways; the menu says "My Blog" and the page says "Dev Blog"; a Twitter bird marks the X link; the university's own programme guide is re-hosted as a PDF instead of linked. | Seen: `Experience/experience.html` stack text, `General/about.html`, résumé PDF, `Blog/blog.js:144`, footers. | Fix in the same edit as W03. Link to the university's page instead of hosting its PDF. | S |
| W19 | **The contact button depends on a host script.** The host rewrites the email link and restores it with JavaScript. Without JavaScript, "Let's Talk" opens a host page instead of an email. | Measured: live `index.html` differs from `main` only in the two email links and one added script. | Leave as is, or turn off email masking at the host. Not worth a ticket alone. | S |

## 3. Privacy and security

Nathan's full name, city, employer and email are published on purpose and are not findings.

| Area | Result |
|---|---|
| Personal details | Current résumé: no phone numbers, no references (P01's file fix is live). Open: old copies in git history (P01), the client name (W16). The portrait carries a camera model and no location. |
| Forms | None. The only way to make contact is an email link. Nothing a visitor types is collected. |
| Outside scripts | Two: the icon font from cdnjs with no integrity check (P06), and the host's statistics script (W10), which does carry an integrity check and sets no cookie. |
| Stored in the browser | One item, the theme choice. No cookies. |
| Headers | HTTPS redirect works. `nosniff` and a referrer policy are present. Missing: content policy and framing rule (P06), always-HTTPS on .com, feature policy (W14). |
| Secrets | None found in the served files. `.git` is not served. |
| Public by accident | Agent rule files, the README, old pages and unused photos are served (W12). Low harm, but untidy, and one photo's licence is unknown (P08). |

Nothing here is urgent. The one decision is W10.

## 4. Hosting Rampart as a browser game

Checked against rampart PR #16 (`Docs/Research/RELEASE_PLAN_2026-12.md`).

**What the plan asks of the site:** a page for the game on Nathan's own site, a short "made with my own engine"
page with measured facts, a privacy page, a credits and licences screen (in the game), a 15 to 20 second clip, and
a first public release on the site and itch.io together.

**What the host gives today** (Cloudflare Pages; limits read from its documentation on 2026-12-28):

| Need | Today | Verdict |
|---|---|---|
| File size | 25 MiB per file, 20,000 files. The plan's build is 1.72 MB raw and 0.55 MB compressed before art. | Fine with a wide margin. Revisit only if one art or audio file nears 25 MiB. |
| Special headers for threads | The plan keeps the build free of threads and shared memory so it can also run inside itch.io's frame. | None needed. Do **not** add cross-origin isolation headers. |
| Compression | Text files are compressed on the live site. Whether the game's `.wasm` file is compressed was not tested: the site has none yet. | Check on the first preview build. |
| Caching | Pages: revalidate on every visit. Other files: four hours, then revalidate. No rules file exists. | Works, but a returning player re-checks every file. Add rules (below). |
| Unknown address | Returns a real not-found page. | Fine. |
| Saved progress | Kept by the browser per domain. Two live domains (W08). | Pick one domain first. |
| Privacy | The plan says collect nothing; the host's statistics are on (W10). | Decide before writing the privacy page. |
| What gets published | Everything in the repository (W12). | Publish one folder before a build pipeline exists. |

**Cheap to prepare now** (none of it needs the game):

1. **Pick the main domain and redirect the other** (W08, Q5). Later it costs players their saves.
2. **Publish from one folder** (W12), so a game build can be dropped into `rampart/` inside it without also
   publishing notes, rule files or build by-products.
3. **One `_headers` file** (W14): the safety headers for every page, plus two caching rules reserved for the game:
   files under a versioned folder (`/rampart/<version>/…`) cached for a year and marked unchanging, and the game's
   own page never cached. A new build then goes into a new folder, old players keep working, and a bad build is
   undone by pointing the page back.
4. **Reserve the addresses**, lower-case and short: `/rampart/` for the game, `/undercroft/` for the engine page,
   `/privacy/` for the privacy page. Reserve by deciding, not by publishing empty pages: a "coming soon" page
   hurts the first job of the site.
5. **Make the site's Rampart wording match the plan** (W17).
6. **Link previews and an icon** (W07), so the day the game is shared its link shows a picture and a title.

**Should wait:**

- **The game page itself**, until there is a build Nathan wants seen (the plan's fun gate comes first). When it
  comes: the game starts only after a tap on "Play", so readers are not made to download it and sound is allowed
  to start; a loading bar; a plain message if the browser cannot run it; a full-screen button; controls in one
  line; the clip above the fold for visitors who will not play; links to the engine page, credits and privacy. It
  must share no scripts with the portfolio pages, so a game fault cannot break them.
- **The engine page**, until the January 30 checkpoint has produced the measured numbers the plan wants shown.
- **How builds reach the site.** Copying a build folder into this repository by hand is enough for the first
  releases. An automatic step from the rampart repository can wait until builds are frequent.
- **A separate file store** for large files. Not needed unless a single file passes 25 MiB.
- **Store wording, a tip jar, and any player statistics of Nathan's own.** The plan says no to the last two.

**One gap in the plan, for its authors:** it does not mention that the site has two domains, or that the host
already counts visitors. Both affect its privacy page and its "saves that survive" item.

## 5. Checked and fine

- No sideways scrolling and no overlapping elements on any page at 390 px or 1280 px, light or dark (measured).
- No script errors on any page. The only console message is the missing site icon.
- Contrast: the automated check found no failures in either theme on the pages tested.
- The theme switch works with the keyboard, remembers the choice, and follows the system setting by default.
- HTTP redirects to HTTPS; the not-found page returns 404 (P04 is fixed); the live résumé is the refreshed one.
- The X and LinkedIn addresses are well formed. X answered; LinkedIn and GitHub refuse automated readers, so
  those two profiles were not opened.
- PR #3 adds no private detail. Its date format and reading time are improvements; it does not address W05 or W09.

## 6. Questions only Nathan can answer

1. **Q1 (W02).** What role do you want next, and when: now, or after the degree? May the site state the degree's
   expected end date?
2. **Q2 (W01).** For Rampart, Undercroft and Colossus / Agent OS: what real thing may be shown today? A screenshot
   or clip of it running, numbers from its own records, or a piece of code made public? Which of Everstead and
   Warforged should stay on the site while they are ideas only?
3. **Q3 (W03, W06, W16).** Which skills and which few certificates do you want to be judged on? Will you refresh
   the résumé to match? Is the client's name in it fine to publish?
4. **Q4 (W04).** Are "10+ projects", "5+ industries" and "3+ years" numbers you can stand behind, and counting
   what? If not, they go.
5. **Q5 (W08).** Which domain is the main one, .dev or .com?
6. **Q6 (W10).** Keep the host's visitor statistics and say so, or turn them off?
7. **Q7 (W17).** Are Google Play and Steam still planned for Rampart, or should the site say browser only for now?

Q1, Q2, Q4 and Q5 block work. The rest have a safe default: say less.

## 7. Not checked

- The host's dashboard: who can deploy, which branch is published, and its settings for statistics, email masking
  and redirects. Findings about them come from what the live site sends.
- Whether search engines have indexed either domain, and how a shared link looks inside each app. The missing tags
  were measured; the apps were not opened.
- The LinkedIn and GitHub profile pages (they refuse automated readers) and the X profile's content.
- Real phones. "Phone" here means a headless browser with an iPhone 13 profile; Safari itself was not used.
- Screen readers. Only automated accessibility checks and the keyboard were used.
- Whether the résumé's and the site's job history is accurate. Only Nathan can confirm it.
- Whether the game's files are compressed and cached as wanted: there is no build on the site to test.
- Licences of the stock photos and of the re-hosted programme guide (P08 stands).
