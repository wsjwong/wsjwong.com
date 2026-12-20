# AGENTS.md
## New Blog Post Workflow
- If user says “new blog post” without topic/title: ask for topic/title first.
- Pick branch name: short slug from topic/title.
- Scaffold file: `src/content/blog/<year>/<slug>.md`.
- Frontmatter: only set `title` from user input; keep required placeholders minimal (`description: "TBD"`, `draft: true`, `pubDatetime: <today>`).
- No body content; no invented outline.
- Open editor: `code <new-post-path>`.

## Benchmark tables
Joe requested the readable Pixel layout on 20 Dec 2026, 00:34 GMT. Keep the measurements in Markdown. Put `Table: …` on its own paragraph immediately before a table for its HTML caption. Give numbers units in the heading or caption, use `---:` for numeric columns, and keep values free of code styling. The first column is the row label. An optional final `Takeaway` column renders below each run. Check the March Qwen tables and any new tables at 320px and desktop: no split numbers or sideways scrolling.
