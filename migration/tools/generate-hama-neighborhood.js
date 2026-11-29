'use strict';

/**
 * Generates the standalone Residentia Neighborhood in Hama page.
 *
 * Source of truth: hama-neighborhood-data.js
 * Outputs:
 *   04_APPS_SCRIPT/ResidentiaNeighborhood.html
 *   03_REBUILT_SLIDESHOWS/preview/residentia-neighborhood.html
 */

const fs = require('fs');
const path = require('path');
const data = require('./hama-neighborhood-data');

const ROOT = path.resolve(__dirname, '..');
const APPS_DIR = path.join(ROOT, '04_APPS_SCRIPT');
const PREVIEW_DIR = path.join(ROOT, '03_REBUILT_SLIDESHOWS', 'preview');
const PRODUCTION_FILE = path.join(APPS_DIR, 'ResidentiaNeighborhood.html');
const PREVIEW_FILE = path.join(PREVIEW_DIR, 'residentia-neighborhood-in-hama-1.html');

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

function tickerMarkup() {
  const items = [
    '87 HA SITE',
    '2,400 RESIDENTS',
    '07 BLOCKS',
    '04 INCOME GROUPS',
    '01 MAIN BOULEVARD',
    'HAMA / 2022'
  ];
  const sequence = items.map((item, index) => [
    '  <span class="ticker-item"><i class="dot dot-' + ((index % 4) + 1) +
      '" aria-hidden="true"></i>' + escapeHtml(item) + '</span>'
  ].join('\n')).join('\n');
  return [
    '<div class="ticker" aria-hidden="true">',
    '  <div class="ticker-track">',
    sequence,
    sequence,
    '  </div>',
    '</div>'
  ].join('\n');
}

function overviewMarkup() {
  const paragraphs = data.OVERVIEW_TEXT.map(text => '      <p>' + escapeHtml(text) + '</p>')
    .join('\n');
  const stats = data.STATS.map(stat => [
    '      <div class="stat">',
    '        <b>' + escapeHtml(stat.value) + (stat.unit ? '<span>' + escapeHtml(stat.unit) + '</span>' : '') + '</b>',
    '        <span>' + escapeHtml(stat.label) + '</span>',
    '      </div>'
  ].join('\n')).join('\n');

  return [
    '<section class="section overview" aria-labelledby="plan-title">',
    '  <div class="wrap">',
    sectionHead('01', 'THE PLAN', '87 HECTARES / HAMA'),
    '    <h2 class="plan-title reveal" id="plan-title">A <em>complete</em> neighbourhood.</h2>',
    '    <div class="overview-grid">',
    '      <div class="plan-copy reveal">',
    paragraphs,
    '      </div>',
    '      <figure class="plan-figure reveal" aria-labelledby="figure-caption">',
    '        <div class="plan-figure-top"><span>FIGURE-GROUND / 07 BLOCKS</span><span>HAMA 1</span></div>',
    diagramMarkup(),
    '        <p class="plan-readout" aria-live="polite"><span id="planBlock">07 BLOCKS</span><span id="planNote">2,400 RESIDENTS</span></p>',
    '        <figcaption id="figure-caption">Diagrammatic plan — not to scale.</figcaption>',
    '      </figure>',
    '    </div>',
    '    <div class="stats reveal" aria-label="Project facts">',
    stats,
    '    </div>',
    '  </div>',
    '</section>'
  ].join('\n');
}

function diagramMarkup() {
  return [
    '        <svg class="plan-svg" viewBox="0 0 560 470" role="img" aria-label="Diagrammatic master plan with seven residential blocks, a central neighbourhood centre and an investment tower along a main boulevard">',
    '          <defs>',
    '            <pattern id="planGrid" width="28" height="28" patternUnits="userSpaceOnUse">',
    '              <path d="M 28 0 L 0 0 0 28" fill="none" stroke="rgba(243,240,232,.08)" stroke-width="1"/>',
    '            </pattern>',
    '            <filter id="pulseGlow"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>',
    '          </defs>',
    '          <rect width="560" height="470" fill="#101214"/>',
    '          <rect width="560" height="470" fill="url(#planGrid)"/>',
    '          <path d="M -20 430 C 120 390, 180 320, 285 255 S 470 165, 580 85" fill="none" stroke="#26282b" stroke-width="54" stroke-linecap="round"/>',
    '          <path d="M -20 430 C 120 390, 180 320, 285 255 S 470 165, 580 85" fill="none" stroke="#f3d34a" stroke-width="1.5" stroke-dasharray="8 10" opacity=".75"/>',
    '          <path d="M -20 448 C 120 408, 180 338, 285 273 S 470 183, 580 103" fill="none" stroke="#58b7e6" stroke-width="2" opacity=".55"/>',
    '          <g class="parcel parcel--pink" data-block="01" tabindex="0" role="listitem" aria-label="Block 01">',
    '            <polygon points="48,54 224,46 248,142 178,194 52,182"/>',
    '            <g class="footprints"><rect x="76" y="76" width="34" height="20"/><rect x="122" y="70" width="34" height="20"/><rect x="168" y="76" width="34" height="20"/><rect x="84" y="120" width="34" height="20"/><rect x="132" y="114" width="34" height="20"/></g>',
    '          </g>',
    '          <g class="parcel parcel--yellow" data-block="02" tabindex="0" role="listitem" aria-label="Block 02">',
    '            <polygon points="244,46 388,38 404,136 296,170 248,128"/>',
    '            <g class="footprints"><rect x="262" y="66" width="36" height="20"/><rect x="312" y="60" width="36" height="20"/><rect x="358" y="62" width="26" height="20"/><rect x="286" y="108" width="36" height="20"/></g>',
    '          </g>',
    '          <g class="parcel parcel--green" data-block="03" tabindex="0" role="listitem" aria-label="Block 03">',
    '            <polygon points="58,202 196,208 236,292 154,362 50,330"/>',
    '            <g class="footprints"><rect x="80" y="224" width="30" height="20"/><rect x="126" y="226" width="30" height="20"/><rect x="92" y="270" width="30" height="20"/><rect x="140" y="272" width="28" height="20"/></g>',
    '          </g>',
    '          <g class="parcel parcel--blue" data-block="04" tabindex="0" role="listitem" aria-label="Block 04">',
    '            <polygon points="218,314 348,294 390,378 306,432 198,414"/>',
    '            <g class="footprints"><rect x="238" y="332" width="30" height="20"/><rect x="286" y="320" width="30" height="20"/><rect x="330" y="330" width="30" height="20"/><rect x="252" y="376" width="30" height="20"/><rect x="300" y="380" width="30" height="20"/></g>',
    '          </g>',
    '          <g class="parcel parcel--orange" data-block="05" tabindex="0" role="listitem" aria-label="Block 05">',
    '            <polygon points="418,66 520,58 540,154 454,190 408,134"/>',
    '            <g class="footprints"><rect x="438" y="84" width="28" height="20"/><rect x="480" y="78" width="28" height="20"/><rect x="446" y="128" width="28" height="20"/></g>',
    '          </g>',
    '          <g class="parcel parcel--teal" data-block="06" tabindex="0" role="listitem" aria-label="Block 06">',
    '            <polygon points="432,210 532,200 544,300 466,336 412,284"/>',
    '            <g class="footprints"><rect x="450" y="230" width="30" height="20"/><rect x="496" y="222" width="24" height="20"/><rect x="458" y="276" width="30" height="20"/></g>',
    '          </g>',
    '          <g class="parcel parcel--blue" data-block="07" tabindex="0" role="listitem" aria-label="Block 07">',
    '            <polygon points="420,358 520,344 542,430 432,452 388,402"/>',
    '            <g class="footprints"><rect x="444" y="376" width="28" height="20"/><rect x="488" y="370" width="28" height="20"/><rect x="456" y="414" width="28" height="20"/></g>',
    '          </g>',
    '          <g class="plan-marker plan-marker--centre">',
    '            <circle cx="300" cy="248" r="22" fill="none" stroke="#f0528f" stroke-width="1.5" opacity=".55"/>',
    '            <circle cx="300" cy="248" r="9" fill="#f0528f"/>',
    '            <circle cx="300" cy="248" r="9" fill="none" stroke="#f0528f" stroke-width="2" filter="url(#pulseGlow)"><animate attributeName="r" values="9;24;9" dur="4s" repeatCount="indefinite"/><animate attributeName="opacity" values=".8;0;.8" dur="4s" repeatCount="indefinite"/></circle>',
    '            <text x="300" y="284" text-anchor="middle" class="plan-label">NEIGHBOURHOOD CENTRE</text>',
    '          </g>',
    '          <g class="plan-marker">',
    '            <rect x="468" y="140" width="7" height="34" fill="#f3d34a"/>',
    '            <rect x="460" y="174" width="23" height="4" fill="#f3d34a" opacity=".45"/>',
    '            <text x="488" y="160" class="plan-label">INVESTMENT TOWER</text>',
    '          </g>',
    '          <text x="208" y="345" class="plan-label plan-label--road" transform="rotate(-27 208 345)">MAIN BOULEVARD</text>',
    '          <g class="plan-compass" transform="translate(510 40)">',
    '            <circle r="30" fill="none" stroke="rgba(243,240,232,.24)"/>',
    '            <path d="M0 -24 L7 4 L0 -2 L-7 4 Z" fill="#f3d34a"/>',
    '            <text x="0" y="26" text-anchor="middle" class="plan-label">N</text>',
    '          </g>',
    '          <g class="plan-scale" transform="translate(36 442)">',
    '            <line x1="0" y1="0" x2="92" y2="0" stroke="#f3f0e8" stroke-width="2"/>',
    '            <line x1="0" y1="-4" x2="0" y2="4" stroke="#f3f0e8" stroke-width="2"/>',
    '            <line x1="46" y1="-3" x2="46" y2="3" stroke="#f3f0e8" stroke-width="1"/>',
    '            <line x1="92" y1="-4" x2="92" y2="4" stroke="#f3f0e8" stroke-width="2"/>',
    '            <text x="46" y="16" text-anchor="middle" class="plan-label">100 M</text>',
    '          </g>',
    '        </svg>'
  ].join('\n');
}

function programMarkup() {
  const cards = data.PROGRAM.map((item, index) => [
    '      <article class="program-card program-card--' + item.key + ' reveal">',
    '        <div class="program-top"><span>' + pad2(index + 1) + '</span><i aria-hidden="true"></i></div>',
    '        <h3>' + escapeHtml(item.name) + '</h3>',
    '        <p>' + escapeHtml(item.note) + '</p>',
    '      </article>'
  ].join('\n')).join('\n');

  return [
    '<section class="section program" aria-labelledby="program-title">',
    '  <div class="wrap">',
    sectionHead('02', 'PROGRAMME', 'RESIDENTIAL / SERVICES / RECREATION', 'program-title'),
    '    <div class="program-grid">',
    cards,
    '    </div>',
    '  </div>',
    '</section>'
  ].join('\n');
}

function boardMarkup(board, index, assetBase) {
  return [
    '<button class="sheet reveal" type="button" data-index="' + index + '"',
    '        data-src-1280="' + data.assetUrl(assetBase, board.file, 1280) + '"',
    '        data-src-2048="' + data.assetUrl(assetBase, board.file, 2048) + '"',
    '        data-plate="' + escapeHtml(board.plate) + '"',
    '        data-title="' + escapeHtml(board.title) + '"',
    '        aria-label="Open ' + escapeHtml(board.plate + ' — ' + board.title) + '">',
    '  <span class="sheet-frame">',
    '    <picture>',
    '      <source media="(max-width: 700px)" srcset="' +
      data.assetUrl(assetBase, board.file, 768) + '">',
    '      <img src="' + data.assetUrl(assetBase, board.file, 1280) + '" alt="' +
      escapeHtml(board.alt) + '" loading="lazy" decoding="async">',
    '    </picture>',
    '    <span class="sheet-tab">' + escapeHtml(board.plate) + '</span>',
    '    <span class="sheet-hover"><span>OPEN SHEET</span><span aria-hidden="true">＋</span></span>',
    '  </span>',
    '  <span class="sheet-caption">',
    '    <span class="sheet-no">' + escapeHtml(board.plate) + '</span>',
    '    <span class="sheet-title">' + escapeHtml(board.title) + '</span>',
    '    <span class="sheet-meta">' + escapeHtml(board.meta) + '</span>',
    '  </span>',
    '</button>'
  ].join('\n');
}

function boardsMarkup(assetBase) {
  return [
    '<section class="section boards" aria-labelledby="boards-title">',
    '  <div class="wrap">',
    sectionHead('03', 'MASTER PLAN SHEETS', '04 SHEETS', 'boards-title'),
    '    <p class="section-lede reveal">Four master-plan sheets document the land-use ' +
      'strategy, block studies, building models and unit plans. Open a sheet to inspect ' +
      'it full screen.</p>',
    '    <div class="boards-grid">',
    data.BOARDS.map((board, index) => boardMarkup(board, index, assetBase)).join('\n'),
    '    </div>',
    '    <p class="boards-hint" aria-hidden="true">SWIPE THROUGH SHEETS →</p>',
    '  </div>',
    '</section>'
  ].join('\n');
}

function rendersMarkup() {
  const tiles = data.RENDERS.map((render, index) => [
    '      <button class="render-tile reveal" type="button" data-index="' + index + '"',
    '              aria-label="Open ' + escapeHtml(render.code) + ' full screen">',
    '        <picture>',
    '          <source media="(max-width: 700px)" srcset="' +
      data.renderThumbUrl(render.id) + '">',
    '          <img src="' + data.renderUrl(render.id) + '" alt="' +
      escapeHtml(render.alt) + '" loading="' + (index < 3 ? 'eager' : 'lazy') + '" decoding="async">',
    '        </picture>',
    '        <span class="render-index">' + pad2(index + 1) + '</span>',
    '        <span class="render-overlay"><span>VIEW</span><span aria-hidden="true">⛶</span></span>',
    '        <span class="render-code">' + escapeHtml(render.code) + '</span>',
    '      </button>'
  ].join('\n')).join('\n');

  return [
    '<section class="section renders" aria-labelledby="renders-title">',
    '  <div class="wrap">',
    sectionHead('04', 'AERIAL STUDIES', '12 VIEWS', 'renders-title'),
    '    <p class="section-lede reveal">Twelve aerial models of the neighbourhood, its ' +
      'blocks, courtyards and public spaces.</p>',
    '    <div class="renders-grid">',
    tiles,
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
    sectionHead('05', 'TOOLS USED', 'WORKFLOW', 'tools-title'),
    '    <div class="tools-row reveal" aria-label="Software used">',
    toolsMarkup(),
    '    </div>',
    '  </div>',
    '</section>'
  ].join('\n');
}

function boardViewerMarkup() {
  return [
    '<div class="board-viewer" id="boardViewer" hidden role="dialog" aria-modal="true"',
    '     aria-label="Master plan sheet viewer">',
    '  <div class="bv-top">',
    '    <div class="bv-label"><span id="bvPlate">SHEET 01</span><b id="bvTitle">LAND USE &amp; DATA</b></div>',
    '    <div class="bv-actions">',
    '      <button class="bv-button" id="bvZoomOut" type="button" aria-label="Zoom out">−</button>',
    '      <button class="bv-button bv-zoom" id="bvZoomReset" type="button" aria-label="Reset zoom">100%</button>',
    '      <button class="bv-button" id="bvZoomIn" type="button" aria-label="Zoom in">＋</button>',
    '      <button class="bv-button bv-close" id="bvClose" type="button" aria-label="Close sheet viewer">×</button>',
    '    </div>',
    '  </div>',
    '  <div class="bv-stage" id="bvStage">',
    '    <img class="bv-image" id="bvImage" alt="" decoding="async">',
    '    <button class="bv-arrow prev" id="bvPrev" type="button" aria-label="Previous sheet">❮</button>',
    '    <button class="bv-arrow next" id="bvNext" type="button" aria-label="Next sheet">❯</button>',
    '    <span class="bv-count" id="bvCount">01 / 04</span>',
    '    <span class="bv-hint bv-hint-desk">DRAG TO PAN · SCROLL TO ZOOM · DOUBLE-CLICK TO RESET</span>',
    '    <span class="bv-hint bv-hint-mob">PINCH OR DOUBLE-TAP TO ZOOM · DRAG TO PAN</span>',
    '  </div>',
    '</div>'
  ].join('\n');
}

function renderViewerMarkup() {
  return [
    '<div class="render-viewer" id="renderViewer" hidden role="dialog" aria-modal="true"',
    '     aria-label="Aerial render viewer">',
    '  <div class="rv-backdrop" id="rvBackdrop"></div>',
    '  <img class="rv-image" id="rvImage" alt="" decoding="async">',
    '  <div class="rv-top">',
    '    <span class="rv-code" id="rvCode">AER-01</span>',
    '    <span class="rv-count" id="rvCount">01 / 12</span>',
    '    <button class="rv-close" id="rvClose" type="button" aria-label="Close viewer">×</button>',
    '  </div>',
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
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@300;400;500;600;700;800;900&amp;family=IBM+Plex+Mono:wght@400;500&amp;display=swap" rel="stylesheet">
<style>
  :root {
    --bg: #0b0c0d;
    --bg-2: #101214;
    --ink: #f3f0e8;
    --muted: rgba(243, 240, 232, 0.64);
    --faint: rgba(243, 240, 232, 0.4);
    --line: rgba(243, 240, 232, 0.16);
    --line-soft: rgba(243, 240, 232, 0.08);
    --pink: #f0528f;
    --yellow: #f3d34a;
    --blue: #58b7e6;
    --green: #83c94b;
    --orange: #ef8a3c;
    --teal: #45c2b1;
    --mono: 'IBM Plex Mono', 'Courier New', monospace;
    --pad: clamp(20px, 6vw, 60px);
    --section-y: 56px;
  }

  * { box-sizing: border-box; }

  html { background: var(--bg); -webkit-text-size-adjust: 100%; }

  body {
    margin: 0;
    min-height: 100vh;
    overflow-x: hidden;
    background-color: var(--bg);
    background-image:
      radial-gradient(1000px 560px at 88% 6%, rgba(240, 82, 143, 0.06), transparent 62%),
      radial-gradient(900px 500px at 4% 55%, rgba(88, 183, 230, 0.05), transparent 64%),
      linear-gradient(var(--line-soft) 1px, transparent 1px),
      linear-gradient(90deg, var(--line-soft) 1px, transparent 1px);
    background-size: auto, auto, 64px 64px, 64px 64px;
    color: var(--ink);
    font-family: 'Archivo', Arial, sans-serif;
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
    min-height: 620px;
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
    object-position: center 58%;
    filter: brightness(0.82) saturate(0.94);
    animation: hero-drift 30s ease-in-out infinite alternate;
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
      linear-gradient(180deg,
        rgba(11, 12, 13, 0.55) 0%,
        rgba(11, 12, 13, 0.16) 36%,
        rgba(11, 12, 13, 0.76) 76%,
        var(--bg) 100%),
      radial-gradient(circle at 22% 30%, rgba(240, 82, 143, 0.16), transparent 42%),
      radial-gradient(circle at 82% 14%, rgba(88, 183, 230, 0.12), transparent 36%);
  }

  .hero-grid {
    position: absolute;
    inset: 0;
    z-index: 1;
    background-image:
      linear-gradient(rgba(243, 240, 232, 0.06) 1px, transparent 1px),
      linear-gradient(90deg, rgba(243, 240, 232, 0.06) 1px, transparent 1px);
    background-size: 72px 72px;
    -webkit-mask-image: linear-gradient(180deg, transparent, #000 24%, #000 76%, transparent);
    mask-image: linear-gradient(180deg, transparent, #000 24%, #000 76%, transparent);
    pointer-events: none;
  }

  .hero-frame {
    position: absolute;
    inset: 16px;
    z-index: 2;
    pointer-events: none;
    opacity: 0.5;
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
    color: rgba(243, 240, 232, 0.62);
    text-transform: uppercase;
  }

  .hero-top { padding-top: 24px; }
  .hero-bottom { padding-bottom: 18px; }

  .hero-top .dot,
  .hero-bottom .dot {
    display: inline-block;
    width: 5px;
    height: 5px;
    margin-right: 8px;
    border-radius: 50%;
    background: var(--pink);
    vertical-align: middle;
  }

  .hero-content {
    position: relative;
    z-index: 2;
    width: 100%;
    padding: 34px 0 26px;
  }

  .hero-kicker {
    display: inline-flex;
    align-items: center;
    gap: 12px;
    margin: 0 0 20px;
    font-family: var(--mono);
    font-size: 9px;
    font-weight: 500;
    letter-spacing: 0.24em;
    color: var(--yellow);
    text-transform: uppercase;
    animation: rise 0.8s 0.05s both;
  }

  .hero-kicker::before,
  .hero-kicker::after {
    content: '';
    display: block;
    width: 30px;
    height: 1px;
    background: rgba(243, 211, 74, 0.5);
  }

  .hero h1 {
    margin: 0;
    font-family: 'Archivo', Arial, sans-serif;
    font-size: clamp(66px, 13.4vw, 178px);
    font-weight: 900;
    line-height: 0.78;
    letter-spacing: -0.045em;
    text-transform: uppercase;
    text-shadow: 0 24px 80px rgba(0, 0, 0, 0.42);
    animation: rise 0.9s 0.12s both;
  }

  .hero-sub {
    margin: 24px 0 0;
    font-size: clamp(17px, 2vw, 28px);
    font-weight: 500;
    line-height: 1.15;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: rgba(243, 240, 232, 0.84);
    animation: rise 0.9s 0.2s both;
  }

  .hero-sub span { color: var(--pink); }

  .hero-meta {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px 16px;
    margin: 18px 0 0;
    font-family: var(--mono);
    font-size: 9px;
    letter-spacing: 0.16em;
    color: rgba(243, 240, 232, 0.66);
    text-transform: uppercase;
    animation: rise 0.9s 0.28s both;
  }

  .hero-meta .sep { width: 22px; height: 1px; background: rgba(243, 240, 232, 0.3); }

  .hero-hud {
    position: absolute;
    right: var(--pad);
    bottom: 58px;
    z-index: 2;
    display: flex;
    align-items: center;
    gap: 10px;
    font-family: var(--mono);
    font-size: 8px;
    letter-spacing: 0.14em;
    color: var(--faint);
    text-transform: uppercase;
    animation: rise 0.9s 0.35s both;
  }

  .hero-hud b {
    color: var(--ink);
    font-weight: 500;
  }

  .compass {
    width: 46px;
    height: 46px;
    border: 1px solid rgba(243, 240, 232, 0.24);
    border-radius: 50%;
    position: relative;
  }

  .compass::before {
    content: '';
    position: absolute;
    left: 50%;
    top: 50%;
    width: 1px;
    height: 30px;
    background: var(--ink);
    transform: translate(-50%, -50%) rotate(24deg);
  }

  .compass::after {
    content: 'N';
    position: absolute;
    left: 50%;
    top: -13px;
    transform: translateX(-50%);
    font-family: var(--mono);
    font-size: 7px;
    color: var(--yellow);
  }

  @keyframes rise {
    from { opacity: 0; transform: translateY(16px); }
    to { opacity: 1; transform: translateY(0); }
  }

  /* --------------------------------------------------------------- ticker */
  .ticker {
    width: 100%;
    overflow: hidden;
    border-bottom: 1px solid var(--line);
    background: #0e1012;
  }

  .ticker-track {
    display: flex;
    width: max-content;
    animation: ticker 44s linear infinite;
  }

  .ticker-item {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    padding: 11px 28px;
    border-right: 1px solid var(--line-soft);
    font-family: var(--mono);
    font-size: 9px;
    letter-spacing: 0.16em;
    color: var(--muted);
    text-transform: uppercase;
    white-space: nowrap;
  }

  .ticker-item .dot { width: 5px; height: 5px; border-radius: 50%; }
  .dot-1 { background: var(--pink); }
  .dot-2 { background: var(--yellow); }
  .dot-3 { background: var(--blue); }
  .dot-4 { background: var(--green); }

  @keyframes ticker {
    from { transform: translateX(0); }
    to { transform: translateX(-50%); }
  }

  /* ------------------------------------------------------------- sections */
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
    color: var(--pink);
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
    font-weight: 800;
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
    max-width: 720px;
    margin: 22px 0 28px;
    color: var(--muted);
    font-size: clamp(15px, 1.5vw, 18px);
    font-weight: 400;
    line-height: 1.62;
  }

  /* ------------------------------------------------------------- overview */
  .overview { flex: 1 0 auto; display: flex; align-items: center; }

  .overview-grid {
    display: grid;
    grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.08fr);
    gap: clamp(30px, 5vw, 60px);
    align-items: start;
    margin-top: 6px;
  }

  .plan-title {
    margin: 26px 0 24px;
    font-size: clamp(38px, 5vw, 58px);
    font-weight: 800;
    line-height: 0.98;
    letter-spacing: -0.035em;
    text-transform: uppercase;
  }

  .plan-title em { color: var(--pink); font-style: normal; }

  .plan-copy p {
    max-width: 560px;
    margin: 0 0 16px;
    color: var(--muted);
    font-size: clamp(14px, 1.35vw, 17px);
    line-height: 1.72;
  }

  .plan-copy p:last-of-type { margin-bottom: 0; }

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
    font-weight: 800;
    line-height: 1;
    letter-spacing: -0.02em;
  }

  .stat b span {
    margin-left: 3px;
    font-family: var(--mono);
    font-size: 8px;
    font-weight: 400;
    color: var(--pink);
  }

  .stat > span {
    font-family: var(--mono);
    font-size: 7px;
    letter-spacing: 0.16em;
    color: var(--faint);
  }

  .plan-figure {
    margin: 0;
    border: 1px solid var(--line);
    background: #0e1012;
    padding: 10px;
  }

  .plan-figure-top {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    padding: 2px 2px 9px;
    font-family: var(--mono);
    font-size: 8px;
    letter-spacing: 0.14em;
    color: var(--faint);
    text-transform: uppercase;
  }

  .plan-svg { display: block; width: 100%; height: auto; border: 1px solid var(--line-soft); }

  .plan-svg .parcel polygon {
    stroke: rgba(243, 240, 232, 0.22);
    stroke-width: 1;
    transition: opacity 0.25s ease, stroke 0.25s ease;
  }

  .plan-svg .parcel { cursor: pointer; outline: none; }
  .plan-svg .parcel .footprints { fill: rgba(11, 12, 13, 0.5); }
  .parcel--pink polygon { fill: var(--pink); fill-opacity: 0.52; }
  .parcel--yellow polygon { fill: var(--yellow); fill-opacity: 0.5; }
  .parcel--green polygon { fill: var(--green); fill-opacity: 0.46; }
  .parcel--blue polygon { fill: var(--blue); fill-opacity: 0.5; }
  .parcel--orange polygon { fill: var(--orange); fill-opacity: 0.56; }
  .parcel--teal polygon { fill: var(--teal); fill-opacity: 0.46; }

  .plan-svg .parcel:hover polygon,
  .plan-svg .parcel:focus-visible polygon {
    stroke: var(--ink);
    stroke-width: 2;
    fill-opacity: 0.8;
  }

  .plan-svg .parcel:focus-visible polygon { stroke: var(--yellow); }

  .plan-label {
    font-family: var(--mono);
    font-size: 7px;
    letter-spacing: 0.12em;
    fill: rgba(243, 240, 232, 0.78);
    text-transform: uppercase;
  }

  .plan-label--road { fill: var(--yellow); }

  .plan-readout {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    margin: 10px 0 0;
    padding: 8px 2px 2px;
    border-top: 1px solid var(--line-soft);
    font-family: var(--mono);
    font-size: 8px;
    letter-spacing: 0.14em;
    color: var(--faint);
    text-transform: uppercase;
  }

  .plan-readout span:first-child { color: var(--yellow); }

  .plan-figure figcaption {
    padding: 7px 2px 1px;
    font-family: var(--mono);
    font-size: 7px;
    letter-spacing: 0.12em;
    color: rgba(243, 240, 232, 0.28);
    text-transform: uppercase;
  }

  /* -------------------------------------------------------------- program */
  .program-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 12px;
    margin-top: 26px;
  }

  .program-card {
    position: relative;
    display: flex;
    flex-direction: column;
    min-height: 188px;
    padding: 14px 14px 16px;
    border: 1px solid var(--line);
    border-top: 3px solid var(--c, var(--pink));
    background: rgba(243, 240, 232, 0.025);
    overflow: hidden;
    transition: transform 0.3s ease, border-color 0.3s ease, background 0.3s ease;
  }

  .program-card::after {
    content: '';
    position: absolute;
    right: -24px;
    bottom: -24px;
    width: 110px;
    height: 110px;
    border: 1px solid var(--c, var(--pink));
    border-radius: 50%;
    opacity: 0.18;
    pointer-events: none;
  }

  .program-card--residential { --c: var(--pink); }
  .program-card--services { --c: var(--yellow); }
  .program-card--recreation { --c: var(--green); }
  .program-card--circulation { --c: var(--blue); }

  .program-card:hover {
    transform: translateY(-5px);
    border-color: var(--c);
    background: rgba(243, 240, 232, 0.045);
  }

  .program-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 30px;
    font-family: var(--mono);
    font-size: 9px;
    letter-spacing: 0.14em;
    color: var(--c);
  }

  .program-top i {
    display: block;
    width: 26px;
    height: 26px;
    border: 1px solid var(--c);
    border-radius: 50%;
    opacity: 0.6;
  }

  .program-card h3 {
    margin: 0 0 8px;
    font-size: clamp(17px, 1.8vw, 22px);
    font-weight: 700;
    letter-spacing: 0.02em;
  }

  .program-card p {
    margin: 0;
    color: var(--muted);
    font-size: 12px;
    line-height: 1.55;
  }

  /* --------------------------------------------------------------- boards */
  .boards-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 20px;
    margin-top: 24px;
  }

  .sheet {
    display: block;
    width: 100%;
    margin: 0;
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
  }

  .sheet-frame {
    position: relative;
    display: block;
    padding: 9px;
    border: 1px solid rgba(243, 240, 232, 0.26);
    background: #111315;
    transition: border-color 0.3s ease, background 0.3s ease;
  }

  .sheet-frame picture,
  .sheet-frame img { display: block; width: 100%; }

  .sheet-frame img {
    aspect-ratio: 4 / 3;
    object-fit: cover;
    transition: transform 0.5s cubic-bezier(0.22, 0.61, 0.36, 1), filter 0.4s ease;
  }

  .sheet-frame::before,
  .sheet-frame::after {
    content: '';
    position: absolute;
    z-index: 2;
    width: 14px;
    height: 14px;
    border-color: var(--yellow);
    border-style: solid;
    opacity: 0;
    transition: opacity 0.3s ease;
  }

  .sheet-frame::before { top: -1px; left: -1px; border-width: 1px 0 0 1px; }
  .sheet-frame::after { right: -1px; bottom: -1px; border-width: 0 1px 1px 0; }

  .sheet-tab {
    position: absolute;
    top: 9px;
    left: 9px;
    z-index: 2;
    padding: 4px 7px;
    background: var(--yellow);
    color: #111315;
    font-family: var(--mono);
    font-size: 7px;
    font-weight: 500;
    letter-spacing: 0.14em;
  }

  .sheet-hover {
    position: absolute;
    inset: 9px;
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    padding: 14px;
    background: linear-gradient(180deg, transparent 50%, rgba(11, 12, 13, 0.86));
    color: #fff;
    font-family: var(--mono);
    font-size: 9px;
    letter-spacing: 0.16em;
    opacity: 0;
    transition: opacity 0.3s ease;
  }

  .sheet-hover span:last-child {
    font-family: 'Archivo', sans-serif;
    font-size: 22px;
    line-height: 1;
  }

  .sheet:hover .sheet-frame,
  .sheet:focus-visible .sheet-frame {
    border-color: var(--yellow);
    background: #15181a;
  }

  .sheet:hover .sheet-frame img,
  .sheet:focus-visible .sheet-frame img {
    transform: scale(1.012);
    filter: saturate(1.04);
  }

  .sheet:hover .sheet-frame::before,
  .sheet:hover .sheet-frame::after,
  .sheet:focus-visible .sheet-frame::before,
  .sheet:focus-visible .sheet-frame::after { opacity: 1; }

  .sheet:hover .sheet-hover,
  .sheet:focus-visible .sheet-hover { opacity: 1; }

  .sheet-caption {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 3px 12px;
    padding-top: 10px;
  }

  .sheet-no {
    grid-row: span 2;
    font-family: var(--mono);
    font-size: 8px;
    letter-spacing: 0.14em;
    color: var(--yellow);
    transform: translateY(3px);
  }

  .sheet-title {
    font-size: 15px;
    font-weight: 700;
    line-height: 1.1;
    letter-spacing: 0.01em;
  }

  .sheet-meta {
    font-family: var(--mono);
    font-size: 7px;
    letter-spacing: 0.1em;
    line-height: 1.5;
    color: var(--faint);
    text-transform: uppercase;
  }

  .boards-hint { display: none; }

  /* -------------------------------------------------------------- renders */
  .renders-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px;
    margin-top: 24px;
  }

  .render-tile {
    position: relative;
    display: block;
    width: 100%;
    margin: 0;
    padding: 0;
    border: 1px solid var(--line);
    background: #0e1012;
    overflow: hidden;
    cursor: pointer;
  }

  .render-tile picture,
  .render-tile img { display: block; width: 100%; height: 100%; }

  .render-tile img {
    aspect-ratio: 16 / 9;
    object-fit: cover;
    transition: transform 0.5s cubic-bezier(0.22, 0.61, 0.36, 1), filter 0.4s ease;
  }

  .render-tile::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 1;
    background: linear-gradient(180deg, rgba(11, 12, 13, 0.18), transparent 36%, rgba(11, 12, 13, 0.48));
    opacity: 0.7;
    transition: opacity 0.3s ease;
  }

  .render-index,
  .render-code {
    position: absolute;
    z-index: 3;
    font-family: var(--mono);
    font-size: 7px;
    letter-spacing: 0.14em;
    color: rgba(243, 240, 232, 0.82);
  }

  .render-index { top: 7px; left: 8px; }
  .render-code { right: 8px; bottom: 7px; }

  .render-overlay {
    position: absolute;
    inset: 0;
    z-index: 2;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    color: #fff;
    font-family: var(--mono);
    font-size: 8px;
    letter-spacing: 0.2em;
    opacity: 0;
    transition: opacity 0.3s ease;
  }

  .render-overlay span:last-child { font-size: 18px; }

  .render-tile:hover { border-color: var(--pink); }
  .render-tile:hover::after { opacity: 1; }
  .render-tile:hover .render-overlay { opacity: 1; }
  .render-tile:hover img,
  .render-tile:focus-visible img { transform: scale(1.03); filter: saturate(1.06); }
  .render-tile:focus-visible { outline: 2px solid var(--yellow); outline-offset: 3px; }

  /* ---------------------------------------------------------------- tools */
  .tools { flex: 0 0 auto; padding-bottom: 46px; }

  .tools-row {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 22px 32px;
    max-width: 680px;
    margin: 30px auto 0;
  }

  .tool { display: flex; flex-direction: column; align-items: center; gap: 8px; }

  .tool img {
    display: block;
    width: auto;
    height: 46px;
    object-fit: contain;
    filter: saturate(0.85);
    opacity: 0.9;
    transition: filter 0.3s ease, opacity 0.3s ease, transform 0.3s ease;
  }

  .tool span {
    font-family: var(--mono);
    font-size: 7px;
    letter-spacing: 0.14em;
    color: var(--faint);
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
    padding: 18px var(--pad) 22px;
    color: var(--faint);
    font-family: var(--mono);
    font-size: 8px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }

  /* --------------------------------------------------------- board viewer */
  .board-viewer {
    position: absolute;
    left: 0;
    width: 100%;
    height: 100vh;
    z-index: 2147483647;
    display: none;
    flex-direction: column;
    overflow: hidden;
    background: #0b0c0d;
  }

  .board-viewer.is-open { display: flex; }

  .bv-top {
    display: flex;
    flex: 0 0 auto;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 10px 14px;
    border-bottom: 1px solid var(--line);
    background: rgba(11, 12, 13, 0.94);
  }

  .bv-label {
    display: flex;
    align-items: baseline;
    gap: 12px;
    min-width: 0;
    font-family: var(--mono);
    font-size: 9px;
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }

  .bv-label span { color: var(--yellow); white-space: nowrap; }

  .bv-label b {
    overflow: hidden;
    color: var(--ink);
    font-weight: 500;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .bv-actions { display: flex; align-items: center; gap: 6px; }

  .bv-button {
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 34px;
    height: 32px;
    padding: 0 8px;
    border: 1px solid rgba(243, 240, 232, 0.2);
    border-radius: 0;
    background: rgba(243, 240, 232, 0.04);
    color: var(--ink);
    font-family: var(--mono);
    font-size: 14px;
    line-height: 1;
    cursor: pointer;
  }

  .bv-button:hover { border-color: var(--yellow); color: var(--yellow); }
  .bv-zoom { min-width: 54px; font-size: 9px; letter-spacing: 0.08em; }
  .bv-close { font-size: 20px; }

  .bv-stage {
    position: relative;
    flex: 1 1 auto;
    overflow: hidden;
    cursor: grab;
    touch-action: none;
    background:
      radial-gradient(1000px 620px at 50% 50%, rgba(243, 211, 74, 0.07), transparent 70%),
      linear-gradient(rgba(243, 240, 232, 0.04) 1px, transparent 1px),
      linear-gradient(90deg, rgba(243, 240, 232, 0.04) 1px, transparent 1px),
      #0e1012;
    background-size: auto, 56px 56px, 56px 56px, auto;
  }

  .bv-stage.is-panning { cursor: grabbing; }

  .bv-image {
    position: absolute;
    left: 50%;
    top: 50%;
    max-width: calc(100% - 24px);
    max-height: calc(100% - 24px);
    width: auto;
    height: auto;
    transform: translate(-50%, -50%) translate(0px, 0px) scale(1);
    transform-origin: center center;
    user-select: none;
    -webkit-user-drag: none;
    pointer-events: none;
    will-change: transform;
  }

  .bv-arrow {
    position: absolute;
    top: 50%;
    z-index: 2;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    padding: 0;
    border: 1px solid rgba(243, 240, 232, 0.24);
    border-radius: 50%;
    background: rgba(11, 12, 13, 0.55);
    color: #fff;
    font-family: inherit;
    font-size: 14px;
    cursor: pointer;
    transform: translateY(-50%);
    -webkit-backdrop-filter: blur(6px);
    backdrop-filter: blur(6px);
  }

  .bv-arrow:hover { border-color: var(--yellow); }
  .bv-arrow.prev { left: 14px; }
  .bv-arrow.next { right: 14px; }

  .bv-count,
  .bv-hint {
    position: absolute;
    z-index: 2;
    font-family: var(--mono);
    font-size: 9px;
    letter-spacing: 0.14em;
    color: rgba(243, 240, 232, 0.62);
    text-transform: uppercase;
    pointer-events: none;
  }

  .bv-count {
    left: 50%;
    bottom: 12px;
    padding: 4px 9px;
    border: 1px solid rgba(243, 240, 232, 0.16);
    background: rgba(11, 12, 13, 0.6);
    transform: translateX(-50%);
  }

  .bv-hint { left: 16px; bottom: 14px; font-size: 8px; }
  .bv-hint-mob { display: none; }
  body.board-open { overflow: hidden; }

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

  .rv-code,
  .rv-count {
    padding: 5px 9px;
    border: 1px solid rgba(243, 240, 232, 0.2);
    background: rgba(11, 12, 13, 0.66);
    color: var(--ink);
    font-family: var(--mono);
    font-size: 9px;
    letter-spacing: 0.14em;
    -webkit-backdrop-filter: blur(8px);
    backdrop-filter: blur(8px);
  }

  .rv-code { color: var(--yellow); }

  .rv-close {
    pointer-events: auto;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 38px;
    height: 38px;
    margin-left: auto;
    border: 1px solid rgba(243, 240, 232, 0.24);
    border-radius: 50%;
    background: rgba(11, 12, 13, 0.66);
    color: #fff;
    font-size: 22px;
    line-height: 1;
    cursor: pointer;
    -webkit-backdrop-filter: blur(8px);
    backdrop-filter: blur(8px);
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
    border: 1px solid rgba(243, 240, 232, 0.24);
    border-radius: 50%;
    background: rgba(11, 12, 13, 0.55);
    color: #fff;
    font-family: inherit;
    font-size: 14px;
    cursor: pointer;
    transform: translateY(-50%);
    -webkit-backdrop-filter: blur(6px);
    backdrop-filter: blur(6px);
  }

  .rv-arrow:hover { border-color: var(--yellow); }
  .rv-arrow.prev { left: 12px; }
  .rv-arrow.next { right: 12px; }

  .rv-hint {
    position: absolute;
    left: 50%;
    bottom: 12px;
    z-index: 3;
    transform: translateX(-50%);
    font-family: var(--mono);
    font-size: 8px;
    letter-spacing: 0.12em;
    color: rgba(243, 240, 232, 0.54);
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
  @media (max-width: 700px) {
    :root { --pad: 22px; --section-y: 40px; }

    .hero { min-height: 560px; }
    .hero-frame { inset: 10px; }
    .hero-top { padding-top: 17px; font-size: 8px; letter-spacing: 0.12em; }
    .hero-bottom { padding-bottom: 14px; font-size: 8px; letter-spacing: 0.1em; }
    .hero-top .hero-school { display: none; }
    .hero-content { padding: 28px 0 20px; }
    .hero-kicker { margin-bottom: 15px; font-size: 8px; letter-spacing: 0.18em; }
    .hero-kicker::before, .hero-kicker::after { width: 18px; }
    .hero h1 { font-size: clamp(52px, 14vw, 66px); line-height: 0.82; }
    .hero-sub { margin-top: 18px; font-size: 15px; letter-spacing: 0.1em; }
    .hero-meta { margin-top: 14px; font-size: 8px; gap: 8px 10px; }
    .hero-meta .sep { width: 12px; }
    .hero-hud { display: none; }

    .ticker-item { padding: 9px 18px; font-size: 8px; }

    .sec-head { flex-wrap: wrap; gap: 8px; padding-top: 11px; }
    .sec-rule { width: 18px; }
    .sec-head h2 { font-size: 30px; }
    .sec-note { font-size: 7px; }
    .section-lede { margin: 18px 0 22px; font-size: 14px; }

    .overview-grid { display: block; margin-top: 0; }
    .plan-title { font-size: 32px; margin: 20px 0 18px; }
    .plan-copy p { font-size: 14px; line-height: 1.7; }
    .stats { grid-template-columns: repeat(2, 1fr); margin-top: 22px; }
    .stat { padding: 10px 0; }
    .stat + .stat { padding-left: 0; }
    .stat:nth-child(2n) { border-right: 0; padding-left: 12px; }
    .stat:nth-child(3), .stat:nth-child(4) { border-bottom: 0; }
    .stat b { font-size: 30px; }
    .plan-figure { margin-top: 26px; }
    .plan-figure-top { font-size: 7px; }
    .plan-label { font-size: 6px; }

    .program-grid { grid-template-columns: repeat(2, 1fr); gap: 10px; margin-top: 20px; }
    .program-card { min-height: 178px; padding: 12px; }
    .program-top { margin-bottom: 22px; }
    .program-card h3 { font-size: 16px; }
    .program-card p { font-size: 11px; }

    .boards-grid {
      display: flex;
      gap: 14px;
      overflow-x: auto;
      scroll-snap-type: x mandatory;
      -webkit-overflow-scrolling: touch;
      padding-bottom: 6px;
      scrollbar-width: none;
    }
    .boards-grid::-webkit-scrollbar { display: none; }
    .sheet { flex: 0 0 86%; scroll-snap-align: center; }
    .sheet-frame { padding: 7px; }
    .sheet-tab { top: 7px; left: 7px; font-size: 6px; }
    .sheet-hover {
      inset: 7px;
      align-items: flex-start;
      justify-content: flex-end;
      padding: 9px;
      background: none;
      opacity: 1;
    }
    .sheet-hover span:first-child { display: none; }
    .sheet-hover span:last-child {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 27px;
      height: 27px;
      border: 1px solid rgba(243, 240, 232, 0.3);
      background: rgba(11, 12, 13, 0.64);
      font-size: 15px;
      -webkit-backdrop-filter: blur(6px);
      backdrop-filter: blur(6px);
    }
    .sheet-caption { padding-top: 8px; gap: 2px 9px; }
    .sheet-title { font-size: 14px; }
    .sheet-no { font-size: 7px; }
    .sheet-meta { font-size: 6px; }
    .boards-hint {
      display: block;
      margin: 14px 0 0;
      font-family: var(--mono);
      font-size: 7px;
      letter-spacing: 0.14em;
      color: var(--faint);
    }

    .renders-grid { grid-template-columns: repeat(2, 1fr); gap: 7px; margin-top: 20px; }
    .render-index, .render-code { font-size: 6px; }
    .render-overlay { display: none; }

    .tools { padding-top: 34px; padding-bottom: 30px; }
    .tools-row { margin-top: 24px; gap: 18px 14px; justify-content: center; }
    .tool img { height: 36px; }
    .tool span { font-size: 6px; }

    .copyright { flex-direction: column; align-items: flex-start; gap: 6px; font-size: 7px; padding-bottom: 16px; }

    .bv-top { padding: 8px 10px; }
    .bv-label { font-size: 8px; gap: 8px; }
    .bv-actions { gap: 4px; }
    .bv-button { min-width: 30px; height: 30px; padding: 0 6px; }
    .bv-zoom { min-width: 46px; font-size: 8px; }
    .bv-arrow { width: 34px; height: 34px; font-size: 12px; }
    .bv-arrow.prev { left: 8px; }
    .bv-arrow.next { right: 8px; }
    .bv-hint { left: 10px; bottom: 10px; font-size: 7px; }
    .bv-count { bottom: 9px; font-size: 8px; }
    .bv-hint-desk { display: none; }
    .bv-hint-mob { display: block; }

    .rv-top { top: 8px; left: 8px; right: 8px; }
    .rv-code, .rv-count { font-size: 8px; padding: 4px 7px; }
    .rv-close { width: 32px; height: 32px; font-size: 19px; }
    .rv-arrow { width: 32px; height: 32px; font-size: 12px; }
    .rv-arrow.prev { left: 7px; }
    .rv-arrow.next { right: 7px; }
    .rv-hint { font-size: 7px; bottom: 10px; }
  }

  @media (max-width: 380px) {
    :root { --pad: 18px; }
    .hero h1 { font-size: 48px; }
    .sec-head h2 { font-size: 27px; }
    .plan-title { font-size: 31px; }
    .program-card h3 { font-size: 15px; }
  }

  @media (prefers-reduced-motion: reduce) {
    .hero-media img,
    .hero-kicker,
    .hero h1,
    .hero-sub,
    .hero-meta,
    .hero-hud { animation: none; }
    .ticker-track { animation: none; }
    .slideshow-track, .sheet-frame img, .render-tile img, .program-card, .reveal { transition: none; }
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
    <div class="hero-grid" aria-hidden="true"></div>
    <div class="hero-frame" aria-hidden="true"></div>
    <div class="hero-top">
      <span><span class="dot" aria-hidden="true"></span>COLLAGE / URBAN PLANNING</span>
      <span class="hero-school">${escapeHtml(data.HERO.school)}</span>
    </div>
    <div class="hero-content">
      <p class="hero-kicker">${escapeHtml(data.HERO.kicker)}</p>
      <h1>${escapeHtml(data.HERO.title)}</h1>
      <p class="hero-sub">NEIGHBOURHOOD IN <span>HAMA 1</span></p>
      <p class="hero-meta">
        <span>${escapeHtml(data.HERO.semester)}</span>
        <span class="sep" aria-hidden="true"></span>
        <span>${escapeHtml(data.HERO.year)}</span>
        <span class="sep" aria-hidden="true"></span>
        <span>${escapeHtml(data.HERO.city)}</span>
      </p>
    </div>
    <div class="hero-hud">
      <span><b>87</b> HA / <b>2,400</b> RESIDENTS / <b>07</b> BLOCKS</span>
      <span class="compass" aria-hidden="true"></span>
    </div>
    <div class="hero-bottom">
      <span>SCROLL TO EXPLORE</span>
      <span>${escapeHtml(data.HERO.coords)}</span>
    </div>
  </header>

${tickerMarkup()}

${overviewMarkup()}

${programMarkup()}

${boardsMarkup(assetBase)}

${rendersMarkup()}

${toolsSectionMarkup()}

  <footer class="copyright">
    <span>${escapeHtml(data.COPYRIGHT_TEXT)}</span>
    <span>COLLAGE / HAMA 1 / 2022</span>
  </footer>
</main>

${boardViewerMarkup()}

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

  function imageSource(image) {
    if (!image) return '';
    var src = image.currentSrc || image.getAttribute('src');
    var picture = image.parentElement;
    var source = picture && picture.tagName === 'PICTURE'
      ? picture.querySelector('source[media]') : null;
    if (source && window.matchMedia &&
        window.matchMedia(source.getAttribute('media')).matches) {
      src = source.getAttribute('srcset');
    }
    return src;
  }

  function screenHeight() {
    var screenHeight = 0;
    if (window.screen) {
      screenHeight = window.screen.availHeight || window.screen.height || 0;
    }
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
    try {
      panel.scrollIntoView({ block: 'center', inline: 'nearest' });
    } catch (error) {
      // Scrolling is a convenience; the panel still works without it.
    }
  }

  /* -------------------------------------------------------- plan readout */
  var planBlock = document.getElementById('planBlock');
  var planNote = document.getElementById('planNote');
  if (planBlock && planNote) {
    var parcels = Array.prototype.slice.call(document.querySelectorAll('.parcel'));
    parcels.forEach(function (parcel) {
      function show() {
        planBlock.textContent = 'BLOCK ' + parcel.getAttribute('data-block');
        planNote.textContent = 'RESIDENTIAL BLOCK';
      }
      function hide() {
        planBlock.textContent = '07 BLOCKS';
        planNote.textContent = '2,400 RESIDENTS';
      }
      parcel.addEventListener('mouseenter', show);
      parcel.addEventListener('mouseleave', hide);
      parcel.addEventListener('focus', show);
      parcel.addEventListener('blur', hide);
    });
  }

  /* --------------------------------------------------------- board viewer */
  var boardButtons = Array.prototype.slice.call(document.querySelectorAll('.sheet'));
  var boardViewer = document.getElementById('boardViewer');
  var bvStage = document.getElementById('bvStage');
  var bvImage = document.getElementById('bvImage');
  var bvPlate = document.getElementById('bvPlate');
  var bvTitle = document.getElementById('bvTitle');
  var bvCount = document.getElementById('bvCount');
  var bvZoomReset = document.getElementById('bvZoomReset');
  var bvClose = document.getElementById('bvClose');
  var boardOpen = false;
  var boardIndex = 0;
  var boardReturnFocus = null;
  var bvScale = 1;
  var bvX = 0;
  var bvY = 0;
  var bvPointers = {};
  var bvLastPinch = 0;
  var bvDragging = false;
  var bvDragStart = null;

  function boardData(index) {
    var button = boardButtons[index];
    if (!button) return null;
    var isPhone = window.matchMedia && window.matchMedia('(max-width: 700px)').matches;
    return {
      src: button.getAttribute(isPhone ? 'data-src-1280' : 'data-src-2048'),
      plate: button.getAttribute('data-plate'),
      title: button.getAttribute('data-title'),
      button: button
    };
  }

  function applyBoardTransform() {
    bvImage.style.transform = 'translate(-50%, -50%) translate(' +
      Math.round(bvX) + 'px, ' + Math.round(bvY) + 'px) scale(' + bvScale.toFixed(3) + ')';
    bvZoomReset.textContent = Math.round(bvScale * 100) + '%';
  }

  function clampBoardPan() {
    if (!bvStage || !bvImage) return;
    var maxX = Math.max(0, (bvImage.offsetWidth * bvScale - bvStage.clientWidth) / 2);
    var maxY = Math.max(0, (bvImage.offsetHeight * bvScale - bvStage.clientHeight) / 2);
    bvX = Math.max(-maxX, Math.min(maxX, bvX));
    bvY = Math.max(-maxY, Math.min(maxY, bvY));
  }

  function resetBoardView() {
    bvScale = 1;
    bvX = 0;
    bvY = 0;
    applyBoardTransform();
  }

  function setBoardZoom(next) {
    bvScale = Math.max(1, Math.min(4, next));
    if (bvScale === 1) { bvX = 0; bvY = 0; }
    clampBoardPan();
    applyBoardTransform();
  }

  function updateBoard() {
    var item = boardData(boardIndex);
    if (!item) return;
    bvImage.src = item.src;
    bvImage.alt = item.title;
    bvPlate.textContent = item.plate;
    bvTitle.textContent = item.title;
    bvCount.textContent = pad2(boardIndex + 1) + ' / ' + pad2(boardButtons.length);
    resetBoardView();
  }

  function layoutBoard() {
    if (!boardOpen || !boardViewer) return;
    var panelHeight = screenHeight();
    boardViewer.style.height = Math.round(panelHeight) + 'px';
    boardViewer.style.top = Math.round(pageTopOf(boardButtons[boardIndex], panelHeight, 0.02)) + 'px';
  }

  function openBoard(index) {
    if (!boardViewer) return;
    boardIndex = index;
    if (!boardOpen) {
      boardReturnFocus = document.activeElement;
      boardOpen = true;
      boardViewer.hidden = false;
      boardViewer.classList.add('is-open');
      document.body.classList.add('board-open');
    }
    updateBoard();
    layoutBoard();
    revealPanel(boardViewer);
    window.setTimeout(function () {
      if (!boardOpen) return;
      layoutBoard();
      revealPanel(boardViewer);
      resetBoardView();
    }, 60);
    if (bvClose) bvClose.focus({ preventScroll: true });
  }

  function closeBoard() {
    if (!boardOpen) return;
    boardOpen = false;
    boardViewer.classList.remove('is-open');
    boardViewer.hidden = true;
    document.body.classList.remove('board-open');
    resetBoardView();
    if (boardReturnFocus && boardReturnFocus.focus) {
      boardReturnFocus.focus({ preventScroll: true });
    }
  }

  function stepBoard(delta) {
    if (!boardButtons.length) return;
    boardIndex = ((boardIndex + delta) % boardButtons.length + boardButtons.length) %
      boardButtons.length;
    updateBoard();
    layoutBoard();
  }

  boardButtons.forEach(function (button, index) {
    button.addEventListener('click', function () { openBoard(index); });
  });

  if (bvClose) bvClose.addEventListener('click', closeBoard);
  document.getElementById('bvPrev').addEventListener('click', function () { stepBoard(-1); });
  document.getElementById('bvNext').addEventListener('click', function () { stepBoard(1); });
  document.getElementById('bvZoomIn').addEventListener('click', function () { setBoardZoom(bvScale * 1.35); });
  document.getElementById('bvZoomOut').addEventListener('click', function () { setBoardZoom(bvScale / 1.35); });
  bvZoomReset.addEventListener('click', resetBoardView);

  if (bvStage) {
    bvStage.addEventListener('wheel', function (event) {
      if (!boardOpen) return;
      event.preventDefault();
      setBoardZoom(bvScale * (event.deltaY < 0 ? 1.16 : 0.86));
    }, { passive: false });

    bvStage.addEventListener('dblclick', function () {
      if (bvScale > 1.02) resetBoardView();
      else setBoardZoom(2.3);
    });

    bvStage.addEventListener('pointerdown', function (event) {
      if (!boardOpen) return;
      if (event.target.closest('button')) return;
      bvPointers[event.pointerId] = { x: event.clientX, y: event.clientY };
      if (Object.keys(bvPointers).length === 1) {
        bvDragging = true;
        bvDragStart = { x: event.clientX - bvX, y: event.clientY - bvY };
        bvStage.classList.add('is-panning');
      } else if (Object.keys(bvPointers).length === 2) {
        bvLastPinch = pinchDistance();
        bvDragging = false;
      }
      try { bvStage.setPointerCapture(event.pointerId); } catch (error) { /* ignore */ }
    });

    bvStage.addEventListener('pointermove', function (event) {
      if (!boardOpen || !bvPointers[event.pointerId]) return;
      bvPointers[event.pointerId] = { x: event.clientX, y: event.clientY };
      var count = Object.keys(bvPointers).length;
      if (count >= 2) {
        var distance = pinchDistance();
        if (bvLastPinch > 0) setBoardZoom(bvScale * (distance / bvLastPinch));
        bvLastPinch = distance;
        return;
      }
      if (!bvDragging || !bvDragStart) return;
      bvX = event.clientX - bvDragStart.x;
      bvY = event.clientY - bvDragStart.y;
      clampBoardPan();
      applyBoardTransform();
    });

    function endPointer(event) {
      delete bvPointers[event.pointerId];
      if (Object.keys(bvPointers).length < 2) bvLastPinch = 0;
      if (Object.keys(bvPointers).length === 0) {
        bvDragging = false;
        bvDragStart = null;
        bvStage.classList.remove('is-panning');
      }
    }

    bvStage.addEventListener('pointerup', endPointer);
    bvStage.addEventListener('pointercancel', endPointer);
    bvStage.addEventListener('pointerleave', function (event) {
      if (event.pointerType === 'mouse' && !bvDragging) return;
      endPointer(event);
    });

    function pinchDistance() {
      var ids = Object.keys(bvPointers);
      if (ids.length < 2) return 0;
      var a = bvPointers[ids[0]];
      var b = bvPointers[ids[1]];
      return Math.hypot(a.x - b.x, a.y - b.y);
    }
  }

  boardViewer.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') { closeBoard(); event.preventDefault(); }
    else if (event.key === 'ArrowLeft') { stepBoard(-1); event.preventDefault(); }
    else if (event.key === 'ArrowRight') { stepBoard(1); event.preventDefault(); }
    else if (event.key === '+' || event.key === '=') { setBoardZoom(bvScale * 1.35); event.preventDefault(); }
    else if (event.key === '-') { setBoardZoom(bvScale / 1.35); event.preventDefault(); }
    else if (event.key === '0') { resetBoardView(); event.preventDefault(); }
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && boardOpen) closeBoard();
  });

  /* -------------------------------------------------------- render viewer */
  var renderButtons = Array.prototype.slice.call(document.querySelectorAll('.render-tile'));
  var renderViewer = document.getElementById('renderViewer');
  var rvImage = document.getElementById('rvImage');
  var rvBackdrop = document.getElementById('rvBackdrop');
  var rvCode = document.getElementById('rvCode');
  var rvCount = document.getElementById('rvCount');
  var rvClose = document.getElementById('rvClose');
  var rvPrev = document.getElementById('rvPrev');
  var rvNext = document.getElementById('rvNext');
  var renderOpen = false;
  var renderIndex = 0;
  var renderReturnFocus = null;
  var rvSwiped = false;

  function renderSource(index) {
    var button = renderButtons[index];
    if (!button) return { src: '', alt: '', code: '' };
    var image = button.querySelector('img');
    return {
      src: imageSource(image),
      alt: image ? image.getAttribute('alt') : '',
      code: button.querySelector('.render-code').textContent
    };
  }

  function updateRenderViewer() {
    var item = renderSource(renderIndex);
    rvImage.src = item.src;
    rvImage.alt = item.alt;
    rvBackdrop.style.backgroundImage = 'url("' + item.src.replace(/"/g, '%22') + '")';
    rvCode.textContent = item.code;
    rvCount.textContent = pad2(renderIndex + 1) + ' / ' + pad2(renderButtons.length);
  }

  function layoutRenderViewer() {
    if (!renderOpen || !renderViewer) return;
    var panelHeight = screenHeight();
    renderViewer.style.height = Math.round(panelHeight) + 'px';
    renderViewer.style.top = Math.round(pageTopOf(renderButtons[renderIndex], panelHeight, 0.05)) + 'px';
  }

  function openRenderViewer(index) {
    if (!renderViewer) return;
    renderIndex = index;
    if (!renderOpen) {
      renderReturnFocus = document.activeElement;
      renderOpen = true;
      renderViewer.hidden = false;
      renderViewer.classList.add('is-open');
      document.body.classList.add('render-viewer-open');
    }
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
    if (renderReturnFocus && renderReturnFocus.focus) {
      renderReturnFocus.focus({ preventScroll: true });
    }
  }

  function stepRenderViewer(delta) {
    if (!renderButtons.length) return;
    renderIndex = ((renderIndex + delta) % renderButtons.length + renderButtons.length) %
      renderButtons.length;
    updateRenderViewer();
    layoutRenderViewer();
  }

  renderButtons.forEach(function (button, index) {
    button.addEventListener('click', function () { openRenderViewer(index); });
  });

  if (rvClose) rvClose.addEventListener('click', closeRenderViewer);
  if (rvPrev) rvPrev.addEventListener('click', function () { stepRenderViewer(-1); });
  if (rvNext) rvNext.addEventListener('click', function () { stepRenderViewer(1); });

  if (renderViewer) {
    renderViewer.addEventListener('click', function (event) {
      if (rvSwiped) { rvSwiped = false; return; }
      if (event.target === renderViewer || event.target === rvBackdrop) closeRenderViewer();
    });
    renderViewer.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') { closeRenderViewer(); event.preventDefault(); }
      else if (event.key === 'ArrowLeft') { stepRenderViewer(-1); event.preventDefault(); }
      else if (event.key === 'ArrowRight') { stepRenderViewer(1); event.preventDefault(); }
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
        stepRenderViewer(dx < 0 ? 1 : -1);
      }
    }, { passive: true });
  }

  window.addEventListener('resize', function () {
    if (boardOpen) layoutBoard();
    if (renderOpen) layoutRenderViewer();
  });
  window.addEventListener('orientationchange', function () {
    if (boardOpen) { layoutBoard(); revealPanel(boardViewer); }
    if (renderOpen) { layoutRenderViewer(); revealPanel(renderViewer); }
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      if (boardOpen) closeBoard();
      if (renderOpen) closeRenderViewer();
    }
  });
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
