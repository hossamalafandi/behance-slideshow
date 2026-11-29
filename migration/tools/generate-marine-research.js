'use strict';

/**
 * Generates the standalone Marine Research Center page.
 *
 * Source of truth: marine-research-data.js
 * Outputs:
 *   04_APPS_SCRIPT/MarineResearchCenter.html
 *   03_REBUILT_SLIDESHOWS/preview/marine-research-center.html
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
  const articles = data.OVERVIEW.map(item => [
    '        <article class="brief-block">',
    '          <h3>' + escapeHtml(item.label) + '</h3>',
    '          <p>' + escapeHtml(item.text) + '</p>',
    '        </article>'
  ].join('\n')).join('\n');

  const stats = data.STATS.map(stat => [
    '      <div class="stat">',
    '        <b>' + escapeHtml(stat.value) + (stat.unit ? '<span>' + escapeHtml(stat.unit) + '</span>' : '') + '</b>',
    '        <span>' + escapeHtml(stat.label) + '</span>',
    '      </div>'
  ].join('\n')).join('\n');

  const siteFacts = data.SITE_FACTS.map(fact => [
    '      <div class="site-fact"><span>' + fact.key + '</span>' + escapeHtml(fact.text) + '</div>'
  ].join('\n')).join('\n');

  return [
    '<section class="section brief" aria-labelledby="brief-title">',
    '  <div class="wrap">',
    sectionHead('01', 'THE BRIEF', 'LATAKIA / MEDITERRANEAN'),
    '    <div class="brief-head reveal">',
    '      <h2 id="brief-title">A research center, <em>re-imagined.</em></h2>',
    '      <p class="brief-kicker">PRESERVE THE OLD / INTEGRATE THE NEW / RETURN THE SITE TO THE CITY</p>',
    '    </div>',
    '    <blockquote class="brief-quote reveal">' + escapeHtml(data.QUOTE) + '</blockquote>',
    '    <div class="brief-grid">',
    '      <div class="brief-copy reveal">',
    articles,
    '      </div>',
    '      <div class="brief-figures reveal">',
    '        <figure class="brief-figure">',
    '          <picture>',
    '            <source media="(max-width: 700px)" srcset="' +
      data.assetUrl(assetBase, 'brief-1', 768) + '">',
    '            <img src="' + data.assetUrl(assetBase, 'brief-1', 1280) + '" alt="The new angular research building rising above the coastal site" loading="lazy" decoding="async">',
    '          </picture>',
    '          <figcaption><span>THE NEW MASS</span><span>INTEGRATED WITH THE EXISTING BUILDING</span></figcaption>',
    '        </figure>',
    '        <figure class="brief-figure">',
    '          <picture>',
    '            <source media="(max-width: 700px)" srcset="' +
      data.assetUrl(assetBase, 'brief-2', 768) + '">',
    '            <img src="' + data.assetUrl(assetBase, 'brief-2', 1280) + '" alt="Aerial view of the coastal site between the sea and the city" loading="lazy" decoding="async">',
    '          </picture>',
    '          <figcaption><span>THE COASTAL SITE</span><span>3 HA / 8 KM NW OF LATAKIA</span></figcaption>',
    '        </figure>',
    '      </div>',
    '    </div>',
    '    <div class="stats reveal" aria-label="Project facts">',
    stats,
    '    </div>',
    '    <div class="site-facts reveal" aria-label="Site facts">',
    siteFacts,
    '    </div>',
    '  </div>',
    '</section>'
  ].join('\n');
}

function posterMarkup(assetBase) {
  return [
    '<section class="section poster-section" aria-labelledby="poster-title">',
    '  <div class="wrap">',
    sectionHead('02', 'THE MASTER POSTER', '440 × 160 CM', 'poster-title'),
    '    <figure class="poster-frame reveal">',
    '      <div class="poster-hud"><span>SHEET 00 / PROJECT LAYOUT</span><span>PLANS · SECTIONS · RENDERS</span></div>',
    '      <picture>',
    '        <source media="(max-width: 700px)" srcset="' +
      data.assetUrl(assetBase, data.POSTER.file, 768) + '">',
    '        <img src="' + data.assetUrl(assetBase, data.POSTER.file, 1280) + '"',
    '             srcset="' + data.assetUrl(assetBase, data.POSTER.file, 1280) + ' 1280w, ' +
      data.assetUrl(assetBase, data.POSTER.file, 2048) + ' 2048w"',
    '             sizes="(max-width: 700px) 100vw, 1000px"',
    '             alt="' + escapeHtml(data.POSTER.alt) + '" loading="lazy" decoding="async">',
    '      </picture>',
    '      <figcaption>' + escapeHtml(data.POSTER.caption) +
      ' — the complete project on one sheet. Detailed plans continue in the dossier below.</figcaption>',
    '    </figure>',
    '  </div>',
    '</section>'
  ].join('\n');
}

function levelSlabMarkup(level, index) {
  const x = 164 + index * 7;
  const y = 100 + index * 66;
  const topPoints = [x, y - 22, x + 35, y, x + 215, y, x + 180, y - 22].join(' ');
  const sidePoints = [x + 35, y, x + 215, y, x + 215, y + 14, x + 35, y + 14].join(' ');
  return [
    '          <g class="level-slab level-slab--' + level.level.replace('-', 'n') + '" data-level="' +
      escapeHtml(level.level) + '" tabindex="0" role="button" aria-label="Level ' +
      escapeHtml(level.level) + ' ' + escapeHtml(level.name) + '">',
    '            <polygon class="slab-top" points="' + topPoints + '"/>',
    '            <polygon class="slab-side" points="' + sidePoints + '"/>',
    '            <text class="slab-code" x="70" y="' + (y - 4) + '">' + escapeHtml(level.level) + '</text>',
    '            <line class="slab-leader" x1="104" y1="' + (y - 4) + '" x2="' + (x + 18) + '" y2="' + (y - 4) + '"/>',
    '          </g>'
  ].join('\n');
}

function levelsMarkup() {
  const slabs = data.LEVELS.map((level, index) => levelSlabMarkup(level, index)).join('\n');
  const panels = data.LEVELS.map((level, index) => [
    '        <div class="level-panel-item" data-level="' + escapeHtml(level.level) + '"' +
      (index === 4 ? '' : ' hidden') + '>',
    '          <span class="level-tag">LEVEL</span>',
    '          <b class="level-number">' + escapeHtml(level.level) + '</b>',
    '          <h3>' + escapeHtml(level.name) + '</h3>',
    '          <p>' + escapeHtml(level.note) + '</p>',
    '          <ul>' + level.items.map(item => '<li>' + escapeHtml(item) + '</li>').join('') + '</ul>',
    '        </div>'
  ].join('\n')).join('\n');

  return [
    '<section class="section levels" aria-labelledby="levels-title">',
    '  <div class="wrap">',
    sectionHead('03', 'THE SECTION', '07 LEVELS / EXPLODED AXONOMETRIC', 'levels-title'),
    '    <div class="levels-grid">',
    '      <figure class="level-stack reveal">',
    '        <div class="level-stack-hud"><span>SECTION / PROGRAMME</span><span>NOT TO SCALE</span></div>',
    '        <svg class="level-svg" viewBox="0 0 540 600" role="img" aria-label="Exploded axonometric diagram of the seven building levels">',
    '          <defs><pattern id="levelGrid" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M 30 0 L 0 0 0 30" fill="none" stroke="rgba(238,245,246,.07)" stroke-width="1"/></pattern></defs>',
    '          <rect width="540" height="600" fill="#08131a"/>',
    '          <rect width="540" height="600" fill="url(#levelGrid)"/>',
    '          <line x1="280" y1="44" x2="280" y2="566" class="level-thread"/>',
    '          <path d="M 66 520 A 42 42 0 0 1 150 520" fill="none" stroke="#5ad0d8" stroke-width="1.5" opacity=".42"/>',
    '          <path d="M 66 520 L 150 520" stroke="#5ad0d8" stroke-width="1" opacity=".3"/>',
    '          <text x="108" y="544" text-anchor="middle" class="level-annotation">AQUATIC HALL</text>',
    '          <path d="M 190 78 L 390 78" class="level-roof-line"/>',
    '          <text x="108" y="80" text-anchor="middle" class="level-annotation">LEVEL</text>',
    slabs,
    '          <text x="270" y="586" text-anchor="middle" class="level-annotation">EXPLODED AXONOMETRIC / PROGRAMME STUDY</text>',
    '        </svg>',
    '      </figure>',
    '      <div class="level-panel reveal">',
    panels,
    '      </div>',
    '    </div>',
    '  </div>',
    '</section>'
  ].join('\n');
}

function dossierMarkup() {
  const index = data.BROCHURE.map((page, i) => [
    '        <button class="dossier-index-item' + (i === 0 ? ' is-active' : '') + '" type="button"',
    '                data-index="' + i + '" data-src="' + data.brochureUrl(page) + '" data-title="' +
      escapeHtml(page.title) + '"',
    '                aria-label="Open dossier page ' + (i + 1) + ': ' + escapeHtml(page.title) + '">',
    '          <span>' + pad2(i + 1) + '</span><b>' + escapeHtml(page.title) + '</b><i>↗</i>',
    '        </button>'
  ].join('\n')).join('\n');

  return [
    '<section class="section dossier" aria-labelledby="dossier-title">',
    '  <div class="wrap">',
    sectionHead('04', 'PROJECT DOSSIER', '14 PAGES', 'dossier-title'),
    '    <div class="dossier-head reveal">',
    '      <p class="section-lede">The original fourteen-page project brochure, rebuilt as a reader. Move through the cover, concept, site, plans, sections, renders and references.</p>',
    '    </div>',
    '    <div class="dossier-grid">',
    '      <div class="dossier-stage reveal" id="dossierStage" tabindex="0" role="region" aria-label="Brochure page reader">',
    '        <div class="dossier-stage-top"><span id="dossierPage">PAGE 01 / 14</span><span id="dossierTitle">COVER</span></div>',
    '        <img class="dossier-image" id="dossierImage" src="' + data.brochureUrl(data.BROCHURE[0]) + '" alt="Project dossier cover" loading="eager" decoding="async">',
    '        <button class="dossier-arrow prev" id="dossierPrev" type="button" aria-label="Previous page">❮</button>',
    '        <button class="dossier-arrow next" id="dossierNext" type="button" aria-label="Next page">❯</button>',
    '        <button class="dossier-full" id="dossierFull" type="button">OPEN FULL SCREEN <span aria-hidden="true">⛶</span></button>',
    '      </div>',
    '      <div class="dossier-index reveal" role="group" aria-label="Dossier pages">',
    index,
    '      </div>',
    '    </div>',
    '  </div>',
    '</section>'
  ].join('\n');
}

function rendersMarkup() {
  const film = data.RENDERS.map((render, i) => [
    '      <button class="film-thumb' + (i === 0 ? ' is-active' : '') + '" type="button" data-index="' +
      i + '" data-full="' + data.renderUrl(render.id) + '" data-phone="' +
      data.renderThumbUrl(render.id) + '" data-code="' + escapeHtml(render.code) +
      '" data-label="' + escapeHtml(render.label) + '"',
    '              aria-label="Show ' + escapeHtml(render.label) + '">',
    '        <img src="' + data.renderThumbUrl(render.id) + '" alt="" loading="lazy" decoding="async">',
    '        <span>' + pad2(i + 1) + '</span>',
    '      </button>'
  ].join('\n')).join('\n');

  return [
    '<section class="section renders" aria-labelledby="renders-title">',
    '  <div class="wrap">',
    sectionHead('05', 'THE RENDERS', '14 FRAMES', 'renders-title'),
    '    <p class="section-lede reveal">A precise study of the building in its coastal environment — from the city edge and the sea approach to the dome, the floating paths and the glass envelope.</p>',
    '    <div class="render-shell reveal" id="renderShell">',
    '      <div class="render-stage">',
    '        <img class="render-stage-image" id="renderStageImage" src="' + data.renderUrl(data.RENDERS[0].id) + '" alt="' + escapeHtml(data.RENDERS[0].alt) + '" loading="eager" decoding="async">',
    '        <div class="render-hud"><span id="renderCode">MRC-01</span><span id="renderFrame">01 / 14</span></div>',
    '        <button class="render-fs" id="renderFsButton" type="button" aria-label="Open render full screen">⛶</button>',
    '        <button class="render-arrow prev" id="renderPrev" type="button" aria-label="Previous render">❮</button>',
    '        <button class="render-arrow next" id="renderNext" type="button" aria-label="Next render">❯</button>',
    '        <span class="render-caption" id="renderLabel">COASTAL APPROACH</span>',
    '      </div>',
    '      <div class="film" id="filmStrip" role="group" aria-label="Choose a render">',
    film,
    '      </div>',
    '    </div>',
    '  </div>',
    '</section>'
  ].join('\n');
}

function processMarkup() {
  const cards = data.SKETCHES.map((sketch, i) => [
    '      <article class="sketch-card' + (i >= 4 ? ' is-cad' : '') + ' reveal">',
    '        <div class="sketch-media">',
    '          <img src="' + data.sketchUrl(sketch) + '" alt="' + escapeHtml(sketch.code) + ' process drawing" loading="lazy" decoding="async">',
    '        </div>',
    '        <div class="sketch-copy"><span>' + escapeHtml(sketch.code) + '</span><p>' + escapeHtml(sketch.text) + '</p></div>',
    '      </article>'
  ].join('\n')).join('\n');

  return [
    '<section class="section process" aria-labelledby="process-title">',
    '  <div class="wrap">',
    sectionHead('06', 'THE PROCESS', '08 SKETCHES', 'process-title'),
    '    <div class="process-head reveal">',
    '      <p class="section-lede">The thinking process began by considering how to take advantage of every side of the site, to fully optimize the activities, such as laboratories for research and exhibition halls for center visitors.</p>',
    '      <div class="process-nav"><button id="processPrev" type="button" aria-label="Previous sketches">❮</button><button id="processNext" type="button" aria-label="Next sketches">❯</button></div>',
    '    </div>',
    '    <div class="process-rail reveal" id="processRail">',
    cards,
    '    </div>',
    '    <p class="process-hint" aria-hidden="true">DRAG / SCROLL THROUGH THE PROCESS →</p>',
    '  </div>',
    '</section>'
  ].join('\n');
}

function recognitionMarkup() {
  return [
    '<section class="section recognition" aria-labelledby="recognition-title">',
    '  <div class="wrap">',
    sectionHead('07', 'RECOGNITION & FILM', 'DAW AWARD / 2024', 'recognition-title'),
    '    <div class="recognition-grid">',
    '      <div class="award-panel reveal">',
    '        <svg class="laurel" viewBox="0 0 120 160" aria-hidden="true">',
    '          <path d="M60 12 C35 26 24 52 27 82 C30 112 46 134 60 148" fill="none" stroke="currentColor" stroke-width="1.2"/>',
    '          <path d="M60 12 C85 26 96 52 93 82 C90 112 74 134 60 148" fill="none" stroke="currentColor" stroke-width="1.2"/>',
    '          <path d="M40 38 L28 42 M34 56 L22 62 M30 76 L18 82 M29 98 L19 106 M34 118 L26 128 M42 136 L38 148" stroke="currentColor" stroke-width="1.1"/>',
    '          <path d="M80 38 L92 42 M86 56 L98 62 M90 76 L102 82 M91 98 L101 106 M86 118 L94 128 M78 136 L82 148" stroke="currentColor" stroke-width="1.1"/>',
    '        </svg>',
    '        <p class="award-kicker">LEADING NOMINEE</p>',
    '        <h3>DAW Award 2024</h3>',
    '        <p class="award-desc">Top Contender for the Best Graduation Project for the Benefit of Society.</p>',
    '        <a class="text-link" href="' + data.LINKS.award + '" target="_blank" rel="noopener">VIEW AWARD PAGE <span aria-hidden="true">↗</span></a>',
    '      </div>',
    '      <div class="film-panel reveal">',
    '        <img src="' + data.renderUrl(data.RENDERS[11].id) + '" alt="' + escapeHtml(data.RENDERS[11].alt) + '" loading="lazy" decoding="async">',
    '        <div class="film-shade"></div>',
    '        <div class="film-content">',
    '          <span class="film-kicker">PROJECT FILM / MRC-X</span>',
    '          <h3>Walk the center.</h3>',
    '          <p>Watch the project film and explore the full MRC-X website.</p>',
    '          <a class="play-link" href="' + data.LINKS.project + '" target="_blank" rel="noopener"><span class="play-icon" aria-hidden="true">▶</span> WATCH ON THE PROJECT SITE <span aria-hidden="true">↗</span></a>',
    '        </div>',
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
    sectionHead('08', 'TOOLS USED', 'WORKFLOW', 'tools-title'),
    '    <div class="tools-row reveal" aria-label="Software used">',
    toolsMarkup(),
    '    </div>',
    '  </div>',
    '</section>'
  ].join('\n');
}

function dossierViewerMarkup() {
  return [
    '<div class="dossier-viewer" id="dossierViewer" hidden role="dialog" aria-modal="true"',
    '     aria-label="Full-screen dossier reader">',
    '  <div class="dv-top">',
    '    <div class="dv-label"><span id="dvPage">PAGE 01 / 14</span><b id="dvTitle">COVER</b></div>',
    '    <div class="dv-actions">',
    '      <button class="dv-button" id="dvZoomOut" type="button" aria-label="Zoom out">−</button>',
    '      <button class="dv-button dv-zoom" id="dvZoomReset" type="button" aria-label="Reset zoom">100%</button>',
    '      <button class="dv-button" id="dvZoomIn" type="button" aria-label="Zoom in">＋</button>',
    '      <button class="dv-button dv-close" id="dvClose" type="button" aria-label="Close dossier">×</button>',
    '    </div>',
    '  </div>',
    '  <div class="dv-stage" id="dvStage">',
    '    <img class="dv-image" id="dvImage" alt="" decoding="async">',
    '    <button class="dv-arrow prev" id="dvPrev" type="button" aria-label="Previous page">❮</button>',
    '    <button class="dv-arrow next" id="dvNext" type="button" aria-label="Next page">❯</button>',
    '    <span class="dv-hint bv-hint-desk">DRAG TO PAN · SCROLL TO ZOOM · DOUBLE-CLICK TO RESET</span>',
    '    <span class="dv-hint bv-hint-mob">PINCH OR DOUBLE-TAP TO ZOOM · DRAG TO PAN</span>',
    '  </div>',
    '</div>'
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
    '  <button class="rv-arrow prev" id="rvPrev" type="button" aria-label="Previous render">❮</button>',
    '  <button class="rv-arrow next" id="rvNext" type="button" aria-label="Next render">❯</button>',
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
    --ink: #eef5f6;
    --muted: rgba(238, 245, 246, 0.62);
    --faint: rgba(238, 245, 246, 0.4);
    --line: rgba(238, 245, 246, 0.16);
    --line-soft: rgba(238, 245, 246, 0.08);
    --cyan: #5ad0d8;
    --aqua: #1b8e96;
    --signal: #e5533d;
    --sand: #c0ad91;
    --glass: #cfe4e8;
    --mono: 'IBM Plex Mono', 'Courier New', monospace;
    --serif: 'Instrument Serif', Georgia, serif;
    --pad: clamp(20px, 6vw, 60px);
    --section-y: 60px;
  }

  * { box-sizing: border-box; }

  html { background: var(--bg); -webkit-text-size-adjust: 100%; }

  body {
    margin: 0;
    min-height: 100vh;
    overflow-x: hidden;
    background-color: var(--bg);
    background-image:
      radial-gradient(1100px 620px at 86% 0%, rgba(90, 208, 216, 0.08), transparent 62%),
      radial-gradient(800px 480px at 0% 55%, rgba(229, 83, 61, 0.04), transparent 64%),
      repeating-radial-gradient(ellipse at 78% 18%, transparent 0 74px, rgba(90, 208, 216, 0.024) 75px 76px);
    background-size: auto, auto, auto;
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

  /* ---------------------------------------------------------------- hero */
  .hero {
    position: relative;
    display: flex;
    flex: 0 0 auto;
    flex-direction: column;
    justify-content: space-between;
    min-height: 720px;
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
    filter: brightness(0.76) contrast(1.04) saturate(0.92);
    animation: hero-drift 34s ease-in-out infinite alternate;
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
        rgba(5, 11, 16, 0.9) 0%,
        rgba(5, 11, 16, 0.56) 38%,
        rgba(5, 11, 16, 0.12) 70%,
        rgba(5, 11, 16, 0.3) 100%),
      linear-gradient(180deg,
        rgba(5, 11, 16, 0.62) 0%,
        rgba(5, 11, 16, 0.18) 38%,
        rgba(5, 11, 16, 0.7) 78%,
        var(--bg) 100%);
  }

  .hero-contours {
    position: absolute;
    inset: 0;
    z-index: 1;
    background-image:
      repeating-radial-gradient(ellipse at 78% 64%, transparent 0 44px, rgba(90, 208, 216, 0.08) 45px 46px),
      linear-gradient(rgba(238, 245, 246, 0.04) 1px, transparent 1px),
      linear-gradient(90deg, rgba(238, 245, 246, 0.04) 1px, transparent 1px);
    background-size: auto, 80px 80px, 80px 80px;
    -webkit-mask-image: linear-gradient(180deg, transparent, #000 26%, #000 78%, transparent);
    mask-image: linear-gradient(180deg, transparent, #000 26%, #000 78%, transparent);
    opacity: 0.8;
    pointer-events: none;
  }

  .hero-frame {
    position: absolute;
    inset: 16px;
    z-index: 2;
    pointer-events: none;
    opacity: 0.52;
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

  .hero-top .dot,
  .hero-bottom .dot {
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
    padding: 34px 0 24px;
  }

  .hero-kicker {
    display: inline-flex;
    align-items: center;
    gap: 12px;
    margin: 0 0 18px;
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
    width: 30px;
    height: 1px;
    background: rgba(90, 208, 216, 0.5);
  }

  .hero h1 {
    margin: 0;
    font-size: clamp(62px, 12.4vw, 164px);
    font-weight: 600;
    line-height: 0.78;
    letter-spacing: -0.055em;
    text-transform: uppercase;
    text-shadow: 0 24px 70px rgba(0, 0, 0, 0.45);
    animation: rise 0.9s 0.12s both;
  }

  .hero h1 span { display: block; }
  .hero h1 .outline {
    color: var(--cyan);
    text-shadow: 0 0 44px rgba(90, 208, 216, 0.18);
  }

  .hero-award {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    margin-top: 22px;
    padding: 7px 10px;
    border: 1px solid rgba(238, 245, 246, 0.22);
    background: rgba(5, 11, 16, 0.36);
    color: var(--ink);
    font-family: var(--mono);
    font-size: 8px;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    -webkit-backdrop-filter: blur(6px);
    backdrop-filter: blur(6px);
    animation: rise 0.9s 0.2s both;
  }

  .hero-award i {
    display: inline-block;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--signal);
  }

  .hero-award small {
    color: var(--faint);
    font-size: 7px;
    letter-spacing: 0.1em;
  }

  .hero-meta {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px 16px;
    margin: 18px 0 0;
    font-family: var(--mono);
    font-size: 8px;
    letter-spacing: 0.14em;
    color: rgba(238, 245, 246, 0.64);
    text-transform: uppercase;
    animation: rise 0.9s 0.28s both;
  }

  .hero-meta .sep { width: 22px; height: 1px; background: rgba(238, 245, 246, 0.3); }

  .sonar {
    position: absolute;
    right: var(--pad);
    bottom: 88px;
    z-index: 2;
    width: 126px;
    height: 126px;
    border: 1px solid rgba(90, 208, 216, 0.32);
    border-radius: 50%;
    opacity: 0.9;
    animation: rise 0.9s 0.35s both;
  }

  .sonar::before,
  .sonar::after {
    content: '';
    position: absolute;
    inset: 18px;
    border: 1px solid rgba(90, 208, 216, 0.2);
    border-radius: 50%;
  }

  .sonar::after {
    inset: 40px;
    border-color: rgba(90, 208, 216, 0.28);
  }

  .sonar-sweep {
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background: conic-gradient(from 0deg, rgba(90, 208, 216, 0.34), transparent 24%, transparent 100%);
    animation: sweep 7s linear infinite;
    -webkit-mask: radial-gradient(circle, #000 0 64%, transparent 65%);
    mask: radial-gradient(circle, #000 0 64%, transparent 65%);
  }

  .sonar-cross {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 1px;
    height: 100%;
    background: rgba(90, 208, 216, 0.16);
    transform: translate(-50%, -50%);
  }

  .sonar-cross::after {
    content: '';
    position: absolute;
    left: 50%;
    top: 50%;
    width: 126px;
    height: 1px;
    background: rgba(90, 208, 216, 0.16);
    transform: translate(-50%, -50%);
  }

  .sonar-label {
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

  /* -------------------------------------------------------------- sections */
  .section {
    width: 100%;
    padding: var(--section-y) 0;
    border-bottom: 1px solid var(--line-soft);
  }

  .brief {
    flex: 1 0 auto;
    display: flex;
    align-items: center;
  }

  .brief .wrap { width: 100%; }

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
    transform: translateY(-3px);
  }

  .sec-head h2 {
    margin: 0 auto 0 0;
    font-size: clamp(28px, 4vw, 46px);
    font-weight: 500;
    line-height: 0.98;
    letter-spacing: -0.025em;
    text-transform: uppercase;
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
    max-width: 700px;
    margin: 22px 0 0;
    color: var(--muted);
    font-size: clamp(14px, 1.4vw, 17px);
    line-height: 1.65;
  }

  /* --------------------------------------------------------------- brief */
  .brief-head {
    display: grid;
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
    gap: 40px;
    align-items: end;
    margin-top: 28px;
  }

  .brief-head h2 {
    margin: 0;
    font-size: clamp(42px, 5.2vw, 68px);
    font-weight: 500;
    line-height: 0.96;
    letter-spacing: -0.04em;
    text-transform: uppercase;
  }

  .brief-head h2 em {
    color: var(--cyan);
    font-family: var(--serif);
    font-style: italic;
    font-weight: 400;
    text-transform: none;
    letter-spacing: -0.02em;
  }

  .brief-kicker {
    margin: 0 0 8px;
    font-family: var(--mono);
    font-size: 8px;
    line-height: 1.7;
    letter-spacing: 0.16em;
    color: var(--faint);
    text-transform: uppercase;
  }

  .brief-quote {
    max-width: 980px;
    margin: 30px 0 34px;
    padding: 18px 0 18px 22px;
    border-left: 2px solid var(--cyan);
    color: rgba(238, 245, 246, 0.86);
    font-family: var(--serif);
    font-style: italic;
    font-size: clamp(24px, 3vw, 38px);
    line-height: 1.18;
  }

  .brief-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
    gap: clamp(30px, 5vw, 56px);
    align-items: start;
  }

  .brief-block {
    padding: 16px 0;
    border-top: 1px solid var(--line-soft);
  }

  .brief-block:first-child { border-top: 0; padding-top: 0; }

  .brief-block h3 {
    margin: 0 0 7px;
    font-family: var(--mono);
    font-size: 8px;
    font-weight: 500;
    letter-spacing: 0.18em;
    color: var(--cyan);
  }

  .brief-block p {
    margin: 0;
    color: var(--muted);
    font-size: clamp(13px, 1.3vw, 16px);
    line-height: 1.7;
  }

  .brief-figures {
    display: grid;
    gap: 14px;
  }

  .brief-figure {
    margin: 0;
    border: 1px solid var(--line);
    background: #08131a;
    padding: 8px;
  }

  .brief-figure picture,
  .brief-figure img { display: block; width: 100%; }

  .brief-figure img {
    aspect-ratio: 16 / 9;
    object-fit: cover;
    filter: saturate(0.94);
  }

  .brief-figure figcaption {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    padding: 8px 1px 1px;
    font-family: var(--mono);
    font-size: 7px;
    letter-spacing: 0.12em;
    color: var(--faint);
    text-transform: uppercase;
  }

  .brief-figure figcaption span:first-child { color: var(--cyan); }

  .stats {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    margin-top: 30px;
    border-top: 1px solid var(--line);
    border-bottom: 1px solid var(--line);
  }

  .stat {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 14px 12px 14px 0;
    border-right: 1px solid var(--line-soft);
  }

  .stat + .stat { padding-left: 16px; }
  .stat:last-child { border-right: 0; }

  .stat b {
    font-size: clamp(28px, 3.2vw, 40px);
    font-weight: 500;
    line-height: 1;
    letter-spacing: -0.02em;
  }

  .stat b span {
    margin-left: 3px;
    font-family: var(--mono);
    font-size: 8px;
    font-weight: 400;
    color: var(--cyan);
  }

  .stat > span {
    font-family: var(--mono);
    font-size: 7px;
    letter-spacing: 0.16em;
    color: var(--faint);
  }

  .site-facts {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
    margin-top: 16px;
  }

  .site-fact {
    display: flex;
    align-items: baseline;
    gap: 9px;
    color: var(--faint);
    font-family: var(--mono);
    font-size: 8px;
    letter-spacing: 0.12em;
    line-height: 1.5;
    text-transform: uppercase;
  }

  .site-fact span { color: var(--signal); font-size: 7px; }

  /* --------------------------------------------------------------- poster */
  .poster-frame {
    margin: 26px 0 0;
    border: 1px solid var(--line);
    background: #08131a;
    padding: 9px;
  }

  .poster-hud {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    padding: 1px 1px 9px;
    font-family: var(--mono);
    font-size: 8px;
    letter-spacing: 0.12em;
    color: var(--faint);
    text-transform: uppercase;
  }

  .poster-frame picture,
  .poster-frame img { display: block; width: 100%; }

  .poster-frame img {
    aspect-ratio: 440 / 160;
    object-fit: cover;
  }

  .poster-frame figcaption {
    padding: 9px 1px 1px;
    font-family: var(--mono);
    font-size: 7px;
    letter-spacing: 0.12em;
    color: var(--faint);
    text-transform: uppercase;
  }

  /* --------------------------------------------------------------- levels */
  .levels-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
    gap: clamp(30px, 5vw, 56px);
    align-items: start;
    margin-top: 26px;
  }

  .level-stack {
    margin: 0;
    border: 1px solid var(--line);
    background: #08131a;
    padding: 9px;
  }

  .level-stack-hud {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    padding: 1px 1px 9px;
    font-family: var(--mono);
    font-size: 8px;
    letter-spacing: 0.12em;
    color: var(--faint);
    text-transform: uppercase;
  }

  .level-svg { display: block; width: 100%; height: auto; border: 1px solid var(--line-soft); }

  .level-thread {
    stroke: rgba(90, 208, 216, 0.35);
    stroke-width: 1;
    stroke-dasharray: 4 6;
  }

  .level-roof-line { stroke: rgba(238, 245, 246, 0.28); stroke-width: 1; stroke-dasharray: 3 5; }

  .level-annotation {
    font-family: var(--mono);
    font-size: 7px;
    letter-spacing: 0.12em;
    fill: rgba(238, 245, 246, 0.4);
    text-transform: uppercase;
  }

  .level-slab { cursor: pointer; outline: none; }
  .level-slab .slab-top { fill: rgba(238, 245, 246, 0.2); stroke: rgba(238, 245, 246, 0.36); stroke-width: 1; transition: fill 0.25s ease; }
  .level-slab .slab-side { fill: rgba(238, 245, 246, 0.1); stroke: rgba(238, 245, 246, 0.24); stroke-width: 1; }
  .level-slab .slab-code { font-family: var(--mono); font-size: 10px; fill: rgba(238, 245, 246, 0.55); }
  .level-slab .slab-leader { stroke: rgba(238, 245, 246, 0.16); stroke-width: 1; }
  .level-slab:hover .slab-top,
  .level-slab:focus-visible .slab-top { fill: rgba(90, 208, 216, 0.38); stroke: var(--cyan); }
  .level-slab.is-active .slab-top { fill: rgba(90, 208, 216, 0.46); stroke: var(--cyan); }
  .level-slab.is-active .slab-code { fill: var(--cyan); }
  .level-slab--5 .slab-top { fill: rgba(238, 245, 246, 0.2); }
  .level-slab--0 .slab-top { fill: rgba(192, 173, 145, 0.2); }
  .level-slab--n1 .slab-top { fill: rgba(90, 208, 216, 0.2); }

  .level-panel { position: relative; min-height: 524px; border-top: 1px solid var(--line); }
  .level-tag { display: block; padding-top: 16px; font-family: var(--mono); font-size: 8px; letter-spacing: 0.18em; color: var(--cyan); }
  .level-number { display: block; margin-top: 4px; font-size: clamp(64px, 8vw, 106px); font-weight: 300; line-height: 0.86; letter-spacing: -0.06em; color: var(--ink); }
  .level-panel h3 { margin: 14px 0 6px; font-size: clamp(22px, 2.6vw, 32px); font-weight: 500; line-height: 1; letter-spacing: -0.02em; text-transform: uppercase; }
  .level-panel p { max-width: 390px; margin: 0 0 16px; color: var(--muted); font-size: 13px; line-height: 1.6; }
  .level-panel ul { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 18px; margin: 0; padding: 0; border-top: 1px solid var(--line); list-style: none; }
  .level-panel li { padding: 9px 0; border-bottom: 1px solid var(--line-soft); color: var(--muted); font-family: var(--mono); font-size: 9px; letter-spacing: 0.06em; }
  .level-panel li::before { content: '▪'; margin-right: 7px; color: var(--cyan); }
  .level-panel-item[hidden] { display: none; }

  /* -------------------------------------------------------------- dossier */
  .dossier-head { margin-top: 24px; }
  .dossier-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.78fr);
    gap: clamp(24px, 4vw, 44px);
    align-items: start;
    margin-top: 24px;
  }

  .dossier-stage {
    position: relative;
    aspect-ratio: 630 / 891;
    width: 100%;
    max-width: 540px;
    margin: 0 auto;
    border: 1px solid var(--line);
    background: #08131a;
    overflow: hidden;
    outline: none;
  }

  .dossier-stage:focus-visible { outline: 2px solid var(--cyan); outline-offset: 4px; }

  .dossier-stage-top {
    position: absolute;
    top: 9px;
    left: 9px;
    right: 9px;
    z-index: 3;
    display: flex;
    justify-content: space-between;
    gap: 12px;
    padding: 5px 8px;
    border: 1px solid rgba(238, 245, 246, 0.16);
    background: rgba(5, 11, 16, 0.58);
    color: var(--faint);
    font-family: var(--mono);
    font-size: 7px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    -webkit-backdrop-filter: blur(6px);
    backdrop-filter: blur(6px);
  }

  .dossier-stage-top span:last-child { color: var(--ink); }

  .dossier-image {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
    background: #0b141a;
  }

  .dossier-arrow {
    position: absolute;
    top: 50%;
    z-index: 3;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 38px;
    height: 38px;
    padding: 0;
    border: 1px solid rgba(238, 245, 246, 0.24);
    border-radius: 50%;
    background: rgba(5, 11, 16, 0.6);
    color: #fff;
    font-family: inherit;
    font-size: 13px;
    cursor: pointer;
    transform: translateY(-50%);
    -webkit-backdrop-filter: blur(6px);
    backdrop-filter: blur(6px);
  }

  .dossier-arrow:hover { border-color: var(--cyan); }
  .dossier-arrow.prev { left: 10px; }
  .dossier-arrow.next { right: 10px; }

  .dossier-full {
    position: absolute;
    right: 9px;
    bottom: 9px;
    z-index: 3;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 8px;
    border: 1px solid rgba(238, 245, 246, 0.2);
    background: rgba(5, 11, 16, 0.6);
    color: var(--ink);
    font-family: var(--mono);
    font-size: 7px;
    letter-spacing: 0.12em;
    cursor: pointer;
    -webkit-backdrop-filter: blur(6px);
    backdrop-filter: blur(6px);
  }

  .dossier-full:hover { border-color: var(--cyan); color: var(--cyan); }

  .dossier-index { border-top: 1px solid var(--line); }

  .dossier-index-item {
    display: grid;
    grid-template-columns: 26px minmax(0, 1fr) 16px;
    gap: 8px;
    align-items: baseline;
    width: 100%;
    padding: 9px 0;
    border: 0;
    border-bottom: 1px solid var(--line-soft);
    background: none;
    color: var(--faint);
    font-family: var(--mono);
    font-size: 8px;
    letter-spacing: 0.08em;
    text-align: left;
    cursor: pointer;
    text-transform: uppercase;
    transition: color 0.2s ease, padding 0.2s ease;
  }

  .dossier-index-item span { color: var(--cyan); font-size: 7px; }
  .dossier-index-item b { overflow: hidden; font-weight: 400; text-overflow: ellipsis; white-space: nowrap; }
  .dossier-index-item i { font-style: normal; opacity: 0.4; }
  .dossier-index-item:hover, .dossier-index-item.is-active { color: var(--ink); }
  .dossier-index-item.is-active { padding-left: 7px; background: rgba(90, 208, 216, 0.07); }
  .dossier-index-item.is-active span { color: var(--ink); }

  /* -------------------------------------------------------------- renders */
  .render-shell { max-width: 1000px; margin: 26px auto 0; outline: none; }
  .render-stage { position: relative; aspect-ratio: 16 / 9; border: 1px solid var(--line); background: #08131a; overflow: hidden; }
  .render-stage-image { display: block; width: 100%; height: 100%; object-fit: cover; }
  .render-hud {
    position: absolute; top: 10px; left: 10px; z-index: 3;
    display: flex; gap: 8px;
    padding: 5px 8px;
    border: 1px solid rgba(238, 245, 246, 0.16);
    background: rgba(5, 11, 16, 0.58);
    color: var(--ink);
    font-family: var(--mono); font-size: 8px; letter-spacing: 0.12em;
    -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px);
  }
  .render-hud span:first-child { color: var(--cyan); }
  .render-fs {
    position: absolute; top: 10px; right: 10px; z-index: 3;
    display: flex; align-items: center; justify-content: center;
    width: 32px; height: 32px; padding: 0;
    border: 1px solid rgba(238, 245, 246, 0.24);
    background: rgba(5, 11, 16, 0.58);
    color: #fff; font-family: inherit; font-size: 15px; cursor: pointer;
    -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px);
  }
  .render-fs:hover { border-color: var(--cyan); }
  .render-arrow {
    position: absolute; top: 50%; z-index: 3;
    display: flex; align-items: center; justify-content: center;
    width: 40px; height: 40px; padding: 0;
    border: 1px solid rgba(238, 245, 246, 0.24); border-radius: 50%;
    background: rgba(5, 11, 16, 0.52); color: #fff;
    font-family: inherit; font-size: 14px; cursor: pointer;
    transform: translateY(-50%);
    -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px);
    opacity: 0; transition: opacity 0.25s ease, border-color 0.25s ease;
  }
  .render-stage:hover .render-arrow, .render-stage:focus-within .render-arrow { opacity: 1; }
  .render-arrow:hover { border-color: var(--cyan); }
  .render-arrow.prev { left: 12px; }
  .render-arrow.next { right: 12px; }
  .render-caption {
    position: absolute; left: 12px; bottom: 11px; z-index: 3;
    color: rgba(238, 245, 246, 0.86);
    font-family: var(--mono); font-size: 8px; letter-spacing: 0.14em;
    text-shadow: 0 1px 4px #000;
  }
  .film {
    display: flex; gap: 6px; margin-top: 12px; overflow-x: auto; padding-bottom: 4px;
    scrollbar-width: thin; scrollbar-color: var(--aqua) transparent;
  }
  .film-thumb {
    position: relative; flex: 0 0 86px; padding: 0;
    border: 1px solid transparent; background: #08131a;
    cursor: pointer; opacity: 0.48;
    transition: opacity 0.2s ease, border-color 0.2s ease;
  }
  .film-thumb img { display: block; width: 100%; aspect-ratio: 16 / 9; object-fit: cover; }
  .film-thumb span {
    position: absolute; right: 3px; bottom: 2px;
    font-family: var(--mono); font-size: 6px; letter-spacing: 0.08em;
    color: rgba(255, 255, 255, 0.86); text-shadow: 0 1px 3px #000;
  }
  .film-thumb:hover { opacity: 0.82; }
  .film-thumb.is-active { opacity: 1; border-color: var(--cyan); }

  /* -------------------------------------------------------------- process */
  .process-head { display: flex; justify-content: space-between; gap: 20px; align-items: flex-end; }
  .process-nav { display: flex; gap: 6px; flex: 0 0 auto; }
  .process-nav button {
    display: flex; align-items: center; justify-content: center;
    width: 34px; height: 34px; padding: 0;
    border: 1px solid var(--line); background: transparent;
    color: var(--ink); font-family: inherit; font-size: 13px; cursor: pointer;
  }
  .process-nav button:hover { border-color: var(--cyan); color: var(--cyan); }
  .process-rail {
    display: flex; gap: 12px; margin-top: 22px;
    overflow-x: auto; scroll-snap-type: x mandatory; padding-bottom: 6px;
    scrollbar-width: thin; scrollbar-color: var(--aqua) transparent;
  }
  .sketch-card {
    flex: 0 0 300px; scroll-snap-align: start;
    border: 1px solid var(--line); background: rgba(238, 245, 246, 0.025);
    display: flex; flex-direction: column;
  }
  .sketch-media {
    height: 198px; background: #ece9df; overflow: hidden;
    display: flex; align-items: center; justify-content: center;
  }
  .sketch-media img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .sketch-card.is-cad .sketch-media { background: #e7e3d8; }
  .sketch-card.is-cad .sketch-media img {
    object-fit: contain; filter: invert(1) grayscale(1) contrast(1.05); padding: 8px;
  }
  .sketch-copy { padding: 12px 13px 14px; }
  .sketch-copy span { font-family: var(--mono); font-size: 8px; letter-spacing: 0.16em; color: var(--cyan); }
  .sketch-copy p { margin: 8px 0 0; color: var(--muted); font-size: 11px; line-height: 1.55; }
  .process-hint { margin: 12px 0 0; font-family: var(--mono); font-size: 7px; letter-spacing: 0.14em; color: var(--faint); }

  /* ---------------------------------------------------------- recognition */
  .recognition-grid { display: grid; grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr); gap: 18px; margin-top: 26px; }
  .award-panel {
    position: relative; display: flex; flex-direction: column; align-items: flex-start;
    padding: 28px; border: 1px solid var(--line); background: rgba(238, 245, 246, 0.025); overflow: hidden;
  }
  .laurel { width: 86px; height: 116px; color: var(--sand); opacity: 0.8; margin-bottom: 12px; }
  .award-kicker { margin: 0 0 6px; font-family: var(--mono); font-size: 8px; letter-spacing: 0.2em; color: var(--signal); }
  .award-panel h3 { margin: 0 0 10px; font-size: clamp(28px, 3.2vw, 40px); font-weight: 500; line-height: 0.98; letter-spacing: -0.03em; text-transform: uppercase; }
  .award-desc { max-width: 340px; margin: 0 0 22px; color: var(--muted); font-size: 13px; line-height: 1.6; }
  .text-link {
    display: inline-flex; align-items: center; gap: 7px;
    color: var(--ink); font-family: var(--mono); font-size: 8px; letter-spacing: 0.14em;
    text-decoration: none; border-bottom: 1px solid var(--cyan); padding-bottom: 3px; text-transform: uppercase;
  }
  .text-link:hover { color: var(--cyan); }
  .film-panel { position: relative; min-height: 330px; border: 1px solid var(--line); overflow: hidden; background: #08131a; }
  .film-panel > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; filter: saturate(0.8) brightness(0.7); }
  .film-shade { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(5,11,16,.1), rgba(5,11,16,.9)); }
  .film-content { position: relative; z-index: 2; display: flex; flex-direction: column; align-items: flex-start; justify-content: flex-end; height: 100%; padding: 26px; }
  .film-kicker { font-family: var(--mono); font-size: 8px; letter-spacing: 0.18em; color: var(--cyan); }
  .film-panel h3 { margin: 8px 0 6px; font-size: clamp(28px, 3.4vw, 44px); font-weight: 500; line-height: 0.98; letter-spacing: -0.03em; }
  .film-panel p { margin: 0 0 18px; color: var(--muted); font-size: 13px; }
  .play-link {
    display: inline-flex; align-items: center; gap: 9px;
    color: var(--ink); font-family: var(--mono); font-size: 8px; letter-spacing: 0.13em;
    text-decoration: none; border: 1px solid rgba(238, 245, 246, 0.24); padding: 8px 10px; text-transform: uppercase;
    background: rgba(5, 11, 16, 0.42); -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px);
  }
  .play-link:hover { border-color: var(--cyan); color: var(--cyan); }
  .play-icon {
    display: flex; align-items: center; justify-content: center;
    width: 22px; height: 22px; border-radius: 50%;
    background: var(--signal); color: #fff; font-size: 9px;
  }

  /* ---------------------------------------------------------------- tools */
  .tools { flex: 0 0 auto; padding-bottom: 46px; }
  .tools-row { display: flex; align-items: flex-start; justify-content: space-between; flex-wrap: wrap; gap: 22px 30px; max-width: 760px; margin: 30px auto 0; }
  .tool { display: flex; flex-direction: column; align-items: center; gap: 8px; }
  .tool img { display: block; width: auto; height: 44px; object-fit: contain; filter: saturate(0.8); opacity: 0.9; transition: filter 0.3s ease, opacity 0.3s ease, transform 0.3s ease; }
  .tool span { font-family: var(--mono); font-size: 7px; letter-spacing: 0.14em; color: var(--faint); text-transform: uppercase; }
  @media (hover: hover) { .tool img:hover { filter: none; opacity: 1; transform: translateY(-3px); } }

  /* ------------------------------------------------------------ copyright */
  .copyright { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 18px var(--pad) 22px; color: var(--faint); font-family: var(--mono); font-size: 8px; letter-spacing: 0.12em; text-transform: uppercase; }

  /* ------------------------------------------------------- dossier viewer */
  .dossier-viewer {
    position: absolute; left: 0; width: 100%; height: 100vh; z-index: 2147483647;
    display: none; flex-direction: column; overflow: hidden; background: #050b10;
  }
  .dossier-viewer.is-open { display: flex; }
  .dv-top { display: flex; flex: 0 0 auto; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 14px; border-bottom: 1px solid var(--line); background: rgba(5, 11, 16, 0.94); }
  .dv-label { display: flex; align-items: baseline; gap: 12px; min-width: 0; font-family: var(--mono); font-size: 9px; letter-spacing: 0.14em; text-transform: uppercase; }
  .dv-label span { color: var(--cyan); white-space: nowrap; }
  .dv-label b { overflow: hidden; color: var(--ink); font-weight: 500; text-overflow: ellipsis; white-space: nowrap; }
  .dv-actions { display: flex; align-items: center; gap: 6px; }
  .dv-button { display: flex; align-items: center; justify-content: center; min-width: 34px; height: 32px; padding: 0 8px; border: 1px solid rgba(238, 245, 246, 0.2); background: rgba(238, 245, 246, 0.04); color: var(--ink); font-family: var(--mono); font-size: 14px; line-height: 1; cursor: pointer; }
  .dv-button:hover { border-color: var(--cyan); color: var(--cyan); }
  .dv-zoom { min-width: 54px; font-size: 9px; letter-spacing: 0.08em; }
  .dv-close { font-size: 20px; }
  .dv-stage {
    position: relative; flex: 1 1 auto; overflow: hidden; cursor: grab; touch-action: none;
    background:
      radial-gradient(1000px 620px at 50% 50%, rgba(90, 208, 216, 0.08), transparent 70%),
      linear-gradient(rgba(238, 245, 246, 0.035) 1px, transparent 1px),
      linear-gradient(90deg, rgba(238, 245, 246, 0.035) 1px, transparent 1px),
      #08131a;
    background-size: auto, 56px 56px, 56px 56px, auto;
  }
  .dv-stage.is-panning { cursor: grabbing; }
  .dv-image {
    position: absolute; left: 50%; top: 50%;
    max-width: calc(100% - 24px); max-height: calc(100% - 24px);
    width: auto; height: auto;
    transform: translate(-50%, -50%) translate(0px, 0px) scale(1);
    transform-origin: center center;
    user-select: none; -webkit-user-drag: none; pointer-events: none; will-change: transform;
  }
  .dv-arrow {
    position: absolute; top: 50%; z-index: 2;
    display: flex; align-items: center; justify-content: center;
    width: 40px; height: 40px; padding: 0;
    border: 1px solid rgba(238, 245, 246, 0.24); border-radius: 50%;
    background: rgba(5, 11, 16, 0.55); color: #fff;
    font-family: inherit; font-size: 14px; cursor: pointer;
    transform: translateY(-50%);
    -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px);
  }
  .dv-arrow:hover { border-color: var(--cyan); }
  .dv-arrow.prev { left: 14px; }
  .dv-arrow.next { right: 14px; }
  .dv-hint { position: absolute; left: 16px; bottom: 14px; z-index: 2; font-family: var(--mono); font-size: 8px; letter-spacing: 0.12em; color: rgba(238, 245, 246, 0.52); text-transform: uppercase; pointer-events: none; }
  .bv-hint-mob { display: none; }
  body.dossier-open { overflow: hidden; }

  /* -------------------------------------------------------- render viewer */
  .render-viewer { position: absolute; left: 0; width: 100%; height: 100vh; z-index: 2147483647; display: none; align-items: center; justify-content: center; overflow: hidden; background: #000; }
  .render-viewer.is-open { display: flex; }
  .rv-backdrop { position: absolute; inset: -30px; background-position: center; background-size: cover; filter: blur(32px) brightness(0.24); transform: scale(1.12); }
  .rv-image { position: relative; z-index: 1; display: block; width: auto; height: auto; max-width: calc(100% - 20px); max-height: calc(100% - 20px); object-fit: contain; user-select: none; -webkit-user-drag: none; }
  .rv-top { position: absolute; top: 10px; left: 12px; right: 12px; z-index: 3; display: flex; align-items: center; justify-content: space-between; gap: 12px; pointer-events: none; }
  .rv-top span, .rv-close { pointer-events: auto; padding: 5px 9px; border: 1px solid rgba(238, 245, 246, 0.2); background: rgba(5, 11, 16, 0.66); color: var(--ink); font-family: var(--mono); font-size: 9px; letter-spacing: 0.14em; -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); }
  .rv-top span:first-child { color: var(--cyan); }
  .rv-close { display: flex; align-items: center; justify-content: center; width: 38px; height: 38px; padding: 0; border-radius: 50%; font-size: 22px; line-height: 1; cursor: pointer; }
  .rv-arrow { position: absolute; top: 50%; z-index: 3; display: flex; align-items: center; justify-content: center; width: 40px; height: 40px; padding: 0; border: 1px solid rgba(238, 245, 246, 0.24); border-radius: 50%; background: rgba(5, 11, 16, 0.55); color: #fff; font-family: inherit; font-size: 14px; cursor: pointer; transform: translateY(-50%); -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); }
  .rv-arrow:hover { border-color: var(--cyan); }
  .rv-arrow.prev { left: 12px; }
  .rv-arrow.next { right: 12px; }
  .rv-hint { position: absolute; left: 50%; bottom: 12px; z-index: 3; transform: translateX(-50%); font-family: var(--mono); font-size: 8px; letter-spacing: 0.12em; color: rgba(238, 245, 246, 0.54); text-transform: uppercase; pointer-events: none; white-space: nowrap; }
  body.render-viewer-open { overflow: hidden; }

  /* --------------------------------------------------------------- reveal */
  .reveal { opacity: 0; transform: translateY(18px); transition: opacity 0.7s ease, transform 0.7s cubic-bezier(0.22, 0.61, 0.36, 1); }
  .reveal.is-visible { opacity: 1; transform: translateY(0); }

  /* ---------------------------------------------------------------- phone */
  @media (max-width: 700px) {
    :root { --pad: 22px; --section-y: 40px; }

    .hero { min-height: 590px; }
    .hero-frame { inset: 10px; }
    .hero-top { padding-top: 17px; font-size: 8px; letter-spacing: 0.12em; }
    .hero-bottom { padding-bottom: 14px; font-size: 8px; letter-spacing: 0.1em; }
    .hero-top .hero-school { display: none; }
    .hero-content { padding: 28px 0 20px; }
    .hero-kicker { margin-bottom: 14px; font-size: 8px; letter-spacing: 0.16em; }
    .hero-kicker::before, .hero-kicker::after { width: 18px; }
    .hero h1 { font-size: clamp(48px, 13.6vw, 62px); line-height: 0.82; }
    .hero-award { margin-top: 16px; font-size: 7px; gap: 7px; flex-wrap: wrap; }
    .hero-award small { display: none; }
    .hero-meta { margin-top: 14px; font-size: 7px; gap: 8px 10px; }
    .hero-meta .sep { width: 12px; }
    .sonar { display: none; }

    .sec-head { flex-wrap: wrap; gap: 8px; padding-top: 11px; }
    .sec-rule { width: 18px; }
    .sec-head h2 { font-size: 28px; }
    .sec-note { font-size: 7px; }
    .section-lede { font-size: 13px; }

    .brief-head { display: block; margin-top: 20px; }
    .brief-head h2 { font-size: 38px; }
    .brief-kicker { margin-top: 14px; font-size: 7px; }
    .brief-quote { margin: 22px 0 26px; padding-left: 16px; font-size: 25px; }
    .brief-grid { display: block; }
    .brief-block { padding: 12px 0; }
    .brief-block p { font-size: 12.5px; line-height: 1.6; }
    .brief-figures { margin-top: 22px; }
    .stats { grid-template-columns: repeat(2, 1fr); margin-top: 24px; }
    .stat { padding: 10px 0; }
    .stat + .stat { padding-left: 0; }
    .stat:nth-child(2n) { border-right: 0; padding-left: 12px; }
    .stat:nth-child(3), .stat:nth-child(4) { border-bottom: 0; }
    .stat b { font-size: 28px; }
    .site-facts { grid-template-columns: 1fr; gap: 8px; margin-top: 14px; }
    .site-fact { font-size: 7px; }

    .poster-hud { font-size: 7px; }
    .poster-frame figcaption { font-size: 6px; }

    .levels-grid { display: block; margin-top: 20px; }
    .level-stack { padding: 7px; }
    .level-svg { max-height: 340px; }
    .level-panel { min-height: 0; margin-top: 18px; }
    .level-number { font-size: 72px; }
    .level-panel h3 { font-size: 22px; margin: 10px 0 4px; }
    .level-panel p { font-size: 12px; margin-bottom: 12px; }
    .level-panel ul { grid-template-columns: 1fr; }
    .level-panel li { font-size: 8px; padding: 7px 0; }

    .dossier-grid { display: block; margin-top: 20px; }
    .dossier-stage { max-width: none; }
    .dossier-index { display: grid; grid-template-columns: repeat(7, 1fr); gap: 3px; margin-top: 10px; border-top: 0; }
    .dossier-index-item { display: flex; align-items: center; justify-content: center; padding: 8px 0; border: 1px solid var(--line-soft); }
    .dossier-index-item span { font-size: 7px; }
    .dossier-index-item b, .dossier-index-item i { display: none; }
    .dossier-index-item.is-active { padding-left: 0; background: rgba(90, 208, 216, 0.12); border-color: var(--cyan); }
    .dossier-full { font-size: 6px; }
    .dossier-arrow { width: 30px; height: 30px; font-size: 11px; }
    .dossier-arrow.prev { left: 6px; }
    .dossier-arrow.next { right: 6px; }

    .render-stage { max-width: none; }
    .render-arrow { opacity: 1; width: 30px; height: 30px; font-size: 11px; }
    .render-arrow.prev { left: 6px; }
    .render-arrow.next { right: 6px; }
    .render-hud { top: 7px; left: 7px; font-size: 7px; padding: 4px 6px; }
    .render-fs { top: 7px; right: 7px; width: 28px; height: 28px; font-size: 13px; }
    .render-caption { left: 7px; bottom: 7px; font-size: 7px; }
    .film-thumb { flex-basis: 68px; }
    .film-thumb span { display: none; }

    .process-head { display: block; }
    .process-nav { margin-top: 12px; }
    .process-rail { margin-top: 16px; }
    .sketch-card { flex-basis: 250px; }
    .sketch-media { height: 150px; }
    .sketch-copy { padding: 10px 11px 12px; }
    .sketch-copy p { font-size: 10px; }
    .process-hint { font-size: 6px; }

    .recognition-grid { display: block; }
    .award-panel { padding: 16px; }
    .laurel { width: 70px; height: 96px; margin-bottom: 8px; }
    .film-panel { min-height: 280px; margin-top: 10px; }
    .film-content { padding: 20px; }
    .film-panel h3 { font-size: 32px; }

    .tools { padding-top: 34px; padding-bottom: 30px; }
    .tools-row { margin-top: 24px; gap: 18px 14px; justify-content: center; }
    .tool img { height: 34px; }
    .tool span { font-size: 6px; }

    .copyright { flex-direction: column; align-items: flex-start; gap: 6px; font-size: 7px; padding-bottom: 16px; }

    .dv-top { padding: 8px 10px; }
    .dv-label { font-size: 8px; gap: 8px; }
    .dv-actions { gap: 4px; }
    .dv-button { min-width: 30px; height: 30px; padding: 0 6px; }
    .dv-zoom { min-width: 46px; font-size: 8px; }
    .dv-arrow { width: 34px; height: 34px; font-size: 12px; }
    .dv-arrow.prev { left: 8px; }
    .dv-arrow.next { right: 8px; }
    .dv-hint { left: 10px; bottom: 10px; font-size: 7px; }
    .bv-hint-desk { display: none; }
    .bv-hint-mob { display: block; }

    .rv-top { top: 8px; left: 8px; right: 8px; }
    .rv-top span, .rv-close { font-size: 8px; padding: 4px 7px; }
    .rv-close { width: 32px; height: 32px; font-size: 19px; }
    .rv-arrow { width: 32px; height: 32px; font-size: 12px; }
    .rv-arrow.prev { left: 7px; }
    .rv-arrow.next { right: 7px; }
    .rv-hint { font-size: 7px; bottom: 10px; }
  }

  @media (max-width: 380px) {
    :root { --pad: 18px; }
    .hero h1 { font-size: 45px; }
    .sec-head h2 { font-size: 26px; }
    .brief-head h2 { font-size: 34px; }
    .dossier-index { grid-template-columns: repeat(7, 1fr); }
  }

  @media (prefers-reduced-motion: reduce) {
    .hero-media img, .hero-kicker, .hero h1, .hero-award, .hero-meta, .sonar, .sonar-sweep { animation: none; }
    .sonar-sweep { display: none; }
    .render-stage-image, .film-thumb, .level-slab, .level-slab .slab-top, .reveal { transition: none; }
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
      <span><span class="dot" aria-hidden="true"></span>MRC-X / MARINE RESEARCH CENTER</span>
      <span class="hero-school">${escapeHtml(data.HERO.school)}</span>
    </div>
    <div class="hero-content">
      <p class="hero-kicker">${escapeHtml(data.HERO.kicker)}</p>
      <h1>
        <span>Marine</span>
        <span class="outline">Research</span>
        <span>Center</span>
      </h1>
      <p class="hero-award"><i aria-hidden="true"></i>${escapeHtml(data.HERO.award)}<small>${escapeHtml(data.HERO.awardNote)}</small></p>
      <p class="hero-meta">
        <span>${escapeHtml(data.HERO.school)}</span>
        <span class="sep" aria-hidden="true"></span>
        <span>${escapeHtml(data.HERO.city)}</span>
        <span class="sep" aria-hidden="true"></span>
        <span>2024</span>
      </p>
    </div>
    <div class="sonar" aria-hidden="true">
      <span class="sonar-sweep"></span>
      <span class="sonar-cross"></span>
      <span class="sonar-label">35.5196 N / 35.7915 E</span>
    </div>
    <div class="hero-bottom">
      <span>SCROLL TO DIVE</span>
      <span>${escapeHtml(data.HERO.coords)} / 14 RENDERS / 14 DOSSIER PAGES / 08 SKETCHES</span>
    </div>
  </header>

${overviewMarkup(assetBase)}

${posterMarkup(assetBase)}

${levelsMarkup()}

${dossierMarkup()}

${rendersMarkup()}

${processMarkup()}

${recognitionMarkup()}

${toolsSectionMarkup()}

  <footer class="copyright">
    <span>${escapeHtml(data.COPYRIGHT_TEXT)}</span>
    <span>MRC-X / LATAKIA / 2024</span>
  </footer>
</main>

${dossierViewerMarkup()}

${renderViewerMarkup()}

<script>
(function () {
  'use strict';

  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

  function pad2(number) {
    return (number < 10 ? '0' : '') + number;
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

  /* -------------------------------------------------------------- levels */
  var levelSlabs = Array.prototype.slice.call(document.querySelectorAll('.level-slab'));
  var levelPanels = Array.prototype.slice.call(document.querySelectorAll('.level-panel-item'));
  function setLevel(level) {
    levelSlabs.forEach(function (slab) {
      slab.classList.toggle('is-active', slab.getAttribute('data-level') === String(level));
    });
    levelPanels.forEach(function (panel) {
      panel.hidden = panel.getAttribute('data-level') !== String(level);
    });
  }
  levelSlabs.forEach(function (slab) {
    var level = slab.getAttribute('data-level');
    slab.addEventListener('mouseenter', function () { setLevel(level); });
    slab.addEventListener('focus', function () { setLevel(level); });
    slab.addEventListener('click', function () { setLevel(level); });
    slab.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        setLevel(level);
        event.preventDefault();
      }
    });
  });
  setLevel('01');

  /* ------------------------------------------------------------ dossier */
  var dossierButtons = Array.prototype.slice.call(document.querySelectorAll('.dossier-index-item'));
  var dossierStage = document.getElementById('dossierStage');
  var dossierImage = document.getElementById('dossierImage');
  var dossierPage = document.getElementById('dossierPage');
  var dossierTitle = document.getElementById('dossierTitle');
  var dossierPrev = document.getElementById('dossierPrev');
  var dossierNext = document.getElementById('dossierNext');
  var dossierFull = document.getElementById('dossierFull');
  var dossierIndex = 0;
  var dossierCount = dossierButtons.length;

  function showDossier(index, animate) {
    if (!dossierCount) return;
    dossierIndex = ((index % dossierCount) + dossierCount) % dossierCount;
    var button = dossierButtons[dossierIndex];
    dossierImage.src = button.getAttribute('data-src');
    dossierImage.alt = 'Project dossier page ' + (dossierIndex + 1) + ': ' + button.getAttribute('data-title');
    dossierPage.textContent = 'PAGE ' + pad2(dossierIndex + 1) + ' / ' + pad2(dossierCount);
    dossierTitle.textContent = button.getAttribute('data-title');
    dossierButtons.forEach(function (item, i) {
      item.classList.toggle('is-active', i === dossierIndex);
    });
    if (dossierDvOpen) updateDossierViewer();
    preloadDossier(dossierIndex + 1);
    preloadDossier(dossierIndex - 1);
  }

  function preloadDossier(index) {
    if (!dossierCount) return;
    var button = dossierButtons[((index % dossierCount) + dossierCount) % dossierCount];
    if (!button) return;
    var image = new Image();
    image.src = button.getAttribute('data-src');
  }

  dossierButtons.forEach(function (button, index) {
    button.addEventListener('click', function () { showDossier(index); });
  });
  if (dossierPrev) dossierPrev.addEventListener('click', function () { showDossier(dossierIndex - 1); });
  if (dossierNext) dossierNext.addEventListener('click', function () { showDossier(dossierIndex + 1); });
  if (dossierStage) {
    dossierStage.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowLeft') { showDossier(dossierIndex - 1); event.preventDefault(); }
      else if (event.key === 'ArrowRight') { showDossier(dossierIndex + 1); event.preventDefault(); }
      else if (event.key === 'Enter') { openDossierViewer(); event.preventDefault(); }
    });
    dossierStage.addEventListener('click', function (event) {
      if (event.target.closest('button')) return;
      dossierStage.focus({ preventScroll: true });
    });
  }

  /* ------------------------------------------------------ dossier viewer */
  var dossierViewer = document.getElementById('dossierViewer');
  var dvStage = document.getElementById('dvStage');
  var dvImage = document.getElementById('dvImage');
  var dvPage = document.getElementById('dvPage');
  var dvTitle = document.getElementById('dvTitle');
  var dvZoomReset = document.getElementById('dvZoomReset');
  var dvClose = document.getElementById('dvClose');
  var dvPrev = document.getElementById('dvPrev');
  var dvNext = document.getElementById('dvNext');
  var dossierDvOpen = false;
  var dvScale = 1;
  var dvX = 0;
  var dvY = 0;
  var dvPointers = {};
  var dvLastPinch = 0;
  var dvDragging = false;
  var dvDragStart = null;

  function applyDvTransform() {
    dvImage.style.transform = 'translate(-50%, -50%) translate(' +
      Math.round(dvX) + 'px, ' + Math.round(dvY) + 'px) scale(' + dvScale.toFixed(3) + ')';
    dvZoomReset.textContent = Math.round(dvScale * 100) + '%';
  }

  function clampDvPan() {
    if (!dvStage || !dvImage) return;
    var maxX = Math.max(0, (dvImage.offsetWidth * dvScale - dvStage.clientWidth) / 2);
    var maxY = Math.max(0, (dvImage.offsetHeight * dvScale - dvStage.clientHeight) / 2);
    dvX = Math.max(-maxX, Math.min(maxX, dvX));
    dvY = Math.max(-maxY, Math.min(maxY, dvY));
  }

  function resetDvView() {
    dvScale = 1; dvX = 0; dvY = 0; applyDvTransform();
  }

  function setDvZoom(next) {
    dvScale = Math.max(1, Math.min(4, next));
    if (dvScale === 1) { dvX = 0; dvY = 0; }
    clampDvPan();
    applyDvTransform();
  }

  function updateDossierViewer() {
    if (!dossierDvOpen) return;
    var button = dossierButtons[dossierIndex];
    dvImage.src = button.getAttribute('data-src');
    dvImage.alt = 'Project dossier page ' + (dossierIndex + 1) + ': ' + button.getAttribute('data-title');
    dvPage.textContent = 'PAGE ' + pad2(dossierIndex + 1) + ' / ' + pad2(dossierCount);
    dvTitle.textContent = button.getAttribute('data-title');
    resetDvView();
  }

  function layoutDossierViewer() {
    if (!dossierDvOpen || !dossierViewer) return;
    var panelHeight = screenHeight();
    dossierViewer.style.height = Math.round(panelHeight) + 'px';
    dossierViewer.style.top = Math.round(pageTopOf(dossierStage, panelHeight, 0.03)) + 'px';
  }

  function openDossierViewer() {
    if (!dossierViewer || dossierDvOpen) return;
    dossierDvOpen = true;
    dossierViewer.hidden = false;
    dossierViewer.classList.add('is-open');
    document.body.classList.add('dossier-open');
    updateDossierViewer();
    layoutDossierViewer();
    revealPanel(dossierViewer);
    window.setTimeout(function () {
      if (!dossierDvOpen) return;
      layoutDossierViewer();
      revealPanel(dossierViewer);
    }, 60);
    if (dvClose) dvClose.focus({ preventScroll: true });
  }

  function closeDossierViewer() {
    if (!dossierDvOpen) return;
    dossierDvOpen = false;
    dossierViewer.classList.remove('is-open');
    dossierViewer.hidden = true;
    document.body.classList.remove('dossier-open');
  }

  if (dossierFull) dossierFull.addEventListener('click', openDossierViewer);
  if (dvClose) dvClose.addEventListener('click', closeDossierViewer);
  if (dvPrev) dvPrev.addEventListener('click', function () { showDossier(dossierIndex - 1); });
  if (dvNext) dvNext.addEventListener('click', function () { showDossier(dossierIndex + 1); });
  document.getElementById('dvZoomIn').addEventListener('click', function () { setDvZoom(dvScale * 1.35); });
  document.getElementById('dvZoomOut').addEventListener('click', function () { setDvZoom(dvScale / 1.35); });
  dvZoomReset.addEventListener('click', resetDvView);

  if (dvStage) {
    dvStage.addEventListener('wheel', function (event) {
      if (!dossierDvOpen) return;
      event.preventDefault();
      setDvZoom(dvScale * (event.deltaY < 0 ? 1.16 : 0.86));
    }, { passive: false });
    dvStage.addEventListener('dblclick', function () {
      if (dvScale > 1.02) resetDvView(); else setDvZoom(2.3);
    });
    dvStage.addEventListener('pointerdown', function (event) {
      if (!dossierDvOpen) return;
      if (event.target.closest('button')) return;
      dvPointers[event.pointerId] = { x: event.clientX, y: event.clientY };
      if (Object.keys(dvPointers).length === 1) {
        dvDragging = true;
        dvDragStart = { x: event.clientX - dvX, y: event.clientY - dvY };
        dvStage.classList.add('is-panning');
      } else if (Object.keys(dvPointers).length === 2) {
        dvLastPinch = pinchDv();
        dvDragging = false;
      }
      try { dvStage.setPointerCapture(event.pointerId); } catch (error) {}
    });
    dvStage.addEventListener('pointermove', function (event) {
      if (!dossierDvOpen || !dvPointers[event.pointerId]) return;
      dvPointers[event.pointerId] = { x: event.clientX, y: event.clientY };
      if (Object.keys(dvPointers).length >= 2) {
        var distance = pinchDv();
        if (dvLastPinch > 0) setDvZoom(dvScale * (distance / dvLastPinch));
        dvLastPinch = distance;
        return;
      }
      if (!dvDragging || !dvDragStart) return;
      dvX = event.clientX - dvDragStart.x;
      dvY = event.clientY - dvDragStart.y;
      clampDvPan();
      applyDvTransform();
    });
    function endDvPointer(event) {
      delete dvPointers[event.pointerId];
      if (Object.keys(dvPointers).length < 2) dvLastPinch = 0;
      if (Object.keys(dvPointers).length === 0) {
        dvDragging = false;
        dvDragStart = null;
        dvStage.classList.remove('is-panning');
      }
    }
    dvStage.addEventListener('pointerup', endDvPointer);
    dvStage.addEventListener('pointercancel', endDvPointer);
    dvStage.addEventListener('pointerleave', function (event) {
      if (event.pointerType === 'mouse' && !dvDragging) return;
      endDvPointer(event);
    });
    function pinchDv() {
      var ids = Object.keys(dvPointers);
      if (ids.length < 2) return 0;
      var a = dvPointers[ids[0]];
      var b = dvPointers[ids[1]];
      return Math.hypot(a.x - b.x, a.y - b.y);
    }
  }

  dossierViewer.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') { closeDossierViewer(); event.preventDefault(); }
    else if (event.key === 'ArrowLeft') { showDossier(dossierIndex - 1); event.preventDefault(); }
    else if (event.key === 'ArrowRight') { showDossier(dossierIndex + 1); event.preventDefault(); }
    else if (event.key === '+' || event.key === '=') { setDvZoom(dvScale * 1.35); event.preventDefault(); }
    else if (event.key === '-') { setDvZoom(dvScale / 1.35); event.preventDefault(); }
    else if (event.key === '0') { resetDvView(); event.preventDefault(); }
  });

  /* ------------------------------------------------------------ renders */
  var filmButtons = Array.prototype.slice.call(document.querySelectorAll('.film-thumb'));
  var renderStageImage = document.getElementById('renderStageImage');
  var renderCode = document.getElementById('renderCode');
  var renderFrame = document.getElementById('renderFrame');
  var renderLabel = document.getElementById('renderLabel');
  var renderIndex = 0;
  var renderCount = filmButtons.length;
  var renderOpen = false;
  var rvSwiped = false;

  function isPhone() { return window.matchMedia && window.matchMedia('(max-width: 700px)').matches; }

  function renderSrc(index) {
    var button = filmButtons[((index % renderCount) + renderCount) % renderCount];
    return isPhone() ? button.getAttribute('data-phone') : button.getAttribute('data-full');
  }

  function showRender(index) {
    if (!renderCount) return;
    renderIndex = ((index % renderCount) + renderCount) % renderCount;
    var button = filmButtons[renderIndex];
    renderStageImage.src = renderSrc(renderIndex);
    renderStageImage.alt = button.getAttribute('aria-label');
    renderCode.textContent = button.getAttribute('data-code');
    renderLabel.textContent = button.getAttribute('data-label');
    renderFrame.textContent = pad2(renderIndex + 1) + ' / ' + pad2(renderCount);
    filmButtons.forEach(function (item, i) { item.classList.toggle('is-active', i === renderIndex); });
    if (renderOpen) updateRenderViewer();
    var warm = new Image();
    warm.src = renderSrc(renderIndex + 1);
  }

  filmButtons.forEach(function (button, index) {
    button.addEventListener('click', function () { showRender(index); });
  });
  document.getElementById('renderPrev').addEventListener('click', function () { showRender(renderIndex - 1); });
  document.getElementById('renderNext').addEventListener('click', function () { showRender(renderIndex + 1); });

  /* ------------------------------------------------------ render viewer */
  var renderViewer = document.getElementById('renderViewer');
  var rvImage = document.getElementById('rvImage');
  var rvBackdrop = document.getElementById('rvBackdrop');
  var rvCode = document.getElementById('rvCode');
  var rvCount = document.getElementById('rvCount');
  var rvClose = document.getElementById('rvClose');
  var rvPrev = document.getElementById('rvPrev');
  var rvNext = document.getElementById('rvNext');

  function updateRenderViewer() {
    var button = filmButtons[renderIndex];
    var src = renderSrc(renderIndex);
    rvImage.src = src;
    rvImage.alt = button.getAttribute('aria-label');
    rvBackdrop.style.backgroundImage = 'url("' + src.replace(/"/g, '%22') + '")';
    rvCode.textContent = button.getAttribute('data-code');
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
    var rvStartX = 0, rvStartY = 0, rvTracking = false;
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

  /* ------------------------------------------------------------- process */
  var processRail = document.getElementById('processRail');
  function scrollProcess(direction) {
    if (!processRail) return;
    var card = processRail.querySelector('.sketch-card');
    var width = card ? card.getBoundingClientRect().width + 12 : 280;
    processRail.scrollBy({ left: direction * width * 2, behavior: 'smooth' });
  }
  document.getElementById('processPrev').addEventListener('click', function () { scrollProcess(-1); });
  document.getElementById('processNext').addEventListener('click', function () { scrollProcess(1); });

  /* -------------------------------------------------------------- resize */
  window.addEventListener('resize', function () {
    if (dossierDvOpen) layoutDossierViewer();
    if (renderOpen) layoutRenderViewer();
  });
  window.addEventListener('orientationchange', function () {
    if (dossierDvOpen) { layoutDossierViewer(); revealPanel(dossierViewer); }
    if (renderOpen) { layoutRenderViewer(); revealPanel(renderViewer); }
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      if (dossierDvOpen) closeDossierViewer();
      if (renderOpen) closeRenderViewer();
    }
  });

  showDossier(0, false);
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
