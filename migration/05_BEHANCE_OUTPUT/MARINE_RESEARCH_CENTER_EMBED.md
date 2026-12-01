# Marine Research Center â€” standalone Behance embed

Status: **ready for manual copy/paste. Nothing has been published or replaced.**
Rebuilt 2026-12-01 to mirror the original Google Sites structure and deployed as
version 38 under the existing deployment ID. This page is independent of the 48
slideshow embeds, the 38 TOOLS USED strips, and the other standalone project
pages.

## Copy/paste code

Paste this whole block into the Marine Research Center Behance project as one
embed.

```html
<iframe
  src="https://script.google.com/macros/s/AKfycbzV7OufIj8Q6yLZaKxccF_ETSNJ3l76gMV_s0cvIzkPnxND7ofDwOMn35gdPO_JxlZfHA/exec?page=marine-research-center"
  width="100%"
  height="6995"
  style="border:0;overflow:hidden"
  loading="lazy"
  allowfullscreen
  allow="autoplay; fullscreen; picture-in-picture; encrypted-media">
</iframe>
```

Keep `width="100%"` and `height="6995"`.

## What is on the page

The page follows the original Google Sites order and wording:

| Section | Content |
|---|---|
| Hero | Aerial coastal render, `MARINE RESEARCH CENTER`, `AL-WATANIYA PRIVATE UNIVERSITY`, `2023â€“2024`, Latakia metadata and a sonar HUD |
| Award | `Top Contender for the DAW Award â€“ Best Graduation Project for the Benefit of Society` with the `Visit Award Page` link |
| OVERVIEW | The original Introduction, Reason for Choosing the Project, and Project Concept texts, plus the two transparent PNG renders and the wide existing-building strip |
| Project Development Stages | The eight original sketches in a four-by-two board; desktop reveals each exact process note on hover or keyboard focus, phone shows every note below its card |
| Project Layout | The 440 Ã— 160 cm master poster, its original description and an `Open full poster` link |
| Project Brochure | The fourteen-page brochure as a three-dimensional book: cover, two-page spreads, page turn, arrows, START, progress and `Open page`; phone uses a single-page book with the same turning behaviour |
| VEDIO | The owner's Vimeo project film, `1245914038`, in a 16:9 player |
| RENDERS | The original note and fourteen renders, with a large stage, fourteen dots, keyboard/swipe navigation and a full-screen viewer |
| TOOLS USED | 3ds Max, Revit, AutoCAD, Photoshop, Lumion |
| Footer | `Â© 2025 HOSSAM ALAFANDI. All rights reserved.` |

The page has no Google Sites header, logo, navigation, cookie banner, or footer.

## Design

The page keeps the existing deep-sea visual language, but applies it to the
original section order rather than the previous custom dossier structure:
deep-sea navy, cyan survey lines, a small sonar HUD, Space Grotesk display type,
Instrument Serif award type and IBM Plex Mono data labels.

- **The overview** keeps the original editorial rhythm: image, introduction and
  reason; concept and second image; wide existing-building strip.
- **The development board** uses the original four-by-two sketch grid. The notes
  are unchanged. On touch screens they are always visible, so no insight is
  hidden behind an unavailable hover.
- **The brochure** is a book, not a generic document reader. Desktop shows a
  cover that opens into real two-page spreads; phone shows one page at a time.
  Both support arrows, swipes and the left/right keys. `Open page` opens the
  current page image in a new tab.
- **The film** is the owner's Vimeo upload, not the old Google Drive preview.
- **The renders** keep the original fourteen frames and note. Desktop loads the
  originals; phones load the `h` JPG thumbnails and the viewer uses the phone
  version.

## Brochure, video and images

- **Brochure pages** keep their exact Imgur URLs and original order:
  `kfo1Jxp`, `2P8JKHl`, `lztkfGv`, `DJ7VQ5d`, `dcKitTU`, `x2H74n3`,
  `nad2ULr`, `A8sI3Ul`, `xAF8dOv`, `8xaerKs`, `ClE76oD`, `9sBSXt3`,
  `vhA7jeu`, `lU9aBZB`.
- **Renders** keep their exact Imgur IDs and order:
  `iK0HzmH`, `PGNYWBk`, `t8Wz6t9`, `e0uCng7`, `PE8Te7r`, `q03WYNu`,
  `0rvjoub`, `dSOCh7E`, `N4MUpSp`, `6K2O0F7`, `mMNVgCb`, `byrcXKH`,
  `5Nd26EJ`, `L1ewIoK`.
- **Sketches** keep their exact Imgur images and notes.
- **Video:** `https://vimeo.com/1245914038` â€” the owner's
  `MARIEN REASERCH CENETER VEDIO` upload, 01:51, 1920 Ã— 1080.
- **The hero, two brief PNGs, wide strip and poster** are copied from Google
  Sites because Google Sites blocks cross-site hotlinking. Eleven optimized
  derivatives live under `assets/marine-research-center/`:
  - `hero-1920.jpg`, `hero-768.jpg`
  - `brief-1-960.png`, `brief-1-640.png`
  - `brief-2-960.png`, `brief-2-640.png`
  - `overview-old-1440.jpg`, `overview-old-760.jpg`
  - `poster-2048.jpg`, `poster-1280.jpg`, `poster-768.jpg`

  The first two images are genuine transparent PNGs, so they sit directly on the
  page instead of inside a box. They are served through jsDelivr at
  `https://cdn.jsdelivr.net/gh/hossamalafandi/behance-slideshow@main/assets/marine-research-center/`.
- **The 5 tool logos** keep their exact Imgur PNG URLs.

## Layout and height

The embed is **987 Ã— 6995** on the Behance desktop column and **390 Ã— 6995** on
a phone. Both layouts fill exactly 6995 px, so there is no large empty space at
the page end.

- Desktop: the full editorial overview, four-by-two sketch board, wide poster,
  two-page brochure spread, 16:9 Vimeo film, render stage and tools strip.
- Phone: a single column; the sketch notes sit below the cards; the brochure
  becomes a single-page book; the render stage and full-screen viewer use the
  phone images. The content column is capped at 390 px, so 390–430 px screens
  share the same height and do not clip the footer.

## Deployment

The page uses the existing standalone Apps Script deployment under the same
deployment ID. It is live as version 38:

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
frames at 987Ã—6995 and 390Ã—6995 and checks the original section order, exact
overview texts, transparent PNG sources, eight sketch notes, the cover and
spreads, the phone book, the Vimeo iframe, fourteen renders, the render viewer,
five tools, exact height and no horizontal overflow. It stubs remote images,
Vimeo and fonts. Result: **81/81**.

The live deployment is covered by:

```powershell
node test-live-marine-research-center.js https://script.google.com/macros/s/AKfycbzV7OufIj8Q6yLZaKxccF_ETSNJ3l76gMV_s0cvIzkPnxND7ofDwOMn35gdPO_JxlZfHA/exec
```

It verifies the 11 jsDelivr page assets and their image types, the new page
route, the unchanged other page/slide/tools routes, both Behance-like frames,
the book, the sketch notes, the Vimeo film and the render viewer. Result:
**81/81**.

## Rollback

- **Remove the embed only:** delete the iframe block from the Behance project.
- **Revert the page:** revert the Marine Research Center commit and deploy the
  previous Apps Script version (version 37) under the same deployment ID. The
  other project-page routes, 48 `?slide=`, and 38 `?tools=` routes are
  unaffected.
- **Keep the other pages:** do not replace or edit the existing embeds.

## Notes

- The book and render viewers are local to this iframe.
- The page is static HTML served by Apps Script; it uses no cookies, storage,
  messaging, or external scripts of its own.
- External links: the DAW Award page, the official MRC-X project website, the
  Vimeo film, the full poster and the current brochure page.
- The page reveals its sections on load and has a timed fallback, so content
  below the first viewport is never left hidden inside the fixed-height iframe.
