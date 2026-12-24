# Editing the site

- Home page: `content/home/page.md`. Top menu: `content/nav.md`.
- New page: make `content/my-project/page.md`, put its images and models in the same folder,
  and add `my-project` on its own line inside `:::cards` on the home page.
- Folder and file names are case-sensitive; avoid spaces.

| Want | Write |
|---|---|
| Image with caption | `![Caption](file.jpg)` |
| Size and position | `![Caption](file.jpg "width=40% right")` (left, right, center) |
| Columns | `:::columns`, text, `+++`, text, `:::` |
| Image grid | `:::gallery`, images, `:::` |
| Your own style | `:::myclass ... :::`, then style `.myclass` in style.css |
| YouTube | `@youtube VIDEO_LINK` |
| 3D model | `@model assembly.glb` |

To preview on your computer: `python3 -m http.server`, then open http://localhost:8000
