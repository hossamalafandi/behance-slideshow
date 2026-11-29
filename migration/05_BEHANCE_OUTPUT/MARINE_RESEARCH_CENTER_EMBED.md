# Marine Research Center — standalone Behance embed

Status: **ready for manual copy/paste. Nothing has been published or replaced.**
Built 2026-11-30 and deployed as version 35 under the existing deployment ID.
This page is independent of the 48 slideshow embeds, the 38 TOOLS USED strips,
and the other standalone project pages.

## Copy/paste code

Paste this whole block into the Marine Research Center Behance project as one
embed.

```html
<iframe
  src="https://script.google.com/macros/s/AKfycbzV7OufIj8Q6yLZaKxccF_ETSNJ3l76gMV_s0cvIzkPnxND7ofDwOMn35gdPO_JxlZfHA/exec?page=marine-research-center"
  width="100%"
  height="6550"
  style="border:0;overflow:hidden"
  loading="lazy"
  allowfullscreen
  allow="autoplay; fullscreen; picture-in-picture; encrypted-media">
</iframe>
```

Keep `width="100%"` and `height="6550"`.

## What is on the page

| Section | Content |
|---|---|
| Hero | Aerial coastal render, `MARINE RESEARCH CENTER`, `GRADUATION PROJECT / 2023–2024`, the DAW Award nomination, Latakia coordinates and a sonar HUD |
| The brief | The original introduction, reason and concept texts, the core preservation/integration quote, two project images, four project stats and three site facts |
| The master poster | The original 440 × 160 cm project layout poster |
| The section | An interactive exploded seven-level programme section with the exact level lists from the brochure |
| Project dossier | The original fourteen-page brochure as a reader, with page index and a full-screen zoomable reader |
| The renders | Fourteen exterior and aerial frames with a large stage, filmstrip and full-screen viewer |
| The process | Eight original design sketches and their original process notes in a scrollable rail |
| Recognition & film | The DAW Award leading-nominee citation and a link to the project film on the MRC-X website |
| Tools used | 3ds Max, Revit, AutoCAD, Photoshop, Lumion |
| Footer | Subtle `© 2025 HOSSAM ALAFANDI. All rights reserved.` line |

The page has no Google Sites header, logo, navigation, cookie banner, or footer.

## Design

The page is a marine research dossier rather than a conventional project page:
deep-sea navy, cyan survey lines, sonar instrumentation, Space Grotesk map-label
typography, Instrument Serif editorial quotes, and IBM Plex Mono data labels.
The project's own brochure supplied the structure, level programme, quote,
section order and visual mood.

- **The brief** preserves the original wording, including the reason for
  choosing the project and the old-plus-new concept. The central quote is taken
  from the brochure: “Instead of abandoning it, we developed an innovative
  solution by preserving the old research building and integrating it with a
  new structure.”
- **The section** is an exploded axonometric diagram of levels −1 to 5. Hover,
  focus or tap a level to update the programme panel with the brochure’s exact
  lists (laboratories, classrooms, library, auditorium, warehouses, workshops,
  aquatic exhibition hall and so on).
- **The dossier** is the original fourteen-page brochure, rebuilt as a reader
  with a page index and a full-screen zoom/pan viewer.
- **The renders** use the original fourteen renders. Desktop receives the
  original JPGs; phones receive the 1024 px `h` JPGs. The filmstrip uses the
  `h` thumbnails.
- **The process rail** keeps the eight original sketches and their exact notes.
  The four CAD drawings are inverted to sit on the same paper tone as the hand
  sketches.
- **The film** links to the project film on the official MRC-X project website;
  it does not use a Google Drive preview.

## Brochure and images

- The **14 dossier pages** keep their exact Imgur URLs, in the original order:
  `kfo1Jxp`, `2P8JKHl`, `lztkfGv`, `DJ7VQ5d`, `dcKitTU`, `x2H74n3`,
  `nad2ULr`, `A8sI3Ul`, `xAF8dOv`, `8xaerKs`, `ClE76oD`, `9sBSXt3`,
  `vhA7jeu`, `lU9aBZB`.
- The **14 renders** keep their exact Imgur IDs and order:
  `iK0HzmH`, `PGNYWBk`, `t8Wz6t9`, `e0uCng7`, `PE8Te7r`, `q03WYNu`,
  `0rvjoub`, `dSOCh7E`, `N4MUpSp`, `6K2O0F7`, `mMNVgCb`, `byrcXKH`,
  `5Nd26EJ`, `L1ewIoK`.
- The **8 sketches** keep their exact Imgur images and notes.
- The **hero, two brief images and poster** are copied from Google Sites
  because Google Sites blocks cross-site hotlinking. Nine optimized derivatives
  live under `assets/marine-research-center/`:
  - `hero-1920.jpg`, `hero-768.jpg`
  - `brief-1-1280.jpg`, `brief-1-768.jpg`
  - `brief-2-1280.jpg`, `brief-2-768.jpg`
  - `poster-2048.jpg`, `poster-1280.jpg`, `poster-768.jpg`

  They are served through jsDelivr at
  `https://cdn.jsdelivr.net/gh/hossamalafandi/behance-slideshow@main/assets/marine-research-center/`.
- The **5 tool logos** keep their exact Imgur PNG URLs.

## Layout and height

The embed is **987 × 6550** on the Behance desktop column and **390 × 6550**
on a phone. Both layouts fill exactly 6550 px, so there is no large empty space
at the page end.

- Desktop: a full editorial brief, wide poster, two-column section and dossier,
  a large render stage, a horizontal process rail and a two-panel recognition
  section.
- Phone: a single column, stacked brief and section, a seven-by-two dossier
  index, a scrollable process rail and a stacked recognition section.

## Deployment

The page uses the existing standalone Apps Script deployment under the same
deployment ID, with the new `?page=marine-research-center` route. It is live as
version 35:

```
https://script.google.com/macros/s/AKfycbzV7OufIj8Q6yLZaKxccF_ETSNJ3l76gMV_s0cvIzkPnxND7ofDwOMn35gdPO_JxlZfHA/exec?page=marine-research-center
```

The existing routes are unchanged:

- All other `?page=` project routes still return their pages.
- `?slide=P004-S01` still returns exactly that slideshow.
- `?tools=P004` still returns exactly that TOOLS USED strip.
- Missing, repeated, mixed, or unknown parameters still return the neutral
  error page.

## How to verify

From `migration/tools`:

```powershell
node generate-marine-research.js
node test-marine-research-center.js
```

`test-marine-research-center.js` loads the page inside Behance-like sandboxed
frames at 987×6550 and 390×6550 and checks the hero, original brief texts, the
seven level interactions, fourteen dossier pages, dossier viewer, fourteen
renders, render viewer, eight sketches, process rail, award and project links,
tools and exact page height. It stubs remote images and fonts. Result: **85/85**.

The live deployment is covered by:

```powershell
node test-live-marine-research-center.js https://script.google.com/macros/s/AKfycbzV7OufIj8Q6yLZaKxccF_ETSNJ3l76gMV_s0cvIzkPnxND7ofDwOMn35gdPO_JxlZfHA/exec
```

It verifies the 9 jsDelivr page assets, the new page route, the unchanged other
page/slide/tools routes, both Behance-like frames, the level reader, the
fourteen-page dossier and the render viewer. Result: **pending**.

## Rollback

- **Remove the embed only:** delete the iframe block from the Behance project.
- **Revert the page:** revert the Marine Research Center commit and deploy the
  previous Apps Script version (version 33) under the same deployment ID. The
  other project-page routes, 48 `?slide=`, and 38 `?tools=` routes are
  unaffected.
- **Keep the other pages:** do not replace or edit the existing embeds.

## Notes

- The dossier viewer and the render viewer are local to this iframe.
- The page is static HTML served by Apps Script; it uses no cookies, storage,
  messaging, or external scripts of its own.
- The only external links are the DAW Award page and the official MRC-X project
  website, where the project film is available.
- The page reveals its sections on load and has a timed fallback, so content
  below the first viewport is never left hidden inside the fixed-height iframe.
