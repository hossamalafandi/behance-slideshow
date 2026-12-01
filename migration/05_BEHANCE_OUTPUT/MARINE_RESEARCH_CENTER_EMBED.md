# Marine Research Center — standalone Behance embed

Status: **ready for manual copy/paste. Nothing has been published or replaced.**
Rebuilt 2026-12-01 to mirror the original Google Sites page and revised to match
the original brochure behavior. This page is independent of the 48 slideshow
embeds, the 38 TOOLS USED strips, and the other standalone project pages.

## Copy/paste code

Paste this whole block into the Marine Research Center Behance project as one
embed.

```html
<iframe
  src="https://script.google.com/macros/s/AKfycbzV7OufIj8Q6yLZaKxccF_ETSNJ3l76gMV_s0cvIzkPnxND7ofDwOMn35gdPO_JxlZfHA/exec?page=marine-research-center"
  width="100%"
  height="6885"
  style="border:0;overflow:hidden"
  loading="lazy"
  allowfullscreen
  allow="autoplay; fullscreen; picture-in-picture; encrypted-media">
</iframe>
```

Keep `width="100%"` and `height="6885"`.

## What is on the page

The page follows the original Google Sites order and wording:

| Section | Content |
|---|---|
| Hero | Aerial coastal render, `MARINE RESEARCH CENTER`, `AL-WATANIYA PRIVATE UNIVERSITY`, `2023–2024`, Latakia metadata and a sonar HUD |
| Award | `Top Contender for the DAW Award` / `Best Graduation Project for the Benefit of Society` with the `Visit Award Page` link |
| OVERVIEW | The original Introduction, Reason for Choosing the Project, and Project Concept texts, plus the two transparent PNG renders |
| Project Development Stages | The eight original sketches in a four-by-two board; desktop reveals each exact process note on hover or keyboard focus, phone shows every note below its card |
| Project Layout | The 440 × 160 cm master poster and its original description; no external poster link |
| Project Brochure | The fourteen-page brochure with the original right-bound page-turn behavior, START, arrows, progress and an English/Arabic switch |
| VEDIO | The owner's Vimeo project film, `1245914038`, in a 16:9 player |
| RENDERS | The original note and fourteen renders, with a large stage, fourteen dots, keyboard/swipe navigation and a full-screen viewer |
| TOOLS USED | 3ds Max, Revit, AutoCAD, Photoshop, Lumion |
| Footer | `© 2025 HOSSAM ALAFANDI. All rights reserved.` |

There is no wide image after Project Concept, no Google Sites header, logo,
navigation, cookie banner, or footer.

## Design

The page keeps the existing deep-sea visual language, but applies it to the
original section order rather than the previous custom dossier structure:
deep-sea navy, cyan survey lines, a small sonar HUD, Space Grotesk display type,
Instrument Serif award type and IBM Plex Mono data labels.

- **The overview** keeps the original editorial rhythm: image, introduction and
  reason; concept and second image. The extra wide strip that used to sit after
  Project Concept has been removed.
- **The development board** uses the original four-by-two sketch grid. The notes
  are unchanged. On touch screens they are always visible, so no insight is
  hidden behind an unavailable hover.
- **The brochure** now follows the original page behavior: seven double-sided
  sheets plus a closing sheet, pages flip from the right edge, and the whole
  book slides left to reveal the next spread. Desktop shows real two-page
  spreads; phone shows one page at a time with the same right-bound turn.
  There is no “Open page” button. The `العربية / AR` button switches the book
  between the English and Arabic page sets in place.
- **The film** is the owner's Vimeo upload, not the old Google Drive preview.
- **The renders** keep the original fourteen frames and note. Desktop loads the
  originals; phones load the `h` JPG thumbnails and the viewer uses the phone
  version.

## Brochure, video and images

- **Brochure pages** keep their exact Imgur IDs and original order. The page now
  loads the lighter Imgur `h` versions (`725 × 1024`) instead of the
  full-quality originals:
  - English: `kfo1Jxp`, `2P8JKHl`, `lztkfGv`, `DJ7VQ5d`, `dcKitTU`, `x2H74n3`,
    `nad2ULr`, `A8sI3Ul`, `xAF8dOv`, `8xaerKs`, `ClE76oD`, `9sBSXt3`,
    `vhA7jeu`, `lU9aBZB`.
  - Arabic: `bcTq3Rd`, `EVblsoQ`, `XYmCIp1`, `VtwYbgI`, `r2d3sQo`, `Fwe2GBu`,
    `AENBhBG`, `Mm2zVe2`, `NImHO4T`, `W8Y96Bg`, `8S4CAPQ`, `oSOSKoA`,
    `1Dpqqna`, `rXXoKsf`.
  - The `h` images are roughly 120–215 KB each (about 2.2 MB for all 14), versus
    about 10 MB for the full originals. The book also loads only the cover and
    the next spread first, then warms pages on demand, so it no longer waits for
    all fourteen high-quality pages.
- **Renders** keep their exact Imgur IDs and order:
  `iK0HzmH`, `PGNYWBk`, `t8Wz6t9`, `e0uCng7`, `PE8Te7r`, `q03WYNu`,
  `0rvjoub`, `dSOCh7E`, `N4MUpSp`, `6K2O0F7`, `mMNVgCb`, `byrcXKH`,
  `5Nd26EJ`, `L1ewIoK`.
- **Sketches** keep their exact Imgur images and notes.
- **Video:** `https://vimeo.com/1245914038` — the owner's
  `MARIEN REASERCH CENETER VEDIO` upload, 01:51, 1920 × 1080.
- **The hero, two brief PNGs and poster** are copied from Google Sites because
  Google Sites blocks cross-site hotlinking. Nine optimized derivatives live
  under `assets/marine-research-center/`:
  - `hero-1920.jpg`, `hero-768.jpg`
  - `brief-1-960.png`, `brief-1-640.png`
  - `brief-2-960.png`, `brief-2-640.png`
  - `poster-2048.jpg`, `poster-1280.jpg`, `poster-768.jpg`

  The first two images are genuine transparent PNGs, so they sit directly on the
  page instead of inside a box. They are served through jsDelivr at
  `https://cdn.jsdelivr.net/gh/hossamalafandi/behance-slideshow@main/assets/marine-research-center/`.
- **The 5 tool logos** keep their exact Imgur PNG URLs.

## Layout and height

The embed is **987 × 6885** on the Behance desktop column and **390 × 6885** on
a phone. Both layouts fill exactly 6885 px, so there is no large empty space at
the page end. The phone content column is capped at 390 px, so 390–430 px
screens share the same height and do not clip the footer.

- Desktop: the full editorial overview, four-by-two sketch board, wide poster,
  right-bound two-page brochure spread, 16:9 Vimeo film, render stage and tools
  strip.
- Phone: a single column; the sketch notes sit below the cards; the brochure
  becomes a single-page right-bound book; the render stage and full-screen
  viewer use the phone images.

## Deployment

The page uses the existing standalone Apps Script deployment under the same
deployment ID. It is live as version 39:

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
frames at 987×6885 and 390×6885 and checks the original section order, exact
overview texts, transparent PNG sources, eight sketch notes, the right-bound
cover and spreads, the English/Arabic switch, the phone book, the Vimeo iframe,
fourteen renders, the render viewer, five tools, exact height and no horizontal
overflow. It stubs remote images, Vimeo and fonts. Result: **87/87**.

The live deployment is covered by:

```powershell
node test-live-marine-research-center.js https://script.google.com/macros/s/AKfycbzV7OufIj8Q6yLZaKxccF_ETSNJ3l76gMV_s0cvIzkPnxND7ofDwOMn35gdPO_JxlZfHA/exec
```

It verifies the 9 jsDelivr page assets and their image types, the new page
route, the unchanged other page/slide/tools routes, both Behance-like frames,
the right-bound book, the language switch, the Vimeo film and the render viewer. Result: **81/81**.

## Rollback

- **Remove the embed only:** delete the iframe block from the Behance project.
- **Revert the page:** revert the Marine Research Center commit and deploy the
  previous Apps Script version (version 38) under the same deployment ID. The
  other project-page routes, 48 `?slide=`, and 38 `?tools=` routes are
  unaffected.
- **Keep the other pages:** do not replace or edit the existing embeds.

## Notes

- The book and render viewers are local to this iframe.
- The page is static HTML served by Apps Script; it uses no cookies, storage,
  messaging, or external scripts of its own.
- External links: the DAW Award page, the official MRC-X project website and the
  Vimeo film.
- The page reveals its sections on load and has a timed fallback, so content
  below the first viewport is never left hidden inside the fixed-height iframe.
