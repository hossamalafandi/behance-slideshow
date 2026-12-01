'use strict';

/**
 * Generates the standalone Marine Research Center page.
 *
 * Source of truth: marine-research-data.js
 * Outputs:
 *   04_APPS_SCRIPT/MarineResearchCenter.html
 *   03_REBUILT_SLIDESHOWS/preview/marine-research-center.html
 *
 * The page mirrors the original Google Sites order and wording, with a
 * three-dimensional book reader for the 14-page brochure and the owner's Vimeo
 * film in place of the old Drive preview.
 */

const fs = require('fs');
const path = require('path');
const data = require('./marine-research-data');

const ROOT = path.resolve(__dirname, '..');
const APPS_DIR = path.join(ROOT, '04_APPS_SCRIPT');
const PREVIEW_DIR = path.join(ROOT, '03_REBUILT_SLIDESHOWS', 'preview');
const PRODUCTION_FILE = path.join(APPS_DIR, 'MarineResearchCenter.html');
const PREVIEW_FILE = path.join(PREVIEW_DIR, 'marine-research-center.html');

function fail(message) {
  throw new Error(message);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

function pad2(value) {
  return String(value).padStart(2, '0');
}

function laurelSvg(className) {
  return [
    '<svg class="laurel ' + className + '" viewBox="0 0 82 126" aria-hidden="true" focusable="false">',
    '  <path d="M55 8 C30 22 18 48 21 77 C24 99 34 114 48 122" fill="none" stroke="currentColor" stroke-width="1.15"/>',
    '  <path d="M47 18 L33 21 M40 32 L26 37 M35 47 L21 53 M32 63 L18 70 M31 79 L18 87 M33 95 L22 104 M38 110 L29 119" fill="none" stroke="currentColor" stroke-width="1.05"/>',
    '  <path d="M47 18 C42 13 44 8 49 6 M40 32 C34 27 35 21 40 19 M35 47 C28 42 28 35 33 33 M32 63 C25 57 24 50 30 47 M31 79 C24 73 24 65 30 62 M33 95 C27 89 28 81 34 79 M38 110 C33 104 35 97 41 95" fill="none" stroke="currentColor" stroke-width="1.05"/>',
    '</svg>'
  ].join('\n');
}

function heroMarkup(assetBase) {
  return [
    '<picture class="hero-media">',
    '  <source media="(max-width: 700px)" srcset="' +
      data.assetUrl(assetBase, data.HERO.file, 768) + '">',
    '  <img src="' + data.assetUrl(assetBase, data.HERO.file, 1920) + '"',
    '       alt="' + escapeHtml(data.HERO.alt) + '"',
    '       loading="eager" fetchpriority="high" decoding="async">',
    '</picture>'
  ].join('\n      ');
}

function awardMarkup() {
  return [
    '<section class="award-band" aria-label="Award">',
    '  <div class="award-inner">',
    laurelSvg('laurel-left'),
    '    <div class="award-copy">',
    '      <p class="award-kicker">DAW AWARD / 2024</p>',
    '      <p class="award-title">' + escapeHtml(data.HERO.awardLead) + '</p>',
    '      <p class="award-note">' + escapeHtml(data.HERO.awardNote) + '</p>',
    '      <a class="award-link" href="' + data.LINKS.award + '" target="_blank" rel="noopener">Visit Award Page <span aria-hidden="true">↗</span></a>',
    '    </div>',
    laurelSvg('laurel-right'),
    '  </div>',
    '</section>'
  ].join('\n');
}

function sectionHead(index, title, note, id) {
  return [
    '<div class="sec-head reveal">',
    '  <span class="sec-index">' + index + '</span>',
    '  <span class="sec-rule" aria-hidden="true"></span>',
    '  <h2' + (id ? ' id="' + id + '"' : '') + '>' + escapeHtml(title) + '</h2>',
    '  <span class="sec-note">' + escapeHtml(note) + '</span>',
    '</div>'
  ].join('\n');
}

function overviewMarkup(assetBase) {
  const blocks = data.OVERVIEW.map((item, itemIndex) => {
    const paragraphs = item.paragraphs.map(text =>
      '          <p>' + escapeHtml(text) + '</p>').join('\n');
    return [
      '        <article class="brief-block' + (itemIndex === 2 ? ' brief-block--concept' : '') + '">',
      '          <h3><span aria-hidden="true"></span>' + escapeHtml(item.label) + '</h3>',
      paragraphs,
      '        </article>'
    ].join('\n');
  });

  return [
    '<section class="section overview" aria-labelledby="overview-title">',
    '  <div class="wrap">',
    sectionHead('01', 'OVERVIEW', 'LATAKIA / MEDITERRANEAN', 'overview-title'),
    '    <div class="overview-grid">',
    '      <figure class="overview-figure overview-figure--a reveal">',
    '        <picture>',
    '          <source media="(max-width: 700px)" srcset="' +
      data.assetUrl(assetBase, 'brief-1', 640, 'png') + '">',
    '          <img src="' + data.assetUrl(assetBase, 'brief-1', 960, 'png') + '"',
    '               alt="The new angular research building rising above the coastal site"',
    '               loading="lazy" decoding="async">',
    '        </picture>',
    '      </figure>',
    '      <div class="overview-copy reveal">',
    blocks[0],
    blocks[1],
    '      </div>',
    '      <div class="overview-concept reveal">',
    blocks[2],
    '      </div>',
    '      <figure class="overview-figure overview-figure--b reveal">',
    '        <picture>',
    '          <source media="(max-width: 700px)" srcset="' +
      data.assetUrl(assetBase, 'brief-2', 640, 'png') + '">',
    '          <img src="' + data.assetUrl(assetBase, 'brief-2', 960, 'png') + '"',
    '               alt="Aerial view of the coastal site between the sea and the city"',
    '               loading="lazy" decoding="async">',
    '        </picture>',
    '      </figure>',
    '    </div>',
    '  </div>',
    '</section>'
  ].join('\n');
}

function developmentMarkup() {
  const cards = data.SKETCHES.map((sketch, index) => [
    '      <figure class="sketch-card reveal' + (index >= 4 ? ' sketch-card--cad' : '') + '"',
    '              data-index="' + index + '" tabindex="0" role="button" aria-expanded="false"',
    '              aria-label="' + escapeHtml(sketch.code) + ' insight">',
    '        <div class="sketch-image">',
    '          <img src="' + data.sketchUrl(sketch) + '" alt="' + escapeHtml(sketch.code) +
      ' process drawing" loading="lazy" decoding="async">',
    '        </div>',
    '        <figcaption class="sketch-label"><span>' + escapeHtml(sketch.code) +
      '</span><i aria-hidden="true">+</i></figcaption>',
    '        <div class="sketch-insight">',
    '          <span class="sketch-insight-kicker">INSIGHT / ' + escapeHtml(sketch.short) + '</span>',
    '          <p>' + escapeHtml(sketch.text) + '</p>',
    '          <span class="sketch-insight-close" aria-hidden="true">CLOSE ×</span>',
    '        </div>',
    '      </figure>'
  ].join('\n')).join('\n');

  return [
    '<section class="section development" aria-labelledby="development-title">',
    '  <div class="wrap">',
    sectionHead('02', 'Project Development Stages', '08 SKETCHES', 'development-title'),
    '    <div class="development-head reveal">',
    '      <p class="section-lede">' + escapeHtml(data.DEVELOPMENT.intro) + '</p>',
    '      <p class="development-hint"><span class="hint-desktop">— ' +
      escapeHtml(data.DEVELOPMENT.hint) + ' —</span><span class="hint-mobile">— PROCESS NOTES —</span></p>',
    '    </div>',
    '    <div class="sketch-grid">',
    cards,
    '    </div>',
    '  </div>',
    '</section>'
  ].join('\n');
}

function layoutMarkup(assetBase) {
  const paragraph = data.POSTER.paragraphs.map(text =>
    '      <p>' + escapeHtml(text) + '</p>').join('\n');
  return [
    '<section class="section layout" aria-labelledby="layout-title">',
    '  <div class="wrap">',
    sectionHead('03', 'Project Layout', '440 × 160 CM', 'layout-title'),
    '    <div class="layout-copy reveal">',
    paragraph,
    '    </div>',
    '    <figure class="poster-frame reveal">',
    '      <div class="poster-hud"><span>PROJECT LAYOUT / 440 × 160 CM</span>' +
      '<span>PLANS / SECTIONS / RENDERS</span></div>',
    '      <picture>',
    '        <source media="(max-width: 700px)" srcset="' +
      data.assetUrl(assetBase, data.POSTER.file, 768) + '">',
    '        <img src="' + data.assetUrl(assetBase, data.POSTER.file, 1280) + '"',
    '             srcset="' + data.assetUrl(assetBase, data.POSTER.file, 1280) + ' 1280w, ' +
      data.assetUrl(assetBase, data.POSTER.file, 2048) + ' 2048w"',
    '             sizes="(max-width: 700px) 100vw, 1100px"',
    '             alt="' + escapeHtml(data.POSTER.alt) + '" loading="lazy" decoding="async">',
    '      </picture>',
    '      <figcaption>',
    '        <span>' + escapeHtml(data.POSTER.caption) + '</span>',
    '      </figcaption>',
    '    </figure>',
    '  </div>',
    '</section>'
  ].join('\n');
}

function bookMarkup() {
  const sheets = [];

  // Seven double-sided sheets = fourteen pages. The eighth sheet is the
  // designed closing page that faces the back cover in the final spread.
  for (let index = 0; index < data.BROCHURE.length; index += 2) {
    const front = data.BROCHURE[index];
    const back = data.BROCHURE[index + 1];
    sheets.push([
      '        <div class="sheet" data-sheet="' + index / 2 + '" style="z-index:' +
        (100 - index / 2) + '">',
      '          <figure class="sheet-face sheet-front" data-page="' + index + '">',
      '            <img' + (index === 0
        ? ' src="' + data.brochureUrl(front) + '" alt="Project brochure page 1: COVER (English)" loading="eager" fetchpriority="high"'
        : ' alt="Project brochure page ' + (index + 1) + '"') + ' decoding="async">',
      '          </figure>',
      back ? [
        '          <figure class="sheet-face sheet-back" data-page="' + (index + 1) + '">',
        '            <img alt="Project brochure page ' + (index + 2) + '" decoding="async">',
        '          </figure>'
      ].join('\n') : '',
      '        </div>'
    ].filter(Boolean).join('\n'));
  }

  sheets.push([
    '        <div class="sheet sheet-end" data-sheet="7" style="z-index:93">',
    '          <figure class="sheet-face sheet-front">',
    '            <div class="book-end-page">',
    '              <span>MRC-X</span>',
    '              <small id="bookEndLabel">END OF BROCHURE / 14 PAGES</small>',
    '            </div>',
    '          </figure>',
    '        </div>'
  ].join('\n'));

  const bookData = {
    en: data.BROCHURE.map(page => ({ src: data.brochureUrl(page), title: page.title })),
    ar: data.BROCHURE_AR.map(page => ({ src: data.brochureUrl(page), title: page.title }))
  };

  return [
    '<section class="section brochure" aria-labelledby="brochure-title">',
    '  <div class="wrap">',
    sectionHead('04', 'Project Brochure', '14 PAGES / EN + AR', 'brochure-title'),
    '    <div class="brochure-head reveal">',
    '      <p class="section-lede">The complete project brochure, from the cover and concept to the site, plans, sections, renders and references.</p>',
    '      <p class="brochure-hint">TURN THE PAGES / SWIPE OR USE THE ARROWS</p>',
    '    </div>',
    '    <div class="book-shell reveal">',
    '      <div class="book-stage" id="bookStage" tabindex="0" role="region" aria-label="Project brochure book reader">',
    '        <button class="book-arrow book-prev" id="bookPrev" type="button" aria-label="Previous brochure page" disabled>‹</button>',
    '        <div class="book" id="book">',
    sheets.join('\n'),
    '          <span class="book-spine" aria-hidden="true"></span>',
    '        </div>',
    '        <div class="single-book" id="singleBook" hidden>',
    '          <div class="single-page"><img id="singleImage" src="' + data.brochureUrl(data.BROCHURE[0]) +
      '" alt="Project brochure page 1: COVER (English)" decoding="async"></div>',
    '          <div class="single-leaf" id="singleLeaf" aria-hidden="true">',
    '            <div class="single-leaf-face single-leaf-front"><img id="singleLeafFront" alt="" decoding="async"></div>',
    '            <div class="single-leaf-face single-leaf-back"><img id="singleLeafBack" alt="" decoding="async"></div>',
    '          </div>',
    '        </div>',
    '        <button class="book-arrow book-next" id="bookNext" type="button" aria-label="Next brochure page">›</button>',
    '      </div>',
    '      <div class="book-hud">',
    '        <span id="bookCount" aria-live="polite">01 / 14</span>',
    '        <span id="bookTitle">COVER</span>',
    '      </div>',
    '      <div class="book-progress" aria-hidden="true"><span id="bookProgress"></span></div>',
    '      <div class="book-meta">',
    '        <button class="book-start" id="bookStart" type="button">START <span aria-hidden="true">→</span></button>',
    '        <span class="book-note" id="bookNote">14 PAGES / EN + AR</span>',
    '        <button class="book-lang" id="bookLang" type="button" aria-label="Switch brochure language">العربية / AR</button>',
    '      </div>',
    '    </div>',
    '  </div>',
    '</section>',
    '<script>window.__MRC_BROCHURE__ = ' + JSON.stringify(bookData).replace(/</g, '\\u003c') + ';</script>'
  ].join('\n');
}

function videoMarkup() {
  return [
    '<section class="section video" aria-labelledby="video-title">',
    '  <div class="wrap">',
    sectionHead('05', 'VEDIO', 'PROJECT FILM / ' + data.VIDEO.duration, 'video-title'),
    '    <div class="video-frame reveal">',
    '      <iframe src="' + data.vimeoEmbedUrl() + '"',
    '              title="' + escapeHtml(data.VIDEO.title) + '"',
    '              loading="lazy" allowfullscreen',
    '              allow="autoplay; fullscreen; picture-in-picture; encrypted-media"></iframe>',
    '    </div>',
    '    <div class="video-meta reveal">',
    '      <span>PROJECT FILM / MRC-X</span>',
    '      <a href="' + data.VIDEO.url + '" target="_blank" rel="noopener">Watch on Vimeo <span aria-hidden="true">↗</span></a>',
    '    </div>',
    '  </div>',
    '</section>'
  ].join('\n');
}

function rendersMarkup() {
  const dots = data.RENDERS.map((render, index) => [
    '        <button class="render-dot' + (index === 0 ? ' is-active' : '') + '" type="button"',
    '                data-index="' + index + '"',
    '                data-full="' + data.renderUrl(render.id) + '"',
    '                data-phone="' + data.renderThumbUrl(render.id) + '"',
    '                data-code="' + escapeHtml(render.code) + '"',
    '                data-label="' + escapeHtml(render.label) + '"',
    '                data-alt="' + escapeHtml(render.alt) + '"',
    '                aria-label="Show render ' + (index + 1) + ': ' + escapeHtml(render.label) + '"></button>'
  ].join('\n')).join('\n');

  return [
    '<section class="section renders" aria-labelledby="renders-title">',
    '  <div class="wrap">',
    sectionHead('06', 'RENDERS', '14 FRAMES', 'renders-title'),
    '    <p class="renders-note reveal"><span>Note:</span> ' + escapeHtml(data.RENDERS_NOTE) + '</p>',
    '    <div class="render-shell reveal" id="renderShell">',
    '      <div class="render-stage">',
    '        <img class="render-stage-image" id="renderStageImage" src="' +
      data.renderUrl(data.RENDERS[0].id) + '" alt="' + escapeHtml(data.RENDERS[0].alt) +
      '" loading="eager" decoding="async">',
    '        <div class="render-hud"><span id="renderCode">MRC-01</span><span id="renderFrame">01 / 14</span></div>',
    '        <button class="render-fs" id="renderFsButton" type="button" aria-label="Open render full screen">⛶</button>',
    '        <button class="render-arrow prev" id="renderPrev" type="button" aria-label="Previous render">‹</button>',
    '        <button class="render-arrow next" id="renderNext" type="button" aria-label="Next render">›</button>',
    '        <span class="render-caption" id="renderLabel">' + escapeHtml(data.RENDERS[0].label) + '</span>',
    '      </div>',
    '      <div class="render-dots" id="renderDots" role="group" aria-label="Choose a render">',
    dots,
    '      </div>',
    '      <div class="render-foot">',
    '        <span id="renderCounter">01 / 14</span>',
    '        <a href="' + data.LINKS.project + '" target="_blank" rel="noopener">Visit Project Website <span aria-hidden="true">↗</span></a>',
    '      </div>',
    '    </div>',
    '  </div>',
    '</section>'
  ].join('\n');
}

function toolsMarkup() {
  return data.TOOLS.map(tool => [
    '      <div class="tool">',
    '        <img src="' + data.toolUrl(tool.id) + '" alt="' + escapeHtml(tool.name) +
      ' Logo" loading="lazy" decoding="async">',
    '        <span>' + escapeHtml(tool.name) + '</span>',
    '      </div>'
  ].join('\n')).join('\n');
}

function toolsSectionMarkup() {
  return [
    '<section class="section tools" aria-labelledby="tools-title">',
    '  <div class="wrap">',
    sectionHead('07', 'TOOLS USED', 'WORKFLOW', 'tools-title'),
    '    <div class="tools-row reveal" aria-label="Software used">',
    toolsMarkup(),
    '    </div>',
    '  </div>',
    '</section>'
  ].join('\n');
}

function renderViewerMarkup() {
  return [
    '<div class="render-viewer" id="renderViewer" hidden role="dialog" aria-modal="true"',
    '     aria-label="Full-screen render viewer">',
    '  <div class="rv-backdrop" id="rvBackdrop"></div>',
    '  <img class="rv-image" id="rvImage" alt="" decoding="async">',
    '  <div class="rv-top"><span id="rvCode">MRC-01</span><span id="rvCount">01 / 14</span>',
    '    <button class="rv-close" id="rvClose" type="button" aria-label="Close render">×</button></div>',
    '  <button class="rv-arrow prev" id="rvPrev" type="button" aria-label="Previous render">‹</button>',
    '  <button class="rv-arrow next" id="rvNext" type="button" aria-label="Next render">›</button>',
    '  <span class="rv-hint">SWIPE OR USE ARROW KEYS · ESC TO CLOSE</span>',
    '</div>'
  ].join('\n');
}

function buildPage(assetBase) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="dark">
<title>${escapeHtml(data.PAGE_TITLE)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&amp;family=IBM+Plex+Mono:wght@400;500&amp;family=Space+Grotesk:wght@300;400;500;600;700&amp;display=swap" rel="stylesheet">
<style>
  :root {
    --bg: #050b10;
    --bg-2: #07131a;
    --bg-3: #0a1720;
    --ink: #eef5f6;
    --muted: rgba(238, 245, 246, 0.64);
    --faint: rgba(238, 245, 246, 0.4);
    --line: rgba(238, 245, 246, 0.16);
    --line-soft: rgba(238, 245, 246, 0.08);
    --cyan: #5ad0d8;
    --aqua: #1b8e96;
    --signal: #e5533d;
    --sand: #c0ad91;
    --mono: 'IBM Plex Mono', 'Courier New', monospace;
    --serif: 'Instrument Serif', Georgia, serif;
    --pad: clamp(22px, 6vw, 60px);
    --section-y: clamp(54px, 8vw, 96px);
  }

  * { box-sizing: border-box; }
  html { background: var(--bg); -webkit-text-size-adjust: 100%; }

  body {
    margin: 0;
    min-height: 100vh;
    overflow-x: hidden;
    background-color: var(--bg);
    background-image:
      radial-gradient(1100px 660px at 88% 0%, rgba(90, 208, 216, 0.075), transparent 64%),
      radial-gradient(820px 520px at 0% 42%, rgba(229, 83, 61, 0.035), transparent 66%),
      repeating-radial-gradient(ellipse at 82% 16%, transparent 0 84px, rgba(90, 208, 216, 0.022) 85px 86px);
    color: var(--ink);
    font-family: 'Space Grotesk', Arial, sans-serif;
    font-weight: 400;
    -webkit-font-smoothing: antialiased;
    text-rendering: optimizeLegibility;
  }

  img { max-width: 100%; }

  main {
    display: flex;
    flex-direction: column;
    min-height: 100vh;
    width: 100%;
  }

  .wrap {
    width: 100%;
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 var(--pad);
  }

  a { color: inherit; }

  /* ---------------------------------------------------------------- hero */
  .hero {
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    min-height: 800px;
    overflow: hidden;
    padding: 0 var(--pad);
    border-bottom: 1px solid var(--line);
    isolation: isolate;
  }

  .hero-media,
  .hero-media img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }

  .hero-media img {
    display: block;
    object-fit: cover;
    object-position: center 54%;
    filter: brightness(0.72) contrast(1.05) saturate(0.9);
    animation: hero-drift 36s ease-in-out infinite alternate;
  }

  @keyframes hero-drift {
    from { transform: scale(1.02); }
    to { transform: scale(1.08); }
  }

  .hero-shade {
    position: absolute;
    inset: 0;
    z-index: 1;
    background:
      linear-gradient(90deg,
        rgba(5, 11, 16, 0.92) 0%,
        rgba(5, 11, 16, 0.6) 40%,
        rgba(5, 11, 16, 0.1) 72%,
        rgba(5, 11, 16, 0.28) 100%),
      linear-gradient(180deg,
        rgba(5, 11, 16, 0.6) 0%,
        rgba(5, 11, 16, 0.16) 36%,
        rgba(5, 11, 16, 0.7) 80%,
        var(--bg) 100%);
  }

  .hero-contours {
    position: absolute;
    inset: 0;
    z-index: 1;
    background-image:
      repeating-radial-gradient(ellipse at 78% 64%, transparent 0 48px, rgba(90, 208, 216, 0.075) 49px 50px),
      linear-gradient(rgba(238, 245, 246, 0.035) 1px, transparent 1px),
      linear-gradient(90deg, rgba(238, 245, 246, 0.035) 1px, transparent 1px);
    background-size: auto, 90px 90px, 90px 90px;
    -webkit-mask-image: linear-gradient(180deg, transparent, #000 26%, #000 78%, transparent);
    mask-image: linear-gradient(180deg, transparent, #000 26%, #000 78%, transparent);
    opacity: 0.75;
    pointer-events: none;
  }

  .hero-frame {
    position: absolute;
    inset: 16px;
    z-index: 2;
    pointer-events: none;
    opacity: 0.48;
    background:
      linear-gradient(var(--faint), var(--faint)) left top / 26px 1px no-repeat,
      linear-gradient(var(--faint), var(--faint)) left top / 1px 26px no-repeat,
      linear-gradient(var(--faint), var(--faint)) right top / 26px 1px no-repeat,
      linear-gradient(var(--faint), var(--faint)) right top / 1px 26px no-repeat,
      linear-gradient(var(--faint), var(--faint)) left bottom / 26px 1px no-repeat,
      linear-gradient(var(--faint), var(--faint)) left bottom / 1px 26px no-repeat,
      linear-gradient(var(--faint), var(--faint)) right bottom / 26px 1px no-repeat,
      linear-gradient(var(--faint), var(--faint)) right bottom / 1px 26px no-repeat;
  }

  .hero-top,
  .hero-bottom {
    position: relative;
    z-index: 2;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 18px;
    font-family: var(--mono);
    font-size: 9px;
    letter-spacing: 0.18em;
    color: rgba(238, 245, 246, 0.62);
    text-transform: uppercase;
  }

  .hero-top { padding-top: 25px; }
  .hero-bottom { padding-bottom: 19px; }

  .hero-top .dot {
    display: inline-block;
    width: 5px;
    height: 5px;
    margin-right: 8px;
    border-radius: 50%;
    background: var(--cyan);
    vertical-align: middle;
  }

  .hero-content {
    position: relative;
    z-index: 2;
    width: 100%;
    padding: 38px 0 26px;
  }

  .hero-kicker {
    display: inline-flex;
    align-items: center;
    gap: 12px;
    margin: 0 0 20px;
    font-family: var(--mono);
    font-size: 9px;
    font-weight: 500;
    letter-spacing: 0.22em;
    color: var(--cyan);
    text-transform: uppercase;
    animation: rise 0.8s 0.05s both;
  }

  .hero-kicker::before,
  .hero-kicker::after {
    content: '';
    display: block;
    width: 34px;
    height: 1px;
    background: rgba(90, 208, 216, 0.5);
  }

  .hero h1 {
    margin: 0;
    font-size: clamp(64px, 12.6vw, 164px);
    font-weight: 600;
    line-height: 0.79;
    letter-spacing: -0.055em;
    text-transform: uppercase;
    text-shadow: 0 24px 70px rgba(0, 0, 0, 0.45);
    animation: rise 0.9s 0.12s both;
  }

  .hero h1 span { display: block; }
  .hero h1 .accent {
    color: var(--cyan);
    text-shadow: 0 0 44px rgba(90, 208, 216, 0.18);
  }

  .hero-meta {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px 16px;
    margin: 22px 0 0;
    font-family: var(--mono);
    font-size: 8px;
    letter-spacing: 0.14em;
    color: rgba(238, 245, 246, 0.64);
    text-transform: uppercase;
    animation: rise 0.9s 0.26s both;
  }

  .hero-meta .sep { width: 24px; height: 1px; background: rgba(238, 245, 246, 0.3); }

  .hero-sonar {
    position: absolute;
    right: var(--pad);
    bottom: 92px;
    z-index: 2;
    width: 126px;
    height: 126px;
    border: 1px solid rgba(90, 208, 216, 0.3);
    border-radius: 50%;
    animation: rise 0.9s 0.36s both;
  }

  .hero-sonar::before,
  .hero-sonar::after {
    content: '';
    position: absolute;
    inset: 18px;
    border: 1px solid rgba(90, 208, 216, 0.18);
    border-radius: 50%;
  }

  .hero-sonar::after { inset: 40px; border-color: rgba(90, 208, 216, 0.26); }

  .hero-sonar-sweep {
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background: conic-gradient(from 0deg, rgba(90, 208, 216, 0.32), transparent 24%, transparent 100%);
    animation: sweep 7s linear infinite;
    -webkit-mask: radial-gradient(circle, #000 0 64%, transparent 65%);
    mask: radial-gradient(circle, #000 0 64%, transparent 65%);
  }

  .hero-sonar-label {
    position: absolute;
    left: 0;
    right: 0;
    bottom: -20px;
    text-align: center;
    font-family: var(--mono);
    font-size: 7px;
    letter-spacing: 0.14em;
    color: var(--faint);
    text-transform: uppercase;
  }

  @keyframes sweep { to { transform: rotate(360deg); } }

  @keyframes rise {
    from { opacity: 0; transform: translateY(16px); }
    to { opacity: 1; transform: translateY(0); }
  }

  /* --------------------------------------------------------------- award */
  .award-band {
    position: relative;
    border-bottom: 1px solid var(--line-soft);
    background:
      radial-gradient(700px 220px at 50% 0%, rgba(192, 173, 145, 0.08), transparent 70%),
      linear-gradient(180deg, rgba(7, 19, 26, 0.8), rgba(5, 11, 16, 0.96));
  }

  .award-inner {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: clamp(20px, 5vw, 54px);
    width: 100%;
    max-width: 980px;
    margin: 0 auto;
    padding: 49px var(--pad) 43px;
  }

  .laurel {
    flex: 0 0 auto;
    width: 70px;
    height: 108px;
    color: var(--sand);
    opacity: 0.86;
  }

  .laurel-right { transform: scaleX(-1); }

  .award-copy { max-width: 560px; text-align: center; }

  .award-kicker {
    margin: 0 0 8px;
    font-family: var(--mono);
    font-size: 8px;
    letter-spacing: 0.2em;
    color: var(--signal);
    text-transform: uppercase;
  }

  .award-title {
    margin: 0;
    font-family: var(--serif);
    font-size: clamp(24px, 3.2vw, 40px);
    font-style: italic;
    line-height: 1.06;
    letter-spacing: -0.01em;
    color: var(--ink);
  }

  .award-note {
    margin: 6px 0 14px;
    font-family: var(--mono);
    font-size: 8px;
    line-height: 1.6;
    letter-spacing: 0.14em;
    color: var(--faint);
    text-transform: uppercase;
  }

  .award-link,
  .text-link {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding-bottom: 3px;
    border-bottom: 1px solid var(--cyan);
    color: var(--ink);
    font-family: var(--mono);
    font-size: 8px;
    letter-spacing: 0.14em;
    text-decoration: none;
    text-transform: uppercase;
  }

  .award-link:hover,
  .text-link:hover { color: var(--cyan); }

  /* -------------------------------------------------------------- sections */
  .section {
    width: 100%;
    padding: var(--section-y) 0;
    border-bottom: 1px solid var(--line-soft);
  }

  .sec-head {
    display: flex;
    align-items: baseline;
    gap: 12px;
    padding-top: 13px;
    border-top: 1px solid var(--line);
  }

  .sec-index {
    font-family: var(--mono);
    font-size: 10px;
    font-weight: 500;
    letter-spacing: 0.16em;
    color: var(--cyan);
  }

  .sec-rule {
    width: 34px;
    height: 1px;
    background: var(--line);
    transform: translateY(-5px);
  }

  .sec-head h2 {
    margin: 0 auto 0 0;
    font-size: clamp(38px, 5.6vw, 76px);
    font-weight: 500;
    line-height: 0.9;
    letter-spacing: -0.045em;
  }

  .sec-note {
    font-family: var(--mono);
    font-size: 8px;
    letter-spacing: 0.14em;
    color: var(--faint);
    text-align: right;
    text-transform: uppercase;
    white-space: nowrap;
  }

  .section-lede {
    max-width: 780px;
    margin: 26px 0 0;
    color: var(--muted);
    font-size: clamp(14px, 1.4vw, 17px);
    line-height: 1.72;
  }

  /* ------------------------------------------------------------- overview */
  .overview-grid {
    display: grid;
    grid-template-columns: repeat(12, minmax(0, 1fr));
    gap: clamp(24px, 3.4vw, 44px);
    align-items: start;
    margin-top: 34px;
  }

  .overview-figure {
    margin: 0;
    align-self: start;
  }

  .overview-figure--a { grid-column: 1 / span 7; grid-row: 1; }
  .overview-copy { grid-column: 8 / span 5; grid-row: 1; }
  .overview-concept { grid-column: 1 / span 5; grid-row: 2; }
  .overview-figure--b { grid-column: 6 / span 7; grid-row: 2; }

  .overview-figure picture,
  .overview-figure img { display: block; width: 100%; }

  .overview-figure img {
    height: auto;
    filter: drop-shadow(0 28px 42px rgba(0, 0, 0, 0.34));
  }

  .overview-copy,
  .overview-concept { padding-top: 6px; }

  .brief-block + .brief-block {
    margin-top: 28px;
    padding-top: 24px;
    border-top: 1px solid var(--line-soft);
  }

  .brief-block h3 {
    display: flex;
    align-items: center;
    gap: 9px;
    margin: 0 0 10px;
    color: var(--ink);
    font-size: 14px;
    font-weight: 500;
    letter-spacing: -0.01em;
  }

  .brief-block h3 span {
    display: block;
    flex: 0 0 auto;
    width: 5px;
    height: 5px;
    background: var(--cyan);
  }

  .brief-block p {
    margin: 0 0 14px;
    color: var(--muted);
    font-size: clamp(13px, 1.25vw, 15.5px);
    font-weight: 300;
    line-height: 1.82;
  }

  .brief-block p:last-child { margin-bottom: 0; }

  /* ---------------------------------------------------------- development */
  .development-head {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 26px;
    margin: 28px 0 26px;
  }

  .development-head .section-lede { margin: 0; max-width: 730px; }

  .development-hint {
    flex: 0 0 auto;
    margin: 0 0 4px;
    font-family: var(--mono);
    font-size: 8px;
    letter-spacing: 0.16em;
    color: var(--faint);
    text-transform: uppercase;
    white-space: nowrap;
  }

  .hint-mobile { display: none; }

  .sketch-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 12px;
  }

  .sketch-card {
    position: relative;
    margin: 0;
    aspect-ratio: 321 / 497;
    overflow: hidden;
    border: 1px solid var(--line);
    background: var(--bg-2);
    cursor: pointer;
    outline: none;
    isolation: isolate;
  }

  .sketch-card:focus-visible { outline: 2px solid var(--cyan); outline-offset: 3px; }

  .sketch-image,
  .sketch-image img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }

  .sketch-image img {
    display: block;
    object-fit: cover;
    filter: saturate(0.86) contrast(1.03);
    transition: transform 0.7s cubic-bezier(0.22, 0.61, 0.36, 1), filter 0.4s ease;
  }

  .sketch-card--cad .sketch-image img { filter: saturate(0.8) brightness(0.94); }
  .sketch-card:hover .sketch-image img,
  .sketch-card:focus-visible .sketch-image img { transform: scale(1.045); filter: saturate(1) contrast(1.05); }

  .sketch-label {
    position: absolute;
    top: 11px;
    left: 12px;
    right: 12px;
    z-index: 2;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    color: rgba(255, 255, 255, 0.9);
    font-size: clamp(16px, 1.7vw, 23px);
    font-weight: 700;
    letter-spacing: -0.045em;
    text-shadow: 0 2px 14px rgba(0, 0, 0, 0.36);
  }

  .sketch-label i {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 25px;
    height: 25px;
    border: 1px solid rgba(255, 255, 255, 0.36);
    border-radius: 50%;
    font-family: var(--mono);
    font-size: 14px;
    font-style: normal;
    font-weight: 400;
    transition: transform 0.3s ease, border-color 0.3s ease;
  }

  .sketch-card:hover .sketch-label i,
  .sketch-card:focus-visible .sketch-label i,
  .sketch-card.is-open .sketch-label i { transform: rotate(45deg); border-color: var(--cyan); color: var(--cyan); }

  .sketch-insight {
    position: absolute;
    inset: 0;
    z-index: 3;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    padding: 18px 16px 16px;
    background:
      linear-gradient(180deg, rgba(5, 11, 16, 0.1) 0%, rgba(5, 11, 16, 0.72) 46%, rgba(5, 11, 16, 0.96) 100%);
    opacity: 0;
    transform: translateY(12px);
    pointer-events: none;
    transition: opacity 0.36s ease, transform 0.36s cubic-bezier(0.22, 0.61, 0.36, 1);
  }

  .sketch-card:hover .sketch-insight,
  .sketch-card:focus-visible .sketch-insight,
  .sketch-card.is-open .sketch-insight { opacity: 1; transform: translateY(0); }

  .sketch-insight-kicker {
    margin-bottom: 8px;
    color: var(--cyan);
    font-family: var(--mono);
    font-size: 8px;
    letter-spacing: 0.16em;
    text-transform: uppercase;
  }

  .sketch-insight p {
    margin: 0;
    color: rgba(238, 245, 246, 0.9);
    font-size: clamp(10px, 0.95vw, 11.5px);
    line-height: 1.55;
  }

  .sketch-insight-close {
    display: block;
    margin-top: 12px;
    color: var(--faint);
    font-family: var(--mono);
    font-size: 7px;
    letter-spacing: 0.14em;
  }

  .sketch-card--cad .sketch-insight { background: linear-gradient(180deg, rgba(5, 11, 16, 0.16), rgba(5, 11, 16, 0.82) 42%, rgba(5, 11, 16, 0.97)); }

  /* --------------------------------------------------------------- layout */
  .layout-copy {
    max-width: 780px;
    margin-top: 28px;
    color: var(--muted);
    font-size: clamp(14px, 1.35vw, 16.5px);
    line-height: 1.78;
  }

  .layout-copy p { margin: 0; }

  .poster-frame {
    margin: 28px 0 0;
    padding: 9px;
    border: 1px solid var(--line);
    background: rgba(7, 19, 26, 0.72);
  }

  .poster-hud {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    padding: 1px 1px 9px;
    color: var(--faint);
    font-family: var(--mono);
    font-size: 8px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }

  .poster-frame picture,
  .poster-frame img { display: block; width: 100%; }

  .poster-frame img { aspect-ratio: 440 / 160; object-fit: cover; }

  .poster-frame figcaption {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 9px 1px 1px;
    color: var(--faint);
    font-family: var(--mono);
    font-size: 7px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }

  .video-meta a,
  .render-foot a {
    color: var(--ink);
    font-family: var(--mono);
    font-size: 8px;
    letter-spacing: 0.12em;
    text-decoration: none;
    text-transform: uppercase;
    border-bottom: 1px solid rgba(90, 208, 216, 0.6);
    padding-bottom: 2px;
  }

  .video-meta a:hover,
  .render-foot a:hover { color: var(--cyan); }

  /* ------------------------------------------------------------- brochure */
  .brochure-head {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 26px;
    margin: 28px 0 10px;
  }

  .brochure-head .section-lede { margin: 0; max-width: 730px; }

  .brochure-hint {
    flex: 0 0 auto;
    margin: 0 0 4px;
    color: var(--faint);
    font-family: var(--mono);
    font-size: 8px;
    letter-spacing: 0.15em;
    text-transform: uppercase;
    white-space: nowrap;
  }

  .book-shell { margin-top: 16px; }

  .book-stage {
    --page-w: clamp(320px, 41vw, 500px);
    --page-h: calc(var(--page-w) * 891 / 630);
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: calc(var(--page-h) + 74px);
    overflow: hidden;
    perspective: 2400px;
    background:
      radial-gradient(ellipse at 50% 48%, rgba(90, 208, 216, 0.11), transparent 54%),
      linear-gradient(180deg, transparent, rgba(238, 245, 246, 0.018) 50%, transparent);
    outline: none;
  }

  .book-stage:focus-visible { outline: 2px solid var(--cyan); outline-offset: -2px; }

  .book {
    position: relative;
    width: var(--page-w);
    height: var(--page-h);
    transform-style: preserve-3d;
    transition: transform 0.9s cubic-bezier(0.22, 0.61, 0.36, 1);
    filter: drop-shadow(0 42px 56px rgba(0, 0, 0, 0.58));
  }

  .book:hover { cursor: default; }

  .book.is-open { transform: translateX(-50%); }
  .book[hidden], .single-book[hidden] { display: none; }

  .book::before {
    content: '';
    position: absolute;
    left: -6px;
    top: 4px;
    bottom: -6px;
    width: 7px;
    border-radius: 2px 0 0 2px;
    background: repeating-linear-gradient(180deg, #c9c2b4 0 1px, #827d73 1px 2px);
    opacity: 0.3;
    transform: translateZ(-10px);
    pointer-events: none;
  }

  .sheet {
    position: absolute;
    inset: 0;
    transform-origin: right center;
    transform-style: preserve-3d;
    transition: transform 0.9s cubic-bezier(0.3, 0.1, 0.2, 1);
    will-change: transform;
  }

  .sheet.is-turning { z-index: 999 !important; }

  .sheet-face {
    position: absolute;
    inset: 0;
    margin: 0;
    overflow: hidden;
    background: #0b141a;
    -webkit-backface-visibility: hidden;
    backface-visibility: hidden;
    box-shadow: inset 0 0 0 1px rgba(238, 245, 246, 0.06);
  }

  .sheet-face img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    user-select: none;
    -webkit-user-drag: none;
  }

  .sheet-front::after {
    content: '';
    position: absolute;
    inset: 0;
    background:
      linear-gradient(90deg, rgba(0, 0, 0, 0.28), transparent 7%, transparent 92%, rgba(255, 255, 255, 0.05));
    pointer-events: none;
  }

  .sheet-back { transform: rotateY(180deg); }

  .sheet-end .sheet-front { transform: rotateY(0deg); }

  .book-end-page {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 11px;
    background:
      radial-gradient(ellipse at 50% 45%, rgba(90, 208, 216, 0.12), transparent 60%),
      linear-gradient(145deg, #0b1a22, #07131a);
    box-shadow: inset 0 0 0 1px rgba(238, 245, 246, 0.07);
    text-align: center;
  }

  .book-end-page span {
    color: var(--cyan);
    font-size: clamp(30px, 3.4vw, 46px);
    font-weight: 600;
    letter-spacing: -0.05em;
  }

  .book-end-page small {
    color: var(--faint);
    font-family: var(--mono);
    font-size: 8px;
    letter-spacing: 0.16em;
  }

  .book-spine {
    position: absolute;
    right: -1px;
    top: 0;
    bottom: 0;
    z-index: 1000;
    width: 2px;
    opacity: 0;
    background: rgba(0, 0, 0, 0.8);
    box-shadow: 0 0 34px 12px rgba(0, 0, 0, 0.5);
    transform: translateZ(20px);
    transition: opacity 0.6s ease;
    pointer-events: none;
  }

  .book.is-open .book-spine { opacity: 1; }

  .single-book {
    position: relative;
    width: min(100%, 380px);
    aspect-ratio: 630 / 891;
    height: auto;
    transform-style: preserve-3d;
    perspective: 1800px;
    filter: drop-shadow(0 36px 48px rgba(0, 0, 0, 0.58));
  }

  .single-page {
    position: absolute;
    inset: 0;
    overflow: hidden;
    background: #0b141a;
    box-shadow: inset 0 0 0 1px rgba(238, 245, 246, 0.07);
  }

  .single-page::before {
    content: '';
    position: absolute;
    right: 0;
    top: 0;
    bottom: 0;
    z-index: 2;
    width: 22px;
    background: linear-gradient(270deg, rgba(0, 0, 0, 0.36), transparent);
    pointer-events: none;
  }

  .single-page img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    user-select: none;
    -webkit-user-drag: none;
  }

  .single-leaf {
    position: absolute;
    inset: 0;
    z-index: 4;
    transform-origin: right center;
    transform-style: preserve-3d;
    visibility: hidden;
    transition: transform 0.62s cubic-bezier(0.3, 0.1, 0.2, 1);
    will-change: transform;
  }

  .single-leaf.is-visible { visibility: visible; }

  .single-leaf-face {
    position: absolute;
    inset: 0;
    overflow: hidden;
    background: #0b141a;
    -webkit-backface-visibility: hidden;
    backface-visibility: hidden;
    box-shadow: inset 0 0 0 1px rgba(238, 245, 246, 0.07);
  }

  .single-leaf-face img { display: block; width: 100%; height: 100%; object-fit: cover; }

  .single-leaf-back { transform: rotateY(180deg); }

  .book-arrow {
    position: absolute;
    top: 50%;
    z-index: 1001;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    padding: 0;
    border: 1px solid rgba(238, 245, 246, 0.24);
    border-radius: 50%;
    background: rgba(5, 11, 16, 0.58);
    color: var(--ink);
    font-family: var(--serif);
    font-size: 24px;
    line-height: 1;
    cursor: pointer;
    transform: translateY(-50%);
    -webkit-backdrop-filter: blur(7px);
    backdrop-filter: blur(7px);
    transition: border-color 0.2s ease, color 0.2s ease, opacity 0.2s ease;
  }

  .book-arrow:hover:not(:disabled) { border-color: var(--cyan); color: var(--cyan); }
  .book-arrow:disabled { opacity: 0.22; cursor: default; }
  .book-prev { left: max(10px, calc(50% - var(--page-w) / 2 - 58px)); }
  .book-next { right: max(10px, calc(50% - var(--page-w) / 2 - 58px)); }
  .book-stage.is-open .book-prev { left: max(10px, calc(50% - var(--page-w) - 58px)); }
  .book-stage.is-open .book-next { right: max(10px, calc(50% - var(--page-w) - 58px)); }

  .book-hud {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 16px;
    margin-top: 18px;
    font-family: var(--mono);
    font-size: 9px;
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }

  .book-hud span:first-child { color: var(--cyan); }
  .book-hud span:last-child { overflow: hidden; color: var(--faint); text-overflow: ellipsis; white-space: nowrap; }

  .book-progress {
    height: 1px;
    margin-top: 9px;
    background: var(--line-soft);
  }

  .book-progress span {
    display: block;
    width: 7.14%;
    height: 100%;
    background: linear-gradient(90deg, var(--aqua), var(--cyan));
    transition: width 0.5s ease;
  }

  .book-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    margin-top: 13px;
  }

  .book-note {
    color: var(--faint);
    font-family: var(--mono);
    font-size: 8px;
    letter-spacing: 0.13em;
    text-transform: uppercase;
  }

  .book-start {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 7px 11px;
    border: 1px solid rgba(238, 245, 246, 0.24);
    background: rgba(5, 11, 16, 0.55);
    color: var(--ink);
    font-family: var(--mono);
    font-size: 8px;
    letter-spacing: 0.14em;
    cursor: pointer;
    text-transform: uppercase;
    animation: blink 2.4s infinite;
  }

  .book-start:hover { border-color: var(--cyan); color: var(--cyan); }
  .book-start.is-hidden { display: none; }

  @keyframes blink {
    0%, 50%, 100% { opacity: 0.38; }
    25%, 75% { opacity: 1; }
  }

  .book-lang {
    flex: 0 0 auto;
    padding: 7px 10px;
    border: 1px solid rgba(238, 245, 246, 0.24);
    background: rgba(5, 11, 16, 0.55);
    color: var(--ink);
    font-family: var(--mono);
    font-size: 8px;
    letter-spacing: 0.12em;
    cursor: pointer;
    text-transform: uppercase;
  }

  .book-lang:hover { border-color: var(--cyan); color: var(--cyan); }

  /* ---------------------------------------------------------------- video */
  .video-frame {
    position: relative;
    aspect-ratio: 16 / 9;
    margin-top: 28px;
    overflow: hidden;
    border: 1px solid var(--line);
    background: #000;
  }

  .video-frame iframe {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    border: 0;
  }

  .video-meta {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 14px;
    margin-top: 11px;
    color: var(--faint);
    font-family: var(--mono);
    font-size: 8px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }

  /* -------------------------------------------------------------- renders */
  .renders-note {
    max-width: 880px;
    margin: 26px 0 0;
    color: var(--muted);
    font-size: clamp(13px, 1.3vw, 15.5px);
    line-height: 1.7;
  }

  .renders-note span {
    display: inline-block;
    margin-right: 4px;
    padding: 1px 4px;
    background: var(--signal);
    color: #fff;
    font-family: var(--mono);
    font-size: 10px;
    letter-spacing: 0.02em;
  }

  .render-shell { max-width: 1080px; margin: 26px auto 0; }

  .render-stage {
    position: relative;
    aspect-ratio: 16 / 9;
    overflow: hidden;
    border: 1px solid var(--line);
    background: #08131a;
  }

  .render-stage-image { display: block; width: 100%; height: 100%; object-fit: cover; }

  .render-hud {
    position: absolute;
    top: 10px;
    left: 10px;
    z-index: 3;
    display: flex;
    gap: 8px;
    padding: 5px 8px;
    border: 1px solid rgba(238, 245, 246, 0.16);
    background: rgba(5, 11, 16, 0.58);
    color: var(--ink);
    font-family: var(--mono);
    font-size: 8px;
    letter-spacing: 0.12em;
    -webkit-backdrop-filter: blur(6px);
    backdrop-filter: blur(6px);
  }

  .render-hud span:first-child { color: var(--cyan); }

  .render-fs {
    position: absolute;
    top: 10px;
    right: 10px;
    z-index: 3;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    padding: 0;
    border: 1px solid rgba(238, 245, 246, 0.24);
    background: rgba(5, 11, 16, 0.58);
    color: #fff;
    font-family: inherit;
    font-size: 15px;
    cursor: pointer;
    -webkit-backdrop-filter: blur(6px);
    backdrop-filter: blur(6px);
  }

  .render-fs:hover { border-color: var(--cyan); }

  .render-arrow {
    position: absolute;
    top: 50%;
    z-index: 3;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    padding: 0;
    border: 1px solid rgba(238, 245, 246, 0.24);
    border-radius: 50%;
    background: rgba(5, 11, 16, 0.52);
    color: #fff;
    font-family: var(--serif);
    font-size: 24px;
    line-height: 1;
    cursor: pointer;
    transform: translateY(-50%);
    -webkit-backdrop-filter: blur(6px);
    backdrop-filter: blur(6px);
    opacity: 0;
    transition: opacity 0.25s ease, border-color 0.25s ease;
  }

  .render-stage:hover .render-arrow,
  .render-stage:focus-within .render-arrow { opacity: 1; }
  .render-arrow:hover { border-color: var(--cyan); }
  .render-arrow.prev { left: 12px; }
  .render-arrow.next { right: 12px; }

  .render-caption {
    position: absolute;
    left: 12px;
    bottom: 11px;
    z-index: 3;
    color: rgba(238, 245, 246, 0.86);
    font-family: var(--mono);
    font-size: 8px;
    letter-spacing: 0.14em;
    text-shadow: 0 1px 4px #000;
  }

  .render-dots {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-wrap: wrap;
    gap: 7px;
    margin-top: 15px;
  }

  .render-dot {
    width: 8px;
    height: 8px;
    padding: 0;
    border: 1px solid rgba(238, 245, 246, 0.28);
    border-radius: 50%;
    background: transparent;
    cursor: pointer;
    transition: background 0.2s ease, border-color 0.2s ease, transform 0.2s ease;
  }

  .render-dot:hover { border-color: var(--cyan); transform: scale(1.25); }
  .render-dot.is-active { border-color: var(--cyan); background: var(--cyan); }

  .render-foot {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 14px;
    margin-top: 13px;
    color: var(--faint);
    font-family: var(--mono);
    font-size: 8px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }

  /* ---------------------------------------------------------------- tools */
  .tools-row {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 22px 30px;
    max-width: 760px;
    margin: 30px auto 0;
  }

  .tool { display: flex; flex-direction: column; align-items: center; gap: 8px; }

  .tool img {
    display: block;
    width: auto;
    height: 44px;
    object-fit: contain;
    filter: saturate(0.8);
    opacity: 0.9;
    transition: filter 0.3s ease, opacity 0.3s ease, transform 0.3s ease;
  }

  .tool span {
    color: var(--faint);
    font-family: var(--mono);
    font-size: 7px;
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }

  @media (hover: hover) {
    .tool img:hover { filter: none; opacity: 1; transform: translateY(-3px); }
  }

  /* ------------------------------------------------------------ copyright */
  .copyright {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-top: auto;
    padding: 18px var(--pad) 22px;
    color: var(--faint);
    font-family: var(--mono);
    font-size: 8px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }

  /* -------------------------------------------------------- render viewer */
  .render-viewer {
    position: absolute;
    left: 0;
    width: 100%;
    height: 100vh;
    z-index: 2147483647;
    display: none;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    background: #000;
  }

  .render-viewer.is-open { display: flex; }

  .rv-backdrop {
    position: absolute;
    inset: -30px;
    background-position: center;
    background-size: cover;
    filter: blur(32px) brightness(0.24);
    transform: scale(1.12);
  }

  .rv-image {
    position: relative;
    z-index: 1;
    display: block;
    width: auto;
    height: auto;
    max-width: calc(100% - 20px);
    max-height: calc(100% - 20px);
    object-fit: contain;
    user-select: none;
    -webkit-user-drag: none;
  }

  .rv-top {
    position: absolute;
    top: 10px;
    left: 12px;
    right: 12px;
    z-index: 3;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    pointer-events: none;
  }

  .rv-top span,
  .rv-close {
    pointer-events: auto;
    padding: 5px 9px;
    border: 1px solid rgba(238, 245, 246, 0.2);
    background: rgba(5, 11, 16, 0.66);
    color: var(--ink);
    font-family: var(--mono);
    font-size: 9px;
    letter-spacing: 0.14em;
    -webkit-backdrop-filter: blur(8px);
    backdrop-filter: blur(8px);
  }

  .rv-top span:first-child { color: var(--cyan); }

  .rv-close {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 38px;
    height: 38px;
    padding: 0;
    border-radius: 50%;
    font-size: 22px;
    line-height: 1;
    cursor: pointer;
  }

  .rv-arrow {
    position: absolute;
    top: 50%;
    z-index: 3;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    padding: 0;
    border: 1px solid rgba(238, 245, 246, 0.24);
    border-radius: 50%;
    background: rgba(5, 11, 16, 0.55);
    color: #fff;
    font-family: var(--serif);
    font-size: 24px;
    line-height: 1;
    cursor: pointer;
    transform: translateY(-50%);
    -webkit-backdrop-filter: blur(6px);
    backdrop-filter: blur(6px);
  }

  .rv-arrow:hover { border-color: var(--cyan); }
  .rv-arrow.prev { left: 12px; }
  .rv-arrow.next { right: 12px; }

  .rv-hint {
    position: absolute;
    left: 50%;
    bottom: 12px;
    z-index: 3;
    transform: translateX(-50%);
    color: rgba(238, 245, 246, 0.54);
    font-family: var(--mono);
    font-size: 8px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    pointer-events: none;
    white-space: nowrap;
  }

  body.render-viewer-open { overflow: hidden; }

  /* --------------------------------------------------------------- reveal */
  .reveal {
    opacity: 0;
    transform: translateY(18px);
    transition: opacity 0.7s ease, transform 0.7s cubic-bezier(0.22, 0.61, 0.36, 1);
  }

  .reveal.is-visible { opacity: 1; transform: translateY(0); }

  /* ---------------------------------------------------------------- phone */
  @media (max-width: 980px) {
    .overview-figure--a { grid-column: 1 / span 7; }
    .overview-copy { grid-column: 8 / span 5; }
    .overview-concept { grid-column: 1 / span 5; }
    .overview-figure--b { grid-column: 6 / span 7; }
    .sketch-label { font-size: 18px; }
  }

  @media (max-width: 860px) {
    .book-stage { min-height: auto; padding: 12px 0 8px; }
    .book { display: none; }
    .single-book { display: block; }
    .book-prev { left: 2px; }
    .book-next { right: 2px; }
    .book-arrow { width: 36px; height: 36px; font-size: 20px; }
  }

  @media (max-width: 700px) {
    :root { --pad: 22px; --section-y: 52px; }

    .wrap { max-width: 390px; }

    .hero { min-height: 630px; }
    .hero-frame { inset: 10px; }
    .hero-top { padding-top: 17px; font-size: 8px; letter-spacing: 0.12em; }
    .hero-bottom { padding-bottom: 14px; font-size: 8px; letter-spacing: 0.09em; }
    .hero-top .hero-school { display: none; }
    .hero-content { padding: 28px 0 20px; }
    .hero-kicker { margin-bottom: 14px; font-size: 8px; letter-spacing: 0.16em; }
    .hero-kicker::before, .hero-kicker::after { width: 18px; }
    .hero h1 { font-size: clamp(48px, 13.8vw, 62px); line-height: 0.82; }
    .hero-meta { margin-top: 15px; font-size: 7px; gap: 8px 10px; }
    .hero-meta .sep { width: 12px; }
    .hero-sonar { display: none; }

    .award-inner { gap: 8px; padding: 32px 22px 30px; }
    .laurel { width: 38px; height: 62px; opacity: 0.68; }
    .award-copy { max-width: 250px; }
    .award-title { font-size: 25px; }
    .award-note { font-size: 7px; letter-spacing: 0.1em; margin-bottom: 16px; }

    .sec-head { flex-wrap: wrap; gap: 8px; padding-top: 11px; }
    .sec-rule { width: 18px; }
    .sec-head h2 { font-size: clamp(34px, 10vw, 39px); line-height: 0.92; }
    .sec-note { font-size: 7px; }
    .section-lede { margin-top: 20px; font-size: 13px; }

    .overview-grid { display: block; margin-top: 26px; }
    .overview-figure--a { margin-bottom: 30px; }
    .overview-copy { margin-bottom: 32px; }
    .overview-concept { margin-bottom: 28px; }
    .brief-block + .brief-block { margin-top: 26px; padding-top: 24px; }
    .brief-block h3 { font-size: 13px; }
    .brief-block p { margin-bottom: 15px; font-size: 13px; line-height: 1.84; }

    .development-head { display: block; margin: 26px 0 24px; }
    .development-hint { margin-top: 16px; font-size: 7px; }
    .hint-desktop { display: none; }
    .hint-mobile { display: inline; }
    .sketch-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px 10px; align-items: start; }
    .sketch-card {
      aspect-ratio: auto;
      display: flex;
      flex-direction: column;
      overflow: visible;
      border: 0;
      background: none;
      cursor: default;
    }
    .sketch-image {
      position: relative;
      inset: auto;
      width: 100%;
      height: auto;
      aspect-ratio: 321 / 497;
      border: 1px solid var(--line);
      overflow: hidden;
    }
    .sketch-card:hover .sketch-image img,
    .sketch-card:focus-visible .sketch-image img { transform: none; filter: saturate(0.86) contrast(1.03); }
    .sketch-label { top: 8px; left: 9px; right: 9px; font-size: 16px; }
    .sketch-label i { display: none; }
    .sketch-insight {
      position: relative;
      inset: auto;
      z-index: 1;
      opacity: 1;
      transform: none;
      pointer-events: auto;
      padding: 10px 1px 0;
      background: none;
    }
    .sketch-card--cad .sketch-insight { background: none; }
    .sketch-insight-kicker { display: none; }
    .sketch-insight p { font-size: 9.5px; line-height: 1.55; color: var(--muted); }
    .sketch-insight-close { display: none; }

    .layout-copy { margin-top: 24px; font-size: 13px; line-height: 1.78; }
    .poster-frame { margin-top: 26px; padding: 7px; }
    .poster-hud { font-size: 7px; }
    .poster-frame figcaption { font-size: 6px; }
    .poster-frame figcaption a { font-size: 6px; }

    .brochure-head { display: block; margin: 24px 0 12px; }
    .brochure-hint { margin-top: 12px; font-size: 7px; }
    .book-shell { margin-top: 8px; }
    .book-hud { margin-top: 16px; font-size: 8px; }
    .book-progress { margin-top: 12px; }
    .book-meta { margin-top: 16px; flex-wrap: wrap; gap: 12px; }
    .book-note { font-size: 7px; }
    .book-lang { font-size: 7px; }
    .book-start { font-size: 7px; padding: 6px 9px; }

    .video-frame { margin-top: 26px; }
    .video-meta { margin-top: 14px; flex-wrap: wrap; gap: 8px; font-size: 7px; line-height: 1.6; }
    .video-meta a { font-size: 7px; }

    .renders-note { margin-top: 24px; font-size: 12px; line-height: 1.74; }
    .render-shell { margin-top: 24px; }
    .render-arrow { opacity: 1; width: 30px; height: 30px; font-size: 18px; }
    .render-arrow.prev { left: 6px; }
    .render-arrow.next { right: 6px; }
    .render-hud { top: 7px; left: 7px; font-size: 7px; padding: 4px 6px; }
    .render-fs { top: 7px; right: 7px; width: 28px; height: 28px; font-size: 13px; }
    .render-caption { left: 7px; bottom: 7px; font-size: 7px; }
    .render-dots { gap: 6px; margin-top: 17px; }
    .render-dot { width: 8px; height: 8px; }
    .render-foot { margin-top: 16px; flex-wrap: wrap; gap: 8px; font-size: 7px; }
    .render-foot a { font-size: 7px; }

    .tools-row { margin-top: 28px; gap: 18px 14px; justify-content: center; }
    .tool img { height: 34px; }
    .tool span { font-size: 6px; }

    .copyright { flex-direction: column; align-items: flex-start; gap: 6px; font-size: 7px; padding-bottom: 16px; }

    .rv-top { top: 8px; left: 8px; right: 8px; }
    .rv-top span, .rv-close { font-size: 8px; padding: 4px 7px; }
    .rv-close { width: 32px; height: 32px; font-size: 19px; }
    .rv-arrow { width: 32px; height: 32px; font-size: 19px; }
    .rv-arrow.prev { left: 7px; }
    .rv-arrow.next { right: 7px; }
    .rv-hint { font-size: 7px; bottom: 10px; }
  }

  @media (max-width: 380px) {
    :root { --pad: 18px; }
    .hero h1 { font-size: 45px; }
    .award-title { font-size: 22px; }
    .sketch-label { font-size: 14px; }
  }

  @media (prefers-reduced-motion: reduce) {
    .hero-media img, .hero-kicker, .hero h1, .hero-meta, .hero-sonar, .hero-sonar-sweep, .book-start { animation: none; }
    .hero-sonar-sweep { display: none; }
    .reveal, .sheet, .single-leaf, .book, .book-progress span { transition: none; }
    .reveal { opacity: 1; transform: none; }
    .hero-media img { transform: none; }
  }
</style>
</head>
<body>
<main id="page">
  <header class="hero">
    ${heroMarkup(assetBase)}
    <div class="hero-shade"></div>
    <div class="hero-contours" aria-hidden="true"></div>
    <div class="hero-frame" aria-hidden="true"></div>
    <div class="hero-top">
      <span><span class="dot" aria-hidden="true"></span>HOSSAM ALAFANDI / GRADUATION</span>
      <span class="hero-school">${escapeHtml(data.HERO.school)}</span>
    </div>
    <div class="hero-content">
      <p class="hero-kicker">${escapeHtml(data.HERO.kicker)}</p>
      <h1>
        <span>Marine</span>
        <span class="accent">Research</span>
        <span>Center</span>
      </h1>
      <p class="hero-meta">
        <span>${escapeHtml(data.HERO.school)}</span>
        <span class="sep" aria-hidden="true"></span>
        <span>${escapeHtml(data.HERO.city)}</span>
        <span class="sep" aria-hidden="true"></span>
        <span>${escapeHtml(data.HERO.year)}</span>
      </p>
    </div>
    <div class="hero-sonar" aria-hidden="true">
      <span class="hero-sonar-sweep"></span>
      <span class="hero-sonar-label">35.5196 N / 35.7915 E</span>
    </div>
    <div class="hero-bottom">
      <span>SCROLL TO DIVE</span>
      <span>14 RENDERS / 14 BROCHURE PAGES / 08 SKETCHES</span>
    </div>
  </header>

  ${awardMarkup()}

  ${overviewMarkup(assetBase)}

  ${developmentMarkup()}

  ${layoutMarkup(assetBase)}

  ${bookMarkup()}

  ${videoMarkup()}

  ${rendersMarkup()}

  ${toolsSectionMarkup()}

  <footer class="copyright">
    <span>${escapeHtml(data.COPYRIGHT_TEXT)}</span>
    <span>MRC-X / LATAKIA / 2024</span>
  </footer>
</main>

${renderViewerMarkup()}

<script>
(function () {
  'use strict';

  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var bookData = window.__MRC_BROCHURE__ || { en: [], ar: [] };

  function pad2(number) {
    return (number < 10 ? '0' : '') + number;
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  /* ------------------------------------------------------------- reveal */
  var revealNodes = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px', threshold: 0 });
    revealNodes.forEach(function (node) { revealObserver.observe(node); });
    window.setTimeout(function () {
      revealNodes.forEach(function (node) { node.classList.add('is-visible'); });
    }, 1200);
  } else {
    revealNodes.forEach(function (node) { node.classList.add('is-visible'); });
  }

  function screenHeight() {
    var screenHeight = 0;
    if (window.screen) screenHeight = window.screen.availHeight || window.screen.height || 0;
    var height = window.innerHeight || 0;
    if (screenHeight > 0) height = Math.min(height || screenHeight, screenHeight);
    if (!height || !isFinite(height)) height = Math.min(window.innerHeight || 900, 900);
    return Math.max(300, Math.min(height, 1400));
  }

  function pageTopOf(element, panelHeight, offsetRatio) {
    var rect = element.getBoundingClientRect();
    var scrollTop = window.pageYOffset ||
      document.documentElement.scrollTop || document.body.scrollTop || 0;
    var pageHeight = document.documentElement.scrollHeight ||
      document.body.scrollHeight || 0;
    var maxTop = Math.max(0, pageHeight - panelHeight);
    var top = rect.top + scrollTop - Math.round(panelHeight * (offsetRatio || 0));
    return Math.max(0, Math.min(top, maxTop));
  }

  function revealPanel(panel) {
    if (!panel || !panel.scrollIntoView) return;
    try { panel.scrollIntoView({ block: 'center', inline: 'nearest' }); } catch (error) {}
  }

  /* --------------------------------------------------------------- book */
  var book = document.getElementById('book');
  var bookStage = document.getElementById('bookStage');
  var bookPrev = document.getElementById('bookPrev');
  var bookNext = document.getElementById('bookNext');
  var bookStart = document.getElementById('bookStart');
  var bookCount = document.getElementById('bookCount');
  var bookTitle = document.getElementById('bookTitle');
  var bookProgress = document.getElementById('bookProgress');
  var bookNote = document.getElementById('bookNote');
  var bookLang = document.getElementById('bookLang');
  var bookEndLabel = document.getElementById('bookEndLabel');
  var singleBook = document.getElementById('singleBook');
  var singleImage = document.getElementById('singleImage');
  var singleLeaf = document.getElementById('singleLeaf');
  var singleLeafFront = document.getElementById('singleLeafFront');
  var singleLeafBack = document.getElementById('singleLeafBack');
  var sheets = Array.prototype.slice.call(document.querySelectorAll('.sheet'));
  var singleMode = false;
  var currentSpread = 0;
  var currentPage = 0;
  var currentLang = 'en';
  var bookBusy = false;

  function isSingleMode() {
    return window.matchMedia && window.matchMedia('(max-width: 860px)').matches;
  }

  function languagePages(lang) {
    var set = bookData[lang];
    return Array.isArray(set) && set.length ? set : (bookData.en || []);
  }

  function pageTitle(index, lang) {
    var set = languagePages(lang || currentLang);
    return set[index] ? set[index].title : '';
  }

  function pageSrc(index, lang) {
    var set = languagePages(lang || currentLang);
    return set[index] ? set[index].src : '';
  }

  function sheetImage(sheetIndex, side) {
    var sheet = sheets[sheetIndex];
    if (!sheet) return null;
    return sheet.querySelector('.sheet-' + side + ' img');
  }

  function ensureSheetImage(sheetIndex, side, force) {
    var image = sheetImage(sheetIndex, side);
    if (!image) return;
    var pageIndex = side === 'front' ? sheetIndex * 2 : sheetIndex * 2 + 1;
    var set = languagePages(currentLang);
    if (pageIndex >= set.length) return;
    var source = pageSrc(pageIndex);
    if (!source) return;
    if (force || image.getAttribute('src') !== source) {
      image.src = source;
    }
    image.alt = 'Project brochure page ' + (pageIndex + 1) + ': ' +
      pageTitle(pageIndex) + ' (' + (currentLang === 'ar' ? 'Arabic' : 'English') + ')';
  }

  function preloadPage(index) {
    var set = languagePages(currentLang);
    if (index < 0 || index >= set.length) return;
    var image = new Image();
    image.src = pageSrc(index);
  }

  function prepareSpread() {
    if (currentSpread === 0) {
      ensureSheetImage(0, 'front');
      ensureSheetImage(0, 'back');
      ensureSheetImage(1, 'front');
      preloadPage(3);
      return;
    }

    ensureSheetImage(currentSpread - 1, 'back');
    if (currentSpread < 7) ensureSheetImage(currentSpread, 'front');

    // Warm the next spread, then the previous spread, without loading all 14
    // pages at once.
    if (currentSpread < 7) {
      ensureSheetImage(currentSpread, 'back');
      ensureSheetImage(currentSpread + 1, 'front');
      preloadPage(currentSpread * 2 + 3);
    }
    if (currentSpread > 1) {
      ensureSheetImage(currentSpread - 2, 'back');
      ensureSheetImage(currentSpread - 1, 'front');
      preloadPage(currentSpread * 2 - 4);
    }
  }

  function updateBookHud() {
    var set = languagePages(currentLang);
    if (!set.length) return;

    if (bookStart) {
      bookStart.innerHTML = (currentLang === 'ar' ? 'ابدأ' : 'START') +
        ' <span aria-hidden="true">→</span>';
    }
    if (bookLang) {
      bookLang.textContent = currentLang === 'en' ? 'العربية / AR' : 'ENGLISH / EN';
      bookLang.setAttribute('aria-label',
        currentLang === 'en' ? 'Switch brochure to Arabic' : 'Switch brochure to English');
    }
    if (bookNote) {
      bookNote.textContent = '14 PAGES / ' + (currentLang === 'ar' ? 'AR' : 'EN');
    }
    if (bookEndLabel) {
      bookEndLabel.textContent = currentLang === 'ar'
        ? 'نهاية الكتيب / 14 صفحة'
        : 'END OF BROCHURE / 14 PAGES';
    }

    if (singleMode) {
      bookCount.textContent = pad2(currentPage + 1) + ' / ' + pad2(set.length);
      bookTitle.textContent = pageTitle(currentPage);
      bookProgress.style.width = ((currentPage + 1) / set.length * 100) + '%';
      bookStart.classList.toggle('is-hidden', currentPage > 0);
      bookPrev.disabled = currentPage === 0;
      bookNext.disabled = currentPage === set.length - 1;
      return;
    }

    if (currentSpread === 0) {
      bookCount.textContent = '01 / ' + pad2(set.length);
      bookTitle.textContent = pageTitle(0);
      bookProgress.style.width = (1 / set.length * 100) + '%';
      bookStart.classList.remove('is-hidden');
      bookPrev.disabled = true;
      bookNext.disabled = false;
      return;
    }

    var right = currentSpread * 2 - 1;
    var left = currentSpread * 2;
    if (left < set.length) {
      bookCount.textContent = pad2(right + 1) + '–' + pad2(left + 1) + ' / ' + pad2(set.length);
      bookTitle.textContent = pageTitle(right) + ' / ' + pageTitle(left);
      bookProgress.style.width = ((left + 1) / set.length * 100) + '%';
      bookStart.classList.add('is-hidden');
      bookPrev.disabled = false;
      bookNext.disabled = currentSpread >= 7;
      return;
    }

    bookCount.textContent = pad2(set.length) + ' / ' + pad2(set.length);
    bookTitle.textContent = pageTitle(set.length - 1);
    bookProgress.style.width = '100%';
    bookStart.classList.add('is-hidden');
    bookPrev.disabled = false;
    bookNext.disabled = true;
  }

  function applySpread() {
    book.classList.toggle('is-open', currentSpread > 0);
    if (bookStage) bookStage.classList.toggle('is-open', currentSpread > 0);
    book.style.transform = currentSpread > 0 ? 'translateX(-50%)' : 'translateX(0)';
    sheets.forEach(function (sheet, index) {
      sheet.style.transform = index < currentSpread ? 'rotateY(180deg)' : 'rotateY(0deg)';
      if (!sheet.classList.contains('is-turning')) {
        sheet.style.zIndex = index < currentSpread ? String(index + 1) : String(100 - index);
      }
    });
    prepareSpread();
    updateBookHud();
  }

  function goSpread(next) {
    if (bookBusy) return;
    next = clamp(next, 0, 7);
    if (next === currentSpread) return;
    var turning = next > currentSpread ? currentSpread : next;
    if (sheets[turning]) sheets[turning].classList.add('is-turning');
    currentSpread = next;
    applySpread();
    bookBusy = true;
    window.setTimeout(function () {
      if (sheets[turning]) sheets[turning].classList.remove('is-turning');
      applySpread();
      bookBusy = false;
    }, reduceMotion ? 20 : 930);
  }

  function showSingle(index) {
    if (bookBusy) return;
    var set = languagePages(currentLang);
    index = clamp(index, 0, set.length - 1);
    if (index === currentPage) return;
    var direction = index > currentPage ? 1 : -1;
    singleImage.src = pageSrc(index);
    singleImage.alt = 'Project brochure page ' + (index + 1) + ': ' +
      pageTitle(index) + ' (' + (currentLang === 'ar' ? 'Arabic' : 'English') + ')';
    singleLeafFront.src = pageSrc(direction > 0 ? currentPage : index);
    singleLeafFront.alt = singleImage.alt;
    singleLeafBack.src = pageSrc(direction > 0 ? index : currentPage);
    singleLeafBack.alt = singleImage.alt;
    singleLeaf.classList.add('is-visible');
    singleLeaf.style.transition = 'none';
    singleLeaf.style.transform = direction > 0 ? 'rotateY(0deg)' : 'rotateY(180deg)';
    // Force the starting frame before animating.
    void singleLeaf.offsetWidth;
    singleLeaf.style.transition = '';
    singleLeaf.style.transform = direction > 0 ? 'rotateY(180deg)' : 'rotateY(0deg)';
    currentPage = index;
    updateBookHud();
    bookBusy = true;
    window.setTimeout(function () {
      singleLeaf.classList.remove('is-visible');
      singleLeaf.style.transform = '';
      bookBusy = false;
    }, reduceMotion ? 20 : 660);
  }

  function setBookLanguage(lang) {
    if (lang === currentLang || !languagePages(lang).length) return;
    currentLang = lang;
    if (singleMode) {
      singleImage.src = pageSrc(currentPage);
      singleImage.alt = 'Project brochure page ' + (currentPage + 1) + ': ' +
        pageTitle(currentPage) + ' (' + (lang === 'ar' ? 'Arabic' : 'English') + ')';
      preloadPage(currentPage + 1);
      preloadPage(currentPage - 1);
      updateBookHud();
    } else {
      // The visible spread is replaced in place; hidden sheets keep their old
      // sources until they become visible again.
      applySpread();
    }
  }

  function syncMode(force) {
    var nextMode = isSingleMode();
    if (!force && nextMode === singleMode) return;
    if (nextMode) {
      currentPage = currentSpread === 0 ? 0 : clamp(currentSpread * 2, 0, 13);
      singleMode = true;
      book.hidden = true;
      singleBook.hidden = false;
      singleBook.style.display = 'block';
      if (bookStage) bookStage.classList.remove('is-open');
      singleImage.src = pageSrc(currentPage);
      singleImage.alt = 'Project brochure page ' + (currentPage + 1) + ': ' +
        pageTitle(currentPage) + ' (' + (currentLang === 'ar' ? 'Arabic' : 'English') + ')';
      preloadPage(currentPage + 1);
      preloadPage(currentPage - 1);
      updateBookHud();
    } else {
      currentSpread = currentPage === 0 ? 0 : clamp(Math.floor((currentPage + 1) / 2), 1, 7);
      singleMode = false;
      book.hidden = false;
      singleBook.hidden = true;
      singleBook.style.display = '';
      applySpread();
    }
  }

  function nextBook() {
    if (singleMode) showSingle(currentPage + 1);
    else goSpread(currentSpread + 1);
  }

  function prevBook() {
    if (singleMode) showSingle(currentPage - 1);
    else goSpread(currentSpread - 1);
  }

  if (bookPrev) bookPrev.addEventListener('click', prevBook);
  if (bookNext) bookNext.addEventListener('click', nextBook);
  if (bookStart) bookStart.addEventListener('click', nextBook);
  if (bookLang) {
    bookLang.addEventListener('click', function () {
      setBookLanguage(currentLang === 'en' ? 'ar' : 'en');
    });
  }

  if (bookStage) {
    bookStage.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowLeft') { prevBook(); event.preventDefault(); }
      else if (event.key === 'ArrowRight') { nextBook(); event.preventDefault(); }
    });
    var touchStartX = 0;
    var touchStartY = 0;
    bookStage.addEventListener('touchstart', function (event) {
      if (event.touches.length !== 1) return;
      touchStartX = event.touches[0].clientX;
      touchStartY = event.touches[0].clientY;
    }, { passive: true });
    bookStage.addEventListener('touchend', function (event) {
      var touch = event.changedTouches[0];
      if (!touch) return;
      var dx = touch.clientX - touchStartX;
      var dy = touch.clientY - touchStartY;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        if (dx < 0) nextBook();
        else prevBook();
      }
    }, { passive: true });
  }

  if (languagePages('en').length) {
    syncMode(true);
    updateBookHud();
  }

  /* ------------------------------------------------------------- renders */
  var renderDots = Array.prototype.slice.call(document.querySelectorAll('.render-dot'));
  var renderStageImage = document.getElementById('renderStageImage');
  var renderCode = document.getElementById('renderCode');
  var renderFrame = document.getElementById('renderFrame');
  var renderLabel = document.getElementById('renderLabel');
  var renderCounter = document.getElementById('renderCounter');
  var renderIndex = 0;
  var renderCount = renderDots.length;
  var renderOpen = false;
  var rvSwiped = false;

  function isPhone() {
    return window.matchMedia && window.matchMedia('(max-width: 700px)').matches;
  }

  function renderData(index) {
    var dot = renderDots[((index % renderCount) + renderCount) % renderCount];
    return {
      src: isPhone() ? dot.getAttribute('data-phone') : dot.getAttribute('data-full'),
      code: dot.getAttribute('data-code'),
      label: dot.getAttribute('data-label'),
      alt: dot.getAttribute('data-alt') || dot.getAttribute('aria-label')
    };
  }

  function renderSrc(index) {
    return renderData(index).src;
  }

  function showRender(index) {
    if (!renderCount) return;
    renderIndex = ((index % renderCount) + renderCount) % renderCount;
    var info = renderData(renderIndex);
    renderStageImage.src = info.src;
    renderStageImage.alt = info.alt;
    renderCode.textContent = info.code;
    renderLabel.textContent = info.label;
    renderFrame.textContent = pad2(renderIndex + 1) + ' / ' + pad2(renderCount);
    renderCounter.textContent = pad2(renderIndex + 1) + ' / ' + pad2(renderCount);
    renderDots.forEach(function (dot, i) {
      dot.classList.toggle('is-active', i === renderIndex);
    });
    if (renderOpen) updateRenderViewer();
    var warm = new Image();
    warm.src = renderSrc(renderIndex + 1);
  }

  renderDots.forEach(function (dot, index) {
    dot.addEventListener('click', function () { showRender(index); });
  });

  document.getElementById('renderPrev').addEventListener('click', function () { showRender(renderIndex - 1); });
  document.getElementById('renderNext').addEventListener('click', function () { showRender(renderIndex + 1); });

  /* ------------------------------------------------------- render viewer */
  var renderViewer = document.getElementById('renderViewer');
  var rvImage = document.getElementById('rvImage');
  var rvBackdrop = document.getElementById('rvBackdrop');
  var rvCode = document.getElementById('rvCode');
  var rvCount = document.getElementById('rvCount');
  var rvClose = document.getElementById('rvClose');
  var rvPrev = document.getElementById('rvPrev');
  var rvNext = document.getElementById('rvNext');

  function updateRenderViewer() {
    var info = renderData(renderIndex);
    rvImage.src = info.src;
    rvImage.alt = info.alt;
    rvBackdrop.style.backgroundImage = 'url("' + info.src.replace(/"/g, '%22') + '")';
    rvCode.textContent = info.code;
    rvCount.textContent = pad2(renderIndex + 1) + ' / ' + pad2(renderCount);
  }

  function layoutRenderViewer() {
    if (!renderOpen || !renderViewer) return;
    var panelHeight = screenHeight();
    renderViewer.style.height = Math.round(panelHeight) + 'px';
    renderViewer.style.top = Math.round(pageTopOf(document.getElementById('renderShell'), panelHeight, 0.04)) + 'px';
  }

  function openRenderViewer() {
    if (!renderViewer || renderOpen) return;
    renderOpen = true;
    renderViewer.hidden = false;
    renderViewer.classList.add('is-open');
    document.body.classList.add('render-viewer-open');
    updateRenderViewer();
    layoutRenderViewer();
    revealPanel(renderViewer);
    window.setTimeout(function () {
      if (!renderOpen) return;
      layoutRenderViewer();
      revealPanel(renderViewer);
    }, 60);
    if (rvClose) rvClose.focus({ preventScroll: true });
  }

  function closeRenderViewer() {
    if (!renderOpen) return;
    renderOpen = false;
    renderViewer.classList.remove('is-open');
    renderViewer.hidden = true;
    document.body.classList.remove('render-viewer-open');
  }

  document.getElementById('renderFsButton').addEventListener('click', openRenderViewer);
  if (rvClose) rvClose.addEventListener('click', closeRenderViewer);
  if (rvPrev) rvPrev.addEventListener('click', function () { showRender(renderIndex - 1); });
  if (rvNext) rvNext.addEventListener('click', function () { showRender(renderIndex + 1); });

  if (renderViewer) {
    renderViewer.addEventListener('click', function (event) {
      if (rvSwiped) { rvSwiped = false; return; }
      if (event.target === renderViewer || event.target === rvBackdrop) closeRenderViewer();
    });
    renderViewer.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') { closeRenderViewer(); event.preventDefault(); }
      else if (event.key === 'ArrowLeft') { showRender(renderIndex - 1); event.preventDefault(); }
      else if (event.key === 'ArrowRight') { showRender(renderIndex + 1); event.preventDefault(); }
    });
    var rvStartX = 0;
    var rvStartY = 0;
    var rvTracking = false;
    renderViewer.addEventListener('touchstart', function (event) {
      rvSwiped = false;
      if (event.touches.length !== 1) { rvTracking = false; return; }
      rvTracking = true;
      rvStartX = event.touches[0].clientX;
      rvStartY = event.touches[0].clientY;
    }, { passive: true });
    renderViewer.addEventListener('touchend', function (event) {
      if (!rvTracking) return;
      rvTracking = false;
      var touch = event.changedTouches[0];
      if (!touch) return;
      var dx = touch.clientX - rvStartX;
      var dy = touch.clientY - rvStartY;
      if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        rvSwiped = true;
        showRender(renderIndex + (dx < 0 ? 1 : -1));
      }
    }, { passive: true });
  }

  /* ---------------------------------------------------------------- sketches */
  var sketchCards = Array.prototype.slice.call(document.querySelectorAll('.sketch-card'));
  sketchCards.forEach(function (card) {
    if (isPhone()) card.setAttribute('aria-expanded', 'true');
    function toggle() {
      if (isPhone()) return;
      var open = card.classList.toggle('is-open');
      card.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    card.addEventListener('click', toggle);
    card.addEventListener('keydown', function (event) {
      if (isPhone()) return;
      if (event.key === 'Enter' || event.key === ' ') {
        toggle();
        event.preventDefault();
      } else if (event.key === 'Escape') {
        card.classList.remove('is-open');
        card.setAttribute('aria-expanded', 'false');
      }
    });
    card.addEventListener('mouseleave', function () {
      if (isPhone()) return;
      if (card.classList.contains('is-open')) {
        card.classList.remove('is-open');
        card.setAttribute('aria-expanded', 'false');
      }
    });
  });

  /* --------------------------------------------------------------- resize */
  window.addEventListener('resize', function () {
    syncMode(false);
    if (renderOpen) layoutRenderViewer();
  });
  window.addEventListener('orientationchange', function () {
    syncMode(false);
    if (renderOpen) { layoutRenderViewer(); revealPanel(renderViewer); }
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && renderOpen) closeRenderViewer();
  });

  showRender(0);
})();
</script>
</body>
</html>
`;
}

function main() {
  if (!fs.existsSync(PREVIEW_DIR)) fail('Missing preview directory: ' + PREVIEW_DIR);
  const production = buildPage(data.PRODUCTION_ASSET_BASE);
  const preview = buildPage(data.PREVIEW_ASSET_BASE);
  fs.writeFileSync(PRODUCTION_FILE, production);
  fs.writeFileSync(PREVIEW_FILE, preview);
  console.log('Wrote ' + path.relative(ROOT, PRODUCTION_FILE) + ' (' +
    Buffer.byteLength(production) + ' bytes)');
  console.log('Wrote ' + path.relative(ROOT, PREVIEW_FILE) + ' (' +
    Buffer.byteLength(preview) + ' bytes)');
}

main();
