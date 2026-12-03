# ArchViz App â€” TODECORE Experience â€” standalone Behance embed

Status: **ready for manual copy/paste. Nothing has been published or replaced.**
Built 2026-12-03 as a new standalone page. This page is independent of the 48
slideshow embeds, the 38 TOOLS USED strips, and the other project pages.

## Copy/paste code

Paste this whole block into the ArchViz App Behance project as one embed.

```html
<iframe
  src="https://script.google.com/macros/s/AKfycbzV7OufIj8Q6yLZaKxccF_ETSNJ3l76gMV_s0cvIzkPnxND7ofDwOMn35gdPO_JxlZfHA/exec?page=archviz-app"
  width="100%"
  height="3825"
  style="border:0;overflow:hidden"
  loading="lazy"
  allowfullscreen
  allow="autoplay; fullscreen; picture-in-picture; encrypted-media">
</iframe>
```

Keep `width="100%"` and `height="3825"`.

## What is on the page

| Section | Content |
|---|---|
| Hero | The apartment viewport, `ARCHVIZ APP`, `TODECORE EXPERIENCE / 2025`, the `WALK THE SPACE / BEFORE IT EXISTS.` line, demo and film buttons, and a floating main-menu window |
| OVERVIEW | Both original overview paragraphs, plus a TODECORE spec panel (Unreal Engine, real-time, full UI/UX, 2025, demo available) |
| DEMO + FILM | A sand `DEMO BUILD` card with `DEMO CAN BE DOWNLOADED HERE` and the launcher button, the Vimeo film facade, and the complete original build note |
| FEATURES | An interactive eight-system console: main menu, interactive system, real-time navigation, measure mode, advanced photo mode, image gallery, realistic movement and options |
| TOOLS USED | 3ds Max, Revit, AutoCAD, Unreal Engine, Photoshop |
| Footer | `Â© 2025 HOSSAM ALAFANDI. All rights reserved.` |

The page has no Google Sites header, logo, navigation, cookie banner, or footer.

## Design

The page is an app showcase rather than a wall of screenshots: warm interior
renders, a charcoal viewport frame, signal-orange highlights, Space Grotesk
display type, Instrument Serif accents, and IBM Plex Mono HUD labels.

- **The hero** uses the clean apartment walkthrough as a background and places
  the actual TODECORE main menu in a floating application window on wide
  screens. Phones get the same main-menu card below the title.
- **The overview** pairs the original copy with a spec sheet; no facts were
  invented beyond what the page states.
- **The demo card** is a light sand launcher panel, contrasting with the dark
  page. Both the `HERE` link and the `DOWNLOAD DEMO` button point to the
  original `todecore.systeme.io` launcher.
- **The film** is a click-to-play facade over a project screenshot. It loads the
  owner's Vimeo film only after the play button is pressed.
- **The feature console** replaces the original long feature page with an
  eight-system tabbed viewport. Selecting a system swaps the screenshot,
  title and exact original note. Measure Mode also shows its second 40.0 cm
  shot as an inset.
- **The tools strip** uses the original five logos, including Unreal Engine.

## Feature screenshots

The nine feature screenshots were copied from the Google Sites page into
`assets/archviz-app/` because Google Sites blocks cross-site hotlinking. Each
feature has a 1100 px desktop and 768 px phone version:

- `feature-01` main menu
- `feature-02` interactive system
- `feature-03` real-time navigation
- `feature-04` measure mode 57.7 cm
- `feature-05` measure mode 40.0 cm
- `feature-06` advanced photo mode
- `feature-07` image gallery
- `feature-08` realistic movement / hero background
- `feature-09` options

This is 18 optimized JPEGs plus the 1600 px hero, 19 files total. They are
served through jsDelivr at
`https://cdn.jsdelivr.net/gh/hossamalafandi/behance-slideshow@main/assets/archviz-app/`.

## Demo and film

- **Demo launcher:** `https://todecore.systeme.io/c825b03e`
- **Film:** `https://vimeo.com/1245598883` â€” the owner's `TDExperience Vid`
  upload, 05:55, 1280 Ã— 720.

The page uses the Vimeo player, not the old Google Drive preview. The facade
loads it with `autoplay=1` only after the play button is clicked.

## Layout and height

The embed is **987 Ã— 3825** on the Behance desktop column and **390 Ã— 3825** on
a phone. Both layouts fill 3825 px on the primary sizes; 320â€“430 px phones stay
within the same height. There is no large empty space at the page end.

- Desktop: two-column overview and demo/film panels, then the full-width
  feature console.
- Phone: single column, with the main-menu card below the hero copy, the demo
  card and film stacked, and the feature tabs in a horizontal rail.

## Deployment

The page uses the existing standalone Apps Script deployment under the same
deployment ID. It is live as version 40:

```
https://script.google.com/macros/s/AKfycbzV7OufIj8Q6yLZaKxccF_ETSNJ3l76gMV_s0cvIzkPnxND7ofDwOMn35gdPO_JxlZfHA/exec?page=archviz-app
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
node generate-archviz-app.js
node test-archviz-app.js
```

`test-archviz-app.js` loads the page inside Behance-like sandboxed frames at
987Ã—3825 and 390Ã—3825 and checks the exact overview and feature notes, the
eight-system console, Measure Mode's two-image inset, the film facade, demo
links, five tools, exact height and no horizontal overflow. It stubs remote
images, Vimeo and fonts. Result: **60/60**.

The live deployment is covered by:

```powershell
node test-live-archviz-app.js https://script.google.com/macros/s/AKfycbzV7OufIj8Q6yLZaKxccF_ETSNJ3l76gMV_s0cvIzkPnxND7ofDwOMn35gdPO_JxlZfHA/exec
```

It verifies the 19 jsDelivr page assets, the new page route, the unchanged other
page/slide/tools routes, both Behance-like frames, the feature console and the
film facade. Result: **71/71**.

## Rollback

- **Remove the embed only:** delete the iframe block from the Behance project.
- **Revert the page:** remove the `archviz-app` route from `Code.gs` and the
  `ArchVizApp.html` file, then deploy the previous version (version 39) under
  the same deployment ID. The other project-page routes, 48 `?slide=`, and 38
  `?tools=` routes are unaffected.
- **Keep the other pages:** do not replace or edit the existing embeds.

## Notes

- The feature console and film facade are local to this iframe.
- The page is static HTML served by Apps Script; it uses no cookies, storage,
  messaging, or external scripts of its own.
- External links: the demo launcher and the Vimeo film.
