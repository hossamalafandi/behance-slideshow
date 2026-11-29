# Residentia Neighborhood in Hama 1 — standalone Behance embed

Status: **ready for manual copy/paste. Nothing has been published or replaced.**
Built 2026-11-28 and deployed as version 33 under the existing deployment ID.
This page is independent of the 48 slideshow embeds, the 38 TOOLS USED strips,
and the other standalone project pages.

## Copy/paste code

Paste this whole block into the Residentia Neighborhood Behance project as one
embed.

```html
<iframe
  src="https://script.google.com/macros/s/AKfycbzV7OufIj8Q6yLZaKxccF_ETSNJ3l76gMV_s0cvIzkPnxND7ofDwOMn35gdPO_JxlZfHA/exec?page=residentia-neighborhood-in-hama-1"
  width="100%"
  height="4100"
  style="border:0;overflow:hidden"
  loading="lazy"
  allowfullscreen
  allow="autoplay; fullscreen; picture-in-picture; encrypted-media">
</iframe>
```

Keep `width="100%"` and `height="4100"`.

## What is on the page

| Section | Content |
|---|---|
| Hero | Original aerial render, `RESIDENTIA`, `NEIGHBOURHOOD IN HAMA 1`, `3RD YEAR, SECOND SEMESTER`, `- 2022 -`, Hama coordinates and a planning HUD |
| The plan | The two original overview paragraphs, a live seven-block figure-ground diagram, hover readout and four project stats |
| Programme | Residential, services, recreation and circulation cards |
| Master plan sheets | The four original sheets in a 2×2 grid on desktop and a swipe rail on phones |
| Aerial studies | The twelve original renders in a 3×4 grid on desktop and 2×6 on phones |
| Tools used | 3ds Max, AutoCAD, Photoshop, Lumion |
| Footer | Subtle `© 2025 HOSSAM ALAFANDI. All rights reserved.` line |

The page has no Google Sites header, logo, navigation, cookie banner, or footer.

## Design

The page is built as an urban-planning atlas: an asphalt-dark grid, survey
ticks, a compass, a data ticker, and the same planning colours used on the
project's sheets — pink, yellow, blue, green, orange and teal. Archivo provides
the heavy map-label typography and IBM Plex Mono the technical data.

- The figure-ground diagram is drawn in SVG with seven residential blocks, a
  central boulevard, the neighbourhood centre, the investment tower, a compass
  and a scale bar. Hovering or focusing a block updates the readout to
  `BLOCK 0X / RESIDENTIAL BLOCK`. The diagram is explicitly marked
  “Diagrammatic plan — not to scale.”
- The four master-plan sheets open an in-page full-screen viewer with zoom
  (buttons, wheel, pinch), drag-to-pan, double-click reset, and previous/next
  sheet controls. The viewer uses the 2048 px sheet on desktop and the 1280 px
  sheet on phones.
- The twelve aerial studies form a contact sheet. Each tile opens a full-screen
  viewer with the render code, counter, previous/next, swipe and keyboard
  controls. Phones use the 1024 px Imgur `h` JPGs; desktop uses the originals.

## Slides and hosting

- The **twelve aerial renders** keep their exact Imgur IDs and order:
  `ddBKECe`, `t4km4HL`, `hGGCAME`, `JVU2V8G`, `8Rx4bPh`, `u8NKumm`,
  `FJwezhf`, `dr645HW`, `QjgKI79`, `QUh6i2u`, `pBBJKSP`, `K9S0cB6`.
- The **hero image** and the **four master-plan sheets** are copied from Google
  Sites because Google Sites blocks cross-site hotlinking. Fourteen optimized
  derivatives live under `assets/residentia-neighborhood/`:
  - `hero-1920.jpg`, `hero-768.jpg`
  - `board-1-2048.jpg`, `board-1-1280.jpg`, `board-1-768.jpg`
  - `board-2-2048.jpg`, `board-2-1280.jpg`, `board-2-768.jpg`
  - `board-3-2048.jpg`, `board-3-1280.jpg`, `board-3-768.jpg`
  - `board-4-2048.jpg`, `board-4-1280.jpg`, `board-4-768.jpg`

  They are served through jsDelivr at
  `https://cdn.jsdelivr.net/gh/hossamalafandi/behance-slideshow@main/assets/residentia-neighborhood/`.
- The **4 tool logos** keep their exact Imgur PNG URLs.
- There are no videos on this page.

## Layout and height

The embed is **987 × 4100** on the Behance desktop column and **390 × 4100**
on a phone. Both layouts fill exactly 4100 px, so there is no large empty space
at the page end.

- Desktop: a full-width plan title, a two-column plan/diagram layout, a 2×2 sheet
  grid, and a 3×4 aerial contact sheet.
- Phone: a single column, a swipeable sheet rail, and a 2×6 aerial contact
  sheet.

## Deployment

The page uses the existing standalone Apps Script deployment under the same
deployment ID, with the new `?page=residentia-neighborhood-in-hama-1` route. It
is live as version 33:

```
https://script.google.com/macros/s/AKfycbzV7OufIj8Q6yLZaKxccF_ETSNJ3l76gMV_s0cvIzkPnxND7ofDwOMn35gdPO_JxlZfHA/exec?page=residentia-neighborhood-in-hama-1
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
node generate-hama-neighborhood.js
node test-hama-neighborhood.js
```

`test-hama-neighborhood.js` loads the page inside Behance-like sandboxed frames
at 987×4100 and 390×4100 and checks the hero, both overview paragraphs, seven
diagram blocks, four programme cards, four sheets, sheet viewer, twelve aerial
renders, aerial viewer, tools, height and navigation. It stubs Imgur and the
fonts. Result: **74/74**.

The live deployment is covered by:

```powershell
node test-live-hama-neighborhood.js https://script.google.com/macros/s/AKfycbzV7OufIj8Q6yLZaKxccF_ETSNJ3l76gMV_s0cvIzkPnxND7ofDwOMn35gdPO_JxlZfHA/exec
```

It verifies the 14 jsDelivr page assets, the new page route, the unchanged
other page/slide/tools routes, both Behance-like frames, and the sheet and
aerial viewers. Result: **pending**.

## Rollback

- **Remove the embed only:** delete the iframe block from the Behance project.
- **Revert the page:** revert the Residentia Neighborhood commit and deploy the
  previous Apps Script version (version 32) under the same deployment ID. The
  other project-page routes, 48 `?slide=`, and 38 `?tools=` routes are
  unaffected.
- **Keep the other pages:** do not replace or edit the existing embeds.

## Notes

- The sheet viewer and the aerial viewer are local to this iframe.
- The page is static HTML served by Apps Script; it uses no cookies, storage,
  messaging, or external scripts of its own.
- The page reveals its sections on load and has a timed fallback, so content
  below the first viewport is never left hidden inside the fixed-height iframe.
