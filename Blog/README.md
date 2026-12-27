# Publishing a devblog entry

Add a single object to the array in [posts.json](posts.json). Keep unpublished text and private material outside this public repository, including its branches and previews. Review the draft and media privately before opening a pull request.

```json
{
  "slug": "a-unique-short-name",
  "date": "2026-12-26",
  "title": "An example title",
  "tags": ["Rampart", "Undercroft"],
  "art": "rampart",
  "caption": "Castle above a river at sunset",
  "excerpt": "A short introduction for the card and article.",
  "highlights": ["One concrete change", "Why it matters"],
  "sections": [
    {
      "heading": "What changed",
      "paragraphs": ["Describe the work in plain text."],
      "image": {
        "file": "example.webp",
        "alt": "A description of the screenshot",
        "caption": "Optional context"
      }
    }
  ]
}
```

- Keep slugs stable for shared links. Use lowercase letters, numbers and single hyphens. Dates use YYYY-MM-DD. Omit the date for a project overview. Newest dates appear first.
- Choose tags from Rampart, Undercroft, Everstead, Warforged and Agent OS. The first tag is the primary project. Its most recent article takes priority in that project's filter.
- The matching built-in art keys are rampart, undercroft, everstead, warforged and agentos. Include a caption with built-in art. For a custom cover replace art and caption with a cover object in the same format as image.
- Highlights and section images are optional. Remove the example image unless you provide a file. Put media in Blog/media/ using letters, digits, hyphens or underscores and a PNG, JPEG, WebP, GIF or AVIF extension. Supply alt text. Optionally add darkFile for an alternate dark-mode image.
- Use plain text. Reading time includes the introduction, highlights, headings and paragraphs, rounded up at 200 words per minute.

Run `node --test tests/blog.test.mjs` from the root using Node 24. Serve the site over HTTP to preview it, for example with `python3 -m http.server 3000` from the root. Check the article at `/Blog/blog.html?post=a-unique-short-name` and its project filter on desktop and mobile in both themes.
