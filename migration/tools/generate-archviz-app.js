'use strict';

/**
 * Generates the standalone ArchViz App / TODECORE Experience page.
 *
 * Source of truth: archviz-app-data.js
 * Outputs:
 *   04_APPS_SCRIPT/ArchVizApp.html
 *   03_REBUILT_SLIDESHOWS/preview/archviz-app.html
 */

const fs = require('fs');
const path = require('path');
const data = require('./archviz-app-data');

const ROOT = path.resolve(__dirname, '..');
const APPS_DIR = path.join(ROOT, '04_APPS_SCRIPT');
const PREVIEW_DIR = path.join(ROOT, '03_REBUILT_SLIDESHOWS', 'preview');
const PRODUCTION_FILE = path.join(APPS_DIR, 'ArchVizApp.html');
const PREVIEW_FILE = path.join(PREVIEW_DIR, 'archviz-app.html');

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

function sectionHead(index, title, note) {
  return [
    '<div class="sec-head reveal">',
    '  <span class="sec-index">' + index + '</span>',
    '  <span class="sec-rule" aria-hidden="true"></span>',
    '  <h2>' + escapeHtml(title) + '</h2>',
    '  <span class="sec-note">' + escapeHtml(note) + '</span>',
    '</div>'
  ].join('\n');
}

function heroMarkup(assetBase) {
  return [
    '<picture class="hero-media">',
    '  <source media="(max-width: 700px)" srcset="' +
      data.assetUrl(assetBase, 'feature-08', 768) + '">',
    '  <img src="' + data.assetUrl(assetBase, data.HERO.file, 1600) + '"',
    '       alt="' + escapeHtml(data.HERO.alt) + '"',
    '       loading="eager" fetchpriority="high" decoding="async">',
    '</picture>'
  ].join('\n      ');
}

function heroWindow(assetBase) {
  return [
    '<figure class="hero-window" aria-hidden="true">',
    '  <div class="window-bar">',
    '    <span class="win-dots"><i></i><i></i><i></i></span>',
    '    <b>TODECORE / MAIN MENU</b>',
    '    <em>LIVE</em>',
    '  </div>',
    '  <img src="' + data.assetUrl(assetBase, 'feature-01', 1100) + '" alt="" decoding="async">',
    '  <figcaption><span>01 / MAIN MENU</span><span>REAL-TIME PREVIEW</span></figcaption>',
    '</figure>'
  ].join('\n      ');
}

function overviewMarkup(assetBase) {
  const paragraphs = data.OVERVIEW.map(text =>
    '      <p>' + escapeHtml(text) + '</p>').join('\n');
  const specs = data.SPECS.map(spec => [
    '        <div class="spec-row"><span>' + escapeHtml(spec.key) + '</span><b>' +
      escapeHtml(spec.value) + '</b></div>'
  ].join('\n')).join('\n');

  return [
    '<section class="section overview" aria-labelledby="overview-title">',
    '  <div class="wrap">',
    sectionHead('01', 'OVERVIEW', 'THE APP / 2025'),
    '    <div class="overview-grid">',
    '      <div class="overview-copy reveal">',
    paragraphs,
    '      </div>',
    '      <aside class="spec-panel reveal" aria-label="Project specification">',
    '        <p class="spec-title">TODECORE / SPEC</p>',
    specs,
    '        <p class="spec-foot">REAL-TIME ARCHITECTURE / BUILT IN UNREAL ENGINE</p>',
    '      </aside>',
    '    </div>',
    '  </div>',
    '</section>'
  ].join('\n');
}

function launchMarkup(assetBase) {
  return [
    '<section class="section launch" id="film" aria-labelledby="launch-title">',
    '  <div class="wrap">',
    sectionHead('02', 'DEMO + FILM', 'SEE IT IN MOTION'),
    '    <div class="launch-grid">',
    '      <article class="demo-card reveal">',
    '        <span class="card-kicker">TODECORE EXPERIENCE / DEMO BUILD</span>',
    '        <h3>TRY THE<br><em>WALKTHROUGH.</em></h3>',
    '        <p>DEMO CAN BE DOWNLOADED <a href="' + data.LINKS.demo +
      '" target="_blank" rel="noopener">HERE</a>.</p>',
    '        <a class="btn btn-dark" href="' + data.LINKS.demo +
      '" target="_blank" rel="noopener">DOWNLOAD DEMO <span aria-hidden="true">↗</span></a>',
    '        <div class="demo-meta"><span>UNREAL ENGINE</span><span>2025</span><span>WINDOWS</span></div>',
    '      </article>',
    '      <article class="film-card reveal" id="filmCard">',
    '        <picture class="film-poster">',
    '          <source media="(max-width: 700px)" srcset="' +
      data.assetUrl(assetBase, 'feature-06', 768) + '">',
    '          <img src="' + data.assetUrl(assetBase, 'feature-06', 1100) + '"',
    '               alt="Advanced Photo Mode over the fireplace in the Al-Rashid Villas apartment"',
    '               loading="lazy" decoding="async">',
    '        </picture>',
    '        <div class="film-shade"></div>',
    '        <div class="film-top"><span>PROJECT FILM</span><span>' + data.VIDEO.duration + '</span></div>',
    '        <button class="film-play" id="filmPlay" type="button" aria-label="Play the project film">',
    '          <span aria-hidden="true">▶</span>',
    '        </button>',
    '        <div class="film-info">',
    '          <span>TDEXPERIENCE VID / VIMEO</span>',
    '          <strong>WATCH THE WALKTHROUGH</strong>',
    '        </div>',
    '      </article>',
    '    </div>',
    '    <div class="build-note reveal">',
    '      <span class="note-label">BUILD NOTE / FROM THE MAKER</span>',
    '      <p>' + escapeHtml(data.BUILD_NOTE) + '</p>',
    '    </div>',
    '  </div>',
    '</section>'
  ].join('\n');
}

function featuresMarkup(assetBase) {
  const tabs = data.FEATURES.map((feature, index) => [
    '        <button class="feature-tab' + (index === 0 ? ' is-active' : '') + '"',
    '                type="button" role="tab" aria-selected="' + (index === 0 ? 'true' : 'false') + '"',
    '                data-index="' + index + '" id="featureTab' + index + '">',
    '          <span>' + feature.code + '</span>',
    '          <b>' + escapeHtml(feature.title) + '</b>',
    '          <i aria-hidden="true">↗</i>',
    '        </button>'
  ].join('\n')).join('\n');

  const first = data.FEATURES[0];
  return [
    '<section class="section features" aria-labelledby="features-title">',
    '  <div class="wrap">',
    sectionHead('03', 'FEATURES', '08 SYSTEMS / REAL-TIME'),
    '    <div class="feature-shell">',
    '      <div class="feature-tabs reveal" id="featureTabs" role="tablist" aria-label="Application features">',
    tabs,
    '      </div>',
    '      <div class="feature-panel reveal">',
    '        <div class="feature-viewport" id="featureViewport" tabindex="0" role="region" aria-label="Feature preview">',
    '          <div class="viewport-bar">',
    '            <span id="featureHud">TODECORE / FEATURE 01</span>',
    '            <span class="viewport-live"><i aria-hidden="true"></i>LIVE / 60 FPS</span>',
    '          </div>',
    '          <div class="feature-media" id="featureMedia">',
    '            <img id="featureImage" src="' + data.assetUrl(assetBase, first.images[0].file, 1100) + '"',
    '                 alt="' + escapeHtml(first.images[0].alt) + '" loading="eager" decoding="async">',
    '            <div class="feature-inset" id="featureInset" hidden>',
    '              <img id="featureInsetImage" alt="" decoding="async">',
    '              <span>40.0 CM</span>',
    '            </div>',
    '            <span class="vp-corner tl" aria-hidden="true"></span>',
    '            <span class="vp-corner tr" aria-hidden="true"></span>',
    '            <span class="vp-corner bl" aria-hidden="true"></span>',
    '            <span class="vp-corner br" aria-hidden="true"></span>',
    '          </div>',
    '          <div class="feature-read">',
    '            <div class="feature-read-head">',
    '              <span id="featureNum">01 / 08</span>',
    '              <h3 id="featureTitle">' + escapeHtml(first.title) + '</h3>',
    '            </div>',
    '            <p id="featureText">' + escapeHtml(first.text) + '</p>',
    '            <div class="feature-nav">',
    '              <button id="featurePrev" type="button" aria-label="Previous feature">‹</button>',
    '              <span id="featureCount">01 / 08</span>',
    '              <button id="featureNext" type="button" aria-label="Next feature">›</button>',
    '            </div>',
    '          </div>',
    '        </div>',
    '      </div>',
    '    </div>',
    '  </div>',
    '</section>',
    '<script>window.__ARCHVIZ_FEATURES__ = ' + JSON.stringify(data.FEATURES.map(feature => ({
      code: feature.code,
      title: feature.title,
      text: feature.text,
      images: feature.images.map(image => ({
        alt: image.alt,
        src1100: data.assetUrl(assetBase, image.file, 1100),
        src768: data.assetUrl(assetBase, image.file, 768)
      }))
    }))).replace(/</g, '\\u003c') + ';</script>'
  ].join('\n');
}

function toolsMarkup() {
  return data.TOOLS.map(tool => [
    '        <div class="tool">',
    '          <img src="' + data.toolUrl(tool.id) + '" alt="' + escapeHtml(tool.name) +
      ' Logo" loading="lazy" decoding="async">',
    '          <span>' + escapeHtml(tool.name) + '</span>',
    '        </div>'
  ].join('\n')).join('\n');
}

function toolsSectionMarkup() {
  return [
    '<section class="section tools" aria-labelledby="tools-title">',
    '  <div class="wrap">',
    sectionHead('04', 'TOOLS USED', 'BUILD STACK'),
    '    <div class="tools-row reveal" aria-label="Software used">',
    toolsMarkup(),
    '    </div>',
    '    <p class="tools-line reveal">MODELING / REAL-TIME / POST / UI</p>',
    '  </div>',
    '</section>'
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
    --bg: #07090a;
    --bg-2: #0b0f10;
    --ink: #f3efe7;
    --muted: rgba(243, 239, 231, 0.64);
    --faint: rgba(243, 239, 231, 0.38);
    --line: rgba(243, 239, 231, 0.15);
    --line-soft: rgba(243, 239, 231, 0.07);
    --accent: #ff6b3d;
    --accent-soft: rgba(255, 107, 61, 0.13);
    --sand: #e7ddcf;
    --live: #b8f35f;
    --mono: 'IBM Plex Mono', 'Courier New', monospace;
    --serif: 'Instrument Serif', Georgia, serif;
    --pad: clamp(22px, 6vw, 62px);
    --section-y: clamp(60px, 8vw, 100px);
  }

  * { box-sizing: border-box; }
  html { background: var(--bg); -webkit-text-size-adjust: 100%; }

  body {
    margin: 0;
    min-height: 100vh;
    overflow-x: hidden;
    background-color: var(--bg);
    background-image:
      radial-gradient(980px 620px at 88% 0%, rgba(255, 107, 61, 0.08), transparent 64%),
      radial-gradient(760px 520px at 0% 46%, rgba(231, 221, 207, 0.045), transparent 62%),
      linear-gradient(rgba(243, 239, 231, 0.022) 1px, transparent 1px),
      linear-gradient(90deg, rgba(243, 239, 231, 0.022) 1px, transparent 1px);
    background-size: auto, auto, 84px 84px, 84px 84px;
    color: var(--ink);
    font-family: 'Space Grotesk', Arial, sans-serif;
    font-weight: 400;
    -webkit-font-smoothing: antialiased;
    text-rendering: optimizeLegibility;
  }

  img { max-width: 100%; }
  a { color: inherit; }

  main {
    display: flex;
    flex-direction: column;
    min-height: 100vh;
    width: 100%;
  }

  .wrap {
    width: 100%;
    max-width: 1240px;
    margin: 0 auto;
    padding: 0 var(--pad);
  }

  /* ---------------------------------------------------------------- hero */
  .hero {
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    min-height: 830px;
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
    object-position: center 52%;
    filter: brightness(0.58) contrast(1.06) saturate(0.9);
    animation: hero-drift 38s ease-in-out infinite alternate;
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
        rgba(7, 9, 10, 0.96) 0%,
        rgba(7, 9, 10, 0.76) 34%,
        rgba(7, 9, 10, 0.22) 68%,
        rgba(7, 9, 10, 0.5) 100%),
      linear-gradient(180deg,
        rgba(7, 9, 10, 0.74) 0%,
        rgba(7, 9, 10, 0.12) 36%,
        rgba(7, 9, 10, 0.78) 82%,
        var(--bg) 100%);
  }

  .hero-grid {
    position: absolute;
    inset: 0;
    z-index: 1;
    background-image:
      linear-gradient(rgba(243, 239, 231, 0.045) 1px, transparent 1px),
      linear-gradient(90deg, rgba(243, 239, 231, 0.045) 1px, transparent 1px);
    background-size: 90px 90px;
    -webkit-mask-image: radial-gradient(ellipse at 64% 46%, #000 0 38%, transparent 78%);
    mask-image: radial-gradient(ellipse at 64% 46%, #000 0 38%, transparent 78%);
    opacity: 0.85;
    pointer-events: none;
  }

  .hero-frame {
    position: absolute;
    inset: 16px;
    z-index: 2;
    pointer-events: none;
    opacity: 0.5;
    background:
      linear-gradient(var(--faint), var(--faint)) left top / 28px 1px no-repeat,
      linear-gradient(var(--faint), var(--faint)) left top / 1px 28px no-repeat,
      linear-gradient(var(--faint), var(--faint)) right top / 28px 1px no-repeat,
      linear-gradient(var(--faint), var(--faint)) right top / 1px 28px no-repeat,
      linear-gradient(var(--faint), var(--faint)) left bottom / 28px 1px no-repeat,
      linear-gradient(var(--faint), var(--faint)) left bottom / 1px 28px no-repeat,
      linear-gradient(var(--faint), var(--faint)) right bottom / 28px 1px no-repeat,
      linear-gradient(var(--faint), var(--faint)) right bottom / 1px 28px no-repeat;
  }

  .hero-top,
  .hero-bottom {
    position: relative;
    z-index: 3;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    font-family: var(--mono);
    font-size: 9px;
    letter-spacing: 0.16em;
    color: rgba(243, 239, 231, 0.62);
    text-transform: uppercase;
  }

  .hero-top { padding-top: 25px; }
  .hero-bottom { padding-bottom: 19px; }

  .hero-top .dot {
    display: inline-block;
    width: 6px;
    height: 6px;
    margin-right: 8px;
    border-radius: 50%;
    background: var(--accent);
    vertical-align: middle;
  }

  .hero-body {
    position: relative;
    z-index: 3;
    display: grid;
    grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
    gap: clamp(30px, 5vw, 70px);
    align-items: end;
    padding: 40px 0 30px;
  }

  .hero-copy { max-width: 720px; }

  .hero-kicker {
    display: inline-flex;
    align-items: center;
    gap: 12px;
    margin: 0 0 18px;
    color: var(--accent);
    font-family: var(--mono);
    font-size: 9px;
    font-weight: 500;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    animation: rise 0.8s 0.05s both;
  }

  .hero-kicker::before,
  .hero-kicker::after {
    content: '';
    display: block;
    width: 34px;
    height: 1px;
    background: rgba(255, 107, 61, 0.55);
  }

  .hero h1 {
    margin: 0;
    font-size: clamp(76px, 12vw, 150px);
    font-weight: 600;
    line-height: 0.76;
    letter-spacing: -0.065em;
    text-transform: uppercase;
    text-shadow: 0 24px 70px rgba(0, 0, 0, 0.5);
    animation: rise 0.9s 0.12s both;
  }

  .hero h1 span { display: block; }
  .hero h1 .accent { color: var(--accent); text-shadow: 0 0 50px rgba(255, 107, 61, 0.18); }

  .hero-tagline {
    margin: 22px 0 0;
    color: rgba(243, 239, 231, 0.72);
    font-family: var(--serif);
    font-size: clamp(22px, 2.6vw, 34px);
    font-style: italic;
    line-height: 1.1;
    letter-spacing: -0.01em;
    animation: rise 0.9s 0.2s both;
  }

  .hero-tagline em { color: var(--accent); font-style: italic; }

  .hero-meta {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 9px 13px;
    margin: 17px 0 0;
    color: rgba(243, 239, 231, 0.58);
    font-family: var(--mono);
    font-size: 8px;
    letter-spacing: 0.13em;
    text-transform: uppercase;
    animation: rise 0.9s 0.26s both;
  }

  .hero-meta .sep { width: 20px; height: 1px; background: rgba(243, 239, 231, 0.3); }

  .hero-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 27px;
    animation: rise 0.9s 0.32s both;
  }

  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 9px;
    padding: 12px 15px;
    border: 1px solid rgba(243, 239, 231, 0.22);
    background: rgba(7, 9, 10, 0.48);
    color: var(--ink);
    font-family: var(--mono);
    font-size: 8px;
    letter-spacing: 0.14em;
    text-decoration: none;
    text-transform: uppercase;
    -webkit-backdrop-filter: blur(8px);
    backdrop-filter: blur(8px);
    transition: border-color 0.2s ease, color 0.2s ease, background 0.2s ease;
  }

  .btn:hover { border-color: var(--accent); color: var(--accent); }

  .btn-primary {
    border-color: var(--accent);
    background: var(--accent);
    color: #0a0b0b;
  }

  .btn-primary:hover { background: #ff805a; color: #0a0b0b; }

  .hero-window {
    position: relative;
    width: 100%;
    max-width: 530px;
    margin: 0 0 4px auto;
    border: 1px solid rgba(243, 239, 231, 0.2);
    background: #0c1213;
    box-shadow: 0 38px 80px rgba(0, 0, 0, 0.55);
    transform: rotate(-2deg);
    animation: rise 0.9s 0.24s both;
  }

  .window-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 8px 10px;
    border-bottom: 1px solid rgba(243, 239, 231, 0.12);
    background: rgba(243, 239, 231, 0.045);
    color: var(--faint);
    font-family: var(--mono);
    font-size: 7px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }

  .win-dots { display: flex; gap: 4px; }
  .win-dots i { display: block; width: 5px; height: 5px; border-radius: 50%; background: rgba(243, 239, 231, 0.26); }
  .win-dots i:first-child { background: var(--accent); }
  .window-bar b { font-weight: 400; color: rgba(243, 239, 231, 0.72); }
  .window-bar em { color: var(--live); font-style: normal; }

  .hero-window > img { display: block; width: 100%; aspect-ratio: 16 / 9; object-fit: cover; }

  .hero-window figcaption {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    padding: 8px 10px;
    color: var(--faint);
    font-family: var(--mono);
    font-size: 7px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }

  .hero-window figcaption span:first-child { color: var(--accent); }

  .hero-phone-card { display: none; }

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

  .sec-head {
    display: flex;
    align-items: baseline;
    gap: 12px;
    padding-top: 13px;
    border-top: 1px solid var(--line);
  }

  .sec-index {
    color: var(--accent);
    font-family: var(--mono);
    font-size: 10px;
    font-weight: 500;
    letter-spacing: 0.16em;
  }

  .sec-rule { width: 34px; height: 1px; background: var(--line); transform: translateY(-5px); }

  .sec-head h2 {
    margin: 0 auto 0 0;
    font-size: clamp(42px, 6vw, 82px);
    font-weight: 500;
    line-height: 0.88;
    letter-spacing: -0.055em;
    text-transform: uppercase;
  }

  .sec-note {
    color: var(--faint);
    font-family: var(--mono);
    font-size: 8px;
    letter-spacing: 0.14em;
    text-align: right;
    text-transform: uppercase;
    white-space: nowrap;
  }

  /* ------------------------------------------------------------- overview */
  .overview-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.62fr);
    gap: clamp(34px, 7vw, 90px);
    align-items: start;
    margin-top: 38px;
  }

  .overview-copy p {
    max-width: 760px;
    margin: 0 0 20px;
    color: rgba(243, 239, 231, 0.74);
    font-size: clamp(15px, 1.35vw, 17.5px);
    font-weight: 300;
    line-height: 1.82;
  }

  .overview-copy p:first-child {
    color: var(--ink);
    font-size: clamp(17px, 1.55vw, 20px);
    line-height: 1.7;
  }

  .spec-panel {
    border-top: 1px solid var(--accent);
    padding-top: 12px;
  }

  .spec-title {
    margin: 0 0 12px;
    color: var(--accent);
    font-family: var(--mono);
    font-size: 8px;
    letter-spacing: 0.18em;
  }

  .spec-row {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 16px;
    padding: 11px 0;
    border-bottom: 1px solid var(--line-soft);
  }

  .spec-row span {
    color: var(--faint);
    font-family: var(--mono);
    font-size: 7px;
    letter-spacing: 0.14em;
  }

  .spec-row b {
    color: var(--ink);
    font-family: var(--mono);
    font-size: 8px;
    font-weight: 400;
    letter-spacing: 0.1em;
    text-align: right;
  }

  .spec-foot {
    margin: 17px 0 0;
    color: var(--faint);
    font-family: var(--mono);
    font-size: 7px;
    line-height: 1.7;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }

  /* --------------------------------------------------------------- launch */
  .launch-grid {
    display: grid;
    grid-template-columns: minmax(0, 0.88fr) minmax(0, 1.12fr);
    gap: 16px;
    margin-top: 34px;
  }

  .launch-grid > * { min-width: 0; }

  .demo-card {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    min-height: 380px;
    padding: clamp(26px, 3.8vw, 46px);
    background:
      radial-gradient(700px 400px at 100% 0%, rgba(255, 107, 61, 0.18), transparent 62%),
      var(--sand);
    color: #12110f;
  }

  .card-kicker {
    color: rgba(18, 17, 15, 0.56);
    font-family: var(--mono);
    font-size: 8px;
    letter-spacing: 0.15em;
    text-transform: uppercase;
  }

  .demo-card h3 {
    margin: 28px 0 0;
    font-size: clamp(42px, 4.6vw, 66px);
    font-weight: 500;
    line-height: 0.9;
    letter-spacing: -0.055em;
    text-transform: uppercase;
  }

  .demo-card h3 em {
    color: var(--accent);
    font-family: var(--serif);
    font-style: italic;
    font-weight: 400;
    text-transform: none;
    letter-spacing: -0.01em;
  }

  .demo-card p {
    max-width: 310px;
    margin: 22px 0 24px;
    color: rgba(18, 17, 15, 0.65);
    font-family: var(--mono);
    font-size: 8px;
    line-height: 1.7;
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }

  .demo-card p a {
    color: #12110f;
    border-bottom: 1px solid var(--accent);
    text-decoration: none;
  }

  .demo-card p a:hover { color: var(--accent); }

  .btn-dark {
    margin-top: auto;
    border-color: #12110f;
    background: #12110f;
    color: var(--sand);
  }

  .btn-dark:hover { border-color: var(--accent); background: var(--accent); color: #12110f; }

  .demo-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 15px;
    margin-top: 24px;
    padding-top: 12px;
    border-top: 1px solid rgba(18, 17, 15, 0.2);
    color: rgba(18, 17, 15, 0.52);
    font-family: var(--mono);
    font-size: 7px;
    letter-spacing: 0.12em;
  }

  .film-card {
    position: relative;
    min-height: 380px;
    overflow: hidden;
    border: 1px solid var(--line);
    background: #000;
  }

  .film-poster,
  .film-poster img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }

  .film-poster img {
    display: block;
    object-fit: cover;
    filter: saturate(0.85) brightness(0.8);
  }

  .film-shade {
    position: absolute;
    inset: 0;
    background:
      linear-gradient(180deg, rgba(7, 9, 10, 0.2), transparent 34%, rgba(7, 9, 10, 0.86) 100%),
      linear-gradient(90deg, rgba(7, 9, 10, 0.3), transparent 50%);
  }

  .film-top,
  .film-info {
    position: absolute;
    left: 18px;
    right: 18px;
    z-index: 2;
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
    color: rgba(243, 239, 231, 0.66);
    font-family: var(--mono);
    font-size: 8px;
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }

  .film-top { top: 16px; }

  .film-info {
    bottom: 18px;
    align-items: flex-end;
  }

  .film-info span { color: var(--accent); font-size: 7px; }
  .film-info strong {
    color: var(--ink);
    font-family: 'Space Grotesk', sans-serif;
    font-size: clamp(22px, 2.5vw, 34px);
    font-weight: 500;
    letter-spacing: -0.035em;
    text-align: right;
  }

  .film-play {
    position: absolute;
    left: 50%;
    top: 50%;
    z-index: 3;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 78px;
    height: 78px;
    padding: 0;
    border: 1px solid rgba(243, 239, 231, 0.6);
    border-radius: 50%;
    background: rgba(255, 107, 61, 0.92);
    color: #12110f;
    font-size: 20px;
    cursor: pointer;
    transform: translate(-50%, -50%);
    transition: transform 0.25s ease, background 0.25s ease;
    box-shadow: 0 0 0 12px rgba(255, 107, 61, 0.1);
  }

  .film-play:hover { transform: translate(-50%, -50%) scale(1.06); background: var(--accent-2); }

  .film-card.is-playing .film-poster,
  .film-card.is-playing .film-shade,
  .film-card.is-playing .film-play,
  .film-card.is-playing .film-info,
  .film-card.is-playing .film-top { display: none; }

  .film-card iframe {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    border: 0;
  }

  .build-note {
    position: relative;
    display: grid;
    grid-template-columns: 190px minmax(0, 1fr);
    gap: 24px;
    margin-top: 16px;
    padding: 28px 30px 30px;
    border: 1px solid var(--line);
    background: rgba(243, 239, 231, 0.025);
    overflow: hidden;
  }

  .build-note::before {
    content: '“';
    position: absolute;
    right: 18px;
    top: -42px;
    color: rgba(255, 107, 61, 0.09);
    font-family: var(--serif);
    font-size: 220px;
    line-height: 1;
    pointer-events: none;
  }

  .note-label {
    position: relative;
    z-index: 1;
    color: var(--accent);
    font-family: var(--mono);
    font-size: 8px;
    line-height: 1.7;
    letter-spacing: 0.15em;
    text-transform: uppercase;
  }

  .build-note p {
    position: relative;
    z-index: 1;
    max-width: 900px;
    margin: 0;
    color: rgba(243, 239, 231, 0.7);
    font-size: clamp(13px, 1.2vw, 15px);
    font-weight: 300;
    line-height: 1.8;
  }

  /* -------------------------------------------------------------- features */
  .feature-shell {
    display: grid;
    grid-template-columns: minmax(0, 0.58fr) minmax(0, 1.42fr);
    gap: clamp(26px, 4vw, 50px);
    align-items: start;
    margin-top: 34px;
  }

  .feature-tabs { border-top: 1px solid var(--line); }

  .feature-tab {
    display: grid;
    grid-template-columns: 30px minmax(0, 1fr) 16px;
    gap: 10px;
    align-items: center;
    width: 100%;
    padding: 13px 8px 13px 0;
    border: 0;
    border-bottom: 1px solid var(--line-soft);
    border-left: 2px solid transparent;
    background: none;
    color: var(--faint);
    font-family: var(--mono);
    font-size: 8px;
    letter-spacing: 0.1em;
    text-align: left;
    cursor: pointer;
    transition: color 0.2s ease, background 0.2s ease, border-color 0.2s ease, padding 0.2s ease;
  }

  .feature-tab span { color: var(--faint); font-size: 7px; }
  .feature-tab b { overflow: hidden; font-weight: 400; text-overflow: ellipsis; white-space: nowrap; }
  .feature-tab i { color: var(--faint); font-style: normal; opacity: 0.4; }
  .feature-tab:hover { color: var(--ink); }
  .feature-tab.is-active { padding-left: 8px; border-left-color: var(--accent); background: var(--accent-soft); color: var(--ink); }
  .feature-tab.is-active span { color: var(--accent); }
  .feature-tab.is-active i { color: var(--accent); opacity: 1; }

  .feature-viewport {
    border: 1px solid var(--line);
    background: #080b0c;
    outline: none;
    box-shadow: 0 28px 70px rgba(0, 0, 0, 0.28);
  }

  .feature-viewport:focus-visible { outline: 2px solid var(--accent); outline-offset: 4px; }

  .viewport-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 9px 12px;
    border-bottom: 1px solid var(--line);
    background: rgba(243, 239, 231, 0.035);
    color: var(--faint);
    font-family: var(--mono);
    font-size: 8px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }

  .viewport-bar > span:first-child { color: var(--ink); }
  .viewport-live { display: inline-flex; align-items: center; gap: 7px; color: var(--faint); }
  .viewport-live i {
    display: block;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--live);
    box-shadow: 0 0 10px rgba(184, 243, 95, 0.6);
  }

  .feature-media {
    position: relative;
    aspect-ratio: 16 / 9;
    overflow: hidden;
    background: #0b0f10;
  }

  .feature-media > img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: opacity 0.18s ease;
  }

  .feature-media::after {
    content: '';
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(rgba(243, 239, 231, 0.04) 1px, transparent 1px),
      linear-gradient(90deg, rgba(243, 239, 231, 0.04) 1px, transparent 1px);
    background-size: 70px 70px;
    -webkit-mask-image: radial-gradient(ellipse at center, transparent 30%, #000 100%);
    mask-image: radial-gradient(ellipse at center, transparent 30%, #000 100%);
    pointer-events: none;
  }

  .feature-inset {
    position: absolute;
    right: 13px;
    bottom: 13px;
    z-index: 2;
    width: clamp(120px, 18vw, 190px);
    border: 1px solid rgba(243, 239, 231, 0.24);
    background: #0b0f10;
    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.45);
  }

  .feature-inset img { display: block; width: 100%; aspect-ratio: 16 / 9; object-fit: cover; }
  .feature-inset span {
    display: block;
    padding: 5px 7px;
    color: var(--accent);
    font-family: var(--mono);
    font-size: 7px;
    letter-spacing: 0.14em;
  }

  .vp-corner {
    position: absolute;
    z-index: 2;
    width: 18px;
    height: 18px;
    border-color: rgba(255, 107, 61, 0.7);
    border-style: solid;
    pointer-events: none;
  }

  .vp-corner.tl { left: 10px; top: 10px; border-width: 1px 0 0 1px; }
  .vp-corner.tr { right: 10px; top: 10px; border-width: 1px 1px 0 0; }
  .vp-corner.bl { left: 10px; bottom: 10px; border-width: 0 0 1px 1px; }
  .vp-corner.br { right: 10px; bottom: 10px; border-width: 0 1px 1px 0; }

  .feature-read { padding: 20px 20px 18px; }

  .feature-read-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 14px;
    padding-bottom: 10px;
    border-bottom: 1px solid var(--line-soft);
  }

  .feature-read-head span {
    color: var(--accent);
    font-family: var(--mono);
    font-size: 8px;
    letter-spacing: 0.14em;
  }

  .feature-read h3 {
    margin: 0;
    font-size: clamp(18px, 1.9vw, 24px);
    font-weight: 500;
    line-height: 1;
    letter-spacing: -0.025em;
    text-align: right;
    text-transform: uppercase;
  }

  .feature-read p {
    max-width: 760px;
    margin: 14px 0 16px;
    color: var(--muted);
    font-size: clamp(12px, 1.15vw, 14px);
    font-weight: 300;
    line-height: 1.72;
  }

  .feature-nav {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding-top: 12px;
    border-top: 1px solid var(--line-soft);
  }

  .feature-nav button {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 34px;
    height: 30px;
    padding: 0;
    border: 1px solid var(--line);
    background: transparent;
    color: var(--ink);
    font-family: var(--serif);
    font-size: 20px;
    line-height: 1;
    cursor: pointer;
  }

  .feature-nav button:hover { border-color: var(--accent); color: var(--accent); }
  .feature-nav span {
    color: var(--faint);
    font-family: var(--mono);
    font-size: 8px;
    letter-spacing: 0.14em;
  }

  /* ---------------------------------------------------------------- tools */
  .tools-row {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 22px 34px;
    max-width: 820px;
    margin: 36px auto 0;
  }

  .tool { display: flex; flex-direction: column; align-items: center; gap: 9px; }

  .tool img {
    display: block;
    width: auto;
    height: 44px;
    object-fit: contain;
    filter: saturate(0.75);
    opacity: 0.88;
    transition: filter 0.3s ease, opacity 0.3s ease, transform 0.3s ease;
  }

  .tool span {
    color: var(--faint);
    font-family: var(--mono);
    font-size: 7px;
    letter-spacing: 0.13em;
    text-transform: uppercase;
  }

  .tools-line {
    margin: 20px 0 0;
    color: var(--faint);
    font-family: var(--mono);
    font-size: 7px;
    letter-spacing: 0.18em;
    text-align: center;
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

  /* --------------------------------------------------------------- reveal */
  .reveal {
    opacity: 0;
    transform: translateY(18px);
    transition: opacity 0.7s ease, transform 0.7s cubic-bezier(0.22, 0.61, 0.36, 1);
  }

  .reveal.is-visible { opacity: 1; transform: translateY(0); }

  /* ---------------------------------------------------------------- tablet */
  @media (max-width: 1020px) {
    .hero-body { grid-template-columns: minmax(0, 1fr); align-items: start; }
    .hero-window { display: none; }
    .feature-shell { grid-template-columns: 1fr; }
    .feature-tabs {
      display: flex;
      gap: 7px;
      overflow-x: auto;
      padding-bottom: 6px;
      border-top: 0;
      scrollbar-width: thin;
      scrollbar-color: var(--accent) transparent;
    }
    .feature-tab {
      flex: 0 0 210px;
      grid-template-columns: 26px minmax(0, 1fr) 12px;
      border: 1px solid var(--line-soft);
      border-left: 2px solid transparent;
      padding: 11px 9px;
    }
    .feature-tab.is-active { padding-left: 9px; }
  }

  @media (max-width: 920px) {
    .overview-grid { grid-template-columns: 1fr; gap: 34px; }
    .spec-panel { max-width: 520px; }
    .launch-grid { grid-template-columns: 1fr; }
    .demo-card { min-height: 340px; }
    .film-card { min-height: 420px; }
  }

  @media (max-width: 700px) {
    :root { --pad: 22px; --section-y: 66px; }

    .wrap { max-width: 390px; }

    .hero { min-height: 750px; }
    .hero-frame { inset: 10px; }
    .hero-top { padding-top: 17px; font-size: 8px; letter-spacing: 0.1em; }
    .hero-bottom { padding-bottom: 14px; font-size: 8px; letter-spacing: 0.09em; }
    .hero-top .hero-school { display: none; }
    .hero-body { display: block; padding: 26px 0 20px; }
    .hero-copy { max-width: none; }
    .hero-kicker { margin-bottom: 14px; font-size: 8px; letter-spacing: 0.15em; }
    .hero-kicker::before, .hero-kicker::after { width: 18px; }
    .hero h1 { font-size: clamp(62px, 18vw, 86px); line-height: 0.78; }
    .hero-tagline { margin-top: 18px; font-size: 24px; }
    .hero-meta { margin-top: 14px; font-size: 7px; gap: 7px 9px; }
    .hero-meta .sep { width: 12px; }
    .hero-actions { margin-top: 22px; gap: 8px; }
    .btn { padding: 11px 12px; font-size: 7px; }
    .hero-window { display: none; }
    .hero-phone-card {
      display: block;
      margin-top: 22px;
      border: 1px solid rgba(243, 239, 231, 0.2);
      background: #0c1213;
    }
    .hero-phone-card > img { display: block; width: 100%; aspect-ratio: 16 / 9; object-fit: cover; }
    .hero-phone-card figcaption {
      display: flex;
      justify-content: space-between;
      gap: 10px;
      padding: 7px 9px;
      color: var(--faint);
      font-family: var(--mono);
      font-size: 6px;
      letter-spacing: 0.1em;
      text-transform: uppercase;
    }
    .hero-phone-card figcaption span:first-child { color: var(--accent); }

    .sec-head { flex-wrap: wrap; gap: 8px; padding-top: 11px; }
    .sec-rule { width: 18px; }
    .sec-head h2 { font-size: clamp(34px, 10vw, 39px); line-height: 0.92; }
    .sec-note { font-size: 7px; }

    .overview-grid { margin-top: 26px; gap: 30px; }
    .overview-copy p { margin-bottom: 22px; font-size: 13px; line-height: 1.84; }
    .overview-copy p:first-child { font-size: 15px; }
    .spec-row { padding: 10px 0; }
    .spec-row b { font-size: 7px; }

    .launch-grid { margin-top: 26px; gap: 10px; }
    .demo-card { min-height: 0; padding: 29px 22px; }
    .demo-card h3 { margin-top: 22px; font-size: clamp(31px, 8.8vw, 38px); }
    .demo-card p { margin: 18px 0 22px; font-size: 7px; }
    .demo-meta { margin-top: 18px; }
    .film-card { min-height: 0; aspect-ratio: 16 / 9; }
    .film-play { width: 58px; height: 58px; font-size: 15px; }
    .film-top, .film-info { left: 12px; right: 12px; }
    .film-top { top: 12px; font-size: 7px; }
    .film-info { bottom: 12px; }
    .film-info strong { font-size: 16px; }
    .film-info span { font-size: 6px; }

    .build-note { display: block; margin-top: 12px; padding: 25px 20px; }
    .note-label { display: block; margin-bottom: 14px; font-size: 7px; }
    .build-note p { font-size: 12px; line-height: 1.72; }
    .build-note::before { font-size: 150px; top: -28px; right: 10px; }

    .feature-shell { margin-top: 28px; gap: 14px; }
    .feature-tab { flex-basis: 190px; padding: 10px 8px; font-size: 7px; }
    .feature-tab b { white-space: nowrap; }
    .feature-viewport { box-shadow: none; }
    .viewport-bar { padding: 8px 9px; font-size: 7px; }
    .feature-read { padding: 18px 13px 16px; }
    .feature-read-head { display: block; }
    .feature-read h3 { margin-top: 7px; font-size: 20px; text-align: left; }
    .feature-read p { font-size: 11.5px; line-height: 1.62; }
    .feature-nav button { width: 32px; height: 28px; font-size: 18px; }
    .feature-inset { right: 8px; bottom: 8px; width: 118px; }
    .vp-corner { width: 14px; height: 14px; }
    .vp-corner.tl { left: 7px; top: 7px; }
    .vp-corner.tr { right: 7px; top: 7px; }
    .vp-corner.bl { left: 7px; bottom: 7px; }
    .vp-corner.br { right: 7px; bottom: 7px; }

    .tools-row { justify-content: center; gap: 18px 16px; margin-top: 38px; }
    .tool img { height: 34px; }
    .tool span { font-size: 6px; }
    .tools-line { font-size: 6px; }

    .copyright { flex-direction: column; align-items: flex-start; gap: 6px; font-size: 7px; padding-bottom: 16px; }
  }

  @media (max-width: 380px) {
    :root { --pad: 18px; }
    .hero h1 { font-size: 58px; }
    .demo-card h3 { font-size: 38px; }
  }

  @media (prefers-reduced-motion: reduce) {
    .hero-media img, .hero-kicker, .hero h1, .hero-tagline, .hero-meta, .hero-actions, .hero-window { animation: none; }
    .reveal { opacity: 1; transform: none; transition: none; }
    .hero-media img { transform: none; }
    .feature-media > img, .feature-tab, .btn, .film-play, .tool img { transition: none; }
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
      <span><span class="dot" aria-hidden="true"></span>TODECORE / ARCHVIZ APP</span>
      <span class="hero-school">BUILD 2025 / REAL-TIME</span>
    </div>
    <div class="hero-body">
      <div class="hero-copy">
        <p class="hero-kicker">${escapeHtml(data.HERO.kicker)}</p>
        <h1><span>ARCHVIZ</span><span class="accent">APP</span></h1>
        <p class="hero-tagline">WALK THE SPACE / <em>BEFORE IT EXISTS.</em></p>
        <p class="hero-meta">
          ${data.HERO.meta.map((item, index) =>
            (index ? '<span class="sep" aria-hidden="true"></span>' : '') +
            '<span>' + escapeHtml(item) + '</span>').join('\n          ')}
        </p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="${data.LINKS.demo}" target="_blank" rel="noopener">DOWNLOAD DEMO <span aria-hidden="true">↗</span></a>
          <a class="btn" href="#film">WATCH THE FILM <span aria-hidden="true">↓</span></a>
        </div>
        <figure class="hero-phone-card" aria-hidden="true">
          <div class="window-bar">
            <span class="win-dots"><i></i><i></i><i></i></span>
            <b>TODECORE / MAIN MENU</b>
            <em>LIVE</em>
          </div>
          <img src="${data.assetUrl(assetBase, 'feature-01', 768)}" alt="" decoding="async">
          <figcaption><span>01 / MAIN MENU</span><span>REAL-TIME PREVIEW</span></figcaption>
        </figure>
      </div>
      ${heroWindow(assetBase)}
    </div>
    <div class="hero-bottom">
      <span>UNREAL ENGINE / REAL-TIME WALKTHROUGH</span>
      <span>SCROLL TO EXPLORE ↓</span>
    </div>
  </header>

  ${overviewMarkup(assetBase)}

  ${launchMarkup(assetBase)}

  ${featuresMarkup(assetBase)}

  ${toolsSectionMarkup()}

  <footer class="copyright">
    <span>${escapeHtml(data.COPYRIGHT_TEXT)}</span>
    <span>TODECORE / 2025</span>
  </footer>
</main>

<script>
(function () {
  'use strict';

  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var featureData = window.__ARCHVIZ_FEATURES__ || [];
  var vimeoEmbed = ${JSON.stringify(data.vimeoEmbedUrl())};

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function isPhone() {
    return window.matchMedia && window.matchMedia('(max-width: 700px)').matches;
  }

  function pad2(number) {
    return (number < 10 ? '0' : '') + number;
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

  /* ------------------------------------------------------------- film */
  var filmCard = document.getElementById('filmCard');
  var filmPlay = document.getElementById('filmPlay');
  function playFilm() {
    if (!filmCard || filmCard.classList.contains('is-playing')) return;
    filmCard.classList.add('is-playing');
    var frame = document.createElement('iframe');
    frame.src = vimeoEmbed + '&autoplay=1';
    frame.title = ${JSON.stringify(data.VIDEO.title)};
    frame.setAttribute('allow', 'autoplay; fullscreen; picture-in-picture; encrypted-media');
    frame.setAttribute('allowfullscreen', '');
    frame.setAttribute('loading', 'eager');
    filmCard.appendChild(frame);
  }
  if (filmPlay) filmPlay.addEventListener('click', playFilm);

  /* ---------------------------------------------------------- features */
  var featureImage = document.getElementById('featureImage');
  var featureInset = document.getElementById('featureInset');
  var featureInsetImage = document.getElementById('featureInsetImage');
  var featureHud = document.getElementById('featureHud');
  var featureNum = document.getElementById('featureNum');
  var featureCount = document.getElementById('featureCount');
  var featureTitle = document.getElementById('featureTitle');
  var featureText = document.getElementById('featureText');
  var featureViewport = document.getElementById('featureViewport');
  var featureMedia = document.getElementById('featureMedia');
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.feature-tab'));
  var featurePrev = document.getElementById('featurePrev');
  var featureNext = document.getElementById('featureNext');
  var featureIndex = 0;

  function featureImageSrc(feature, imageIndex) {
    var image = feature.images[imageIndex || 0];
    if (!image) return '';
    return isPhone() ? image.src768 : image.src1100;
  }

  function preloadFeature(index) {
    if (!featureData.length) return;
    var item = featureData[((index % featureData.length) + featureData.length) % featureData.length];
    var image = new Image();
    image.src = featureImageSrc(item, 0);
  }

  function setFeature(index, announce) {
    if (!featureData.length) return;
    featureIndex = clamp(index, 0, featureData.length - 1);
    var feature = featureData[featureIndex];

    featureImage.src = featureImageSrc(feature, 0);
    featureImage.alt = feature.images[0].alt;
    featureHud.textContent = 'TODECORE / FEATURE ' + feature.code;
    featureNum.textContent = feature.code + ' / ' + pad2(featureData.length);
    featureCount.textContent = feature.code + ' / ' + pad2(featureData.length);
    featureTitle.textContent = feature.title;
    featureText.textContent = feature.text;

    if (feature.images.length > 1) {
      featureInsetImage.src = featureImageSrc(feature, 1);
      featureInsetImage.alt = feature.images[1].alt;
      featureInset.hidden = false;
    } else {
      featureInset.hidden = true;
      featureInsetImage.removeAttribute('src');
      featureInsetImage.alt = '';
    }

    tabs.forEach(function (tab, tabIndex) {
      var active = tabIndex === featureIndex;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
      tab.tabIndex = active ? 0 : -1;
      if (active && announce && isPhone() && tab.scrollIntoView) {
        try { tab.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); } catch (e) {}
      }
    });

    preloadFeature(featureIndex + 1);
    preloadFeature(featureIndex - 1);
  }

  tabs.forEach(function (tab, index) {
    tab.addEventListener('click', function () { setFeature(index, true); });
  });

  if (featurePrev) featurePrev.addEventListener('click', function () { setFeature(featureIndex - 1, true); });
  if (featureNext) featureNext.addEventListener('click', function () { setFeature(featureIndex + 1, true); });

  if (featureViewport) {
    featureViewport.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowLeft') { setFeature(featureIndex - 1, true); event.preventDefault(); }
      else if (event.key === 'ArrowRight') { setFeature(featureIndex + 1, true); event.preventDefault(); }
    });
  }

  if (featureMedia) {
    var touchStartX = 0;
    var touchStartY = 0;
    featureMedia.addEventListener('touchstart', function (event) {
      if (event.touches.length !== 1) return;
      touchStartX = event.touches[0].clientX;
      touchStartY = event.touches[0].clientY;
    }, { passive: true });
    featureMedia.addEventListener('touchend', function (event) {
      var touch = event.changedTouches[0];
      if (!touch) return;
      var dx = touch.clientX - touchStartX;
      var dy = touch.clientY - touchStartY;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        setFeature(featureIndex + (dx < 0 ? 1 : -1), true);
      }
    }, { passive: true });
  }

  if (featureData.length) {
    setFeature(0, false);
    window.addEventListener('resize', function () {
      featureImage.src = featureImageSrc(featureData[featureIndex], 0);
      if (featureData[featureIndex].images.length > 1) {
        featureInsetImage.src = featureImageSrc(featureData[featureIndex], 1);
      }
    });
  }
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
