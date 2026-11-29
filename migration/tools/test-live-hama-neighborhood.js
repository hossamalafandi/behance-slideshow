#!/usr/bin/env node
'use strict';

/**
 * Live Residentia Neighborhood in Hama page suite.
 *
 * Runs against the deployed Apps Script URL:
 *  - the new page route and the existing page/slide/tools routes;
 *  - the 14 copied page files on jsDelivr;
 *  - both Behance-like frames, 4 sheets, 7 diagram blocks, 12 aerial renders.
 */

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright-core');
const data = require('./hama-neighborhood-data');

const ROOT = path.resolve(__dirname, '..');
const RESULTS_DIR = path.join(ROOT, '01_AUDIT', 'evidence', 'residentia-neighborhood');
const REPORT_FILE = path.join(RESULTS_DIR, 'residentia-neighborhood-live-test-results.json');
const BEHANCE_WIDTH = 987;
const PHONE_WIDTH = 390;
const BEHANCE_HEIGHT = data.EMBED_HEIGHT;
const ASSET_NAMES = [
  'hero-1920.jpg', 'hero-768.jpg',
  'board-1-2048.jpg', 'board-1-1280.jpg', 'board-1-768.jpg',
  'board-2-2048.jpg', 'board-2-1280.jpg', 'board-2-768.jpg',
  'board-3-2048.jpg', 'board-3-1280.jpg', 'board-3-768.jpg',
  'board-4-2048.jpg', 'board-4-1280.jpg', 'board-4-768.jpg'
];

const url = process.argv[2];
if (!url || !/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(url)) {
  console.error('Usage: node test-live-hama-neighborhood.js <https://script.google.com/macros/s/.../exec>');
  process.exit(2);
}

const checks = [];
const failures = [];
let blockedImgurRequests = 0;

function check(name, condition, detail) {
  const passed = Boolean(condition);
  checks.push({ name, passed, detail: detail === undefined ? null : String(detail) });
  if (!passed) failures.push(name + (detail === undefined ? '' : ': ' + detail));
  return passed;
}

function wait(milliseconds) {
  return new Promise(resolve => setTimeout(resolve, milliseconds));
}

const SLIDE_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900"><rect width="1600" height="900" fill="#2c1e14"/><circle cx="800" cy="450" r="260" fill="#f3d34a"/></svg>';
const LOGO_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="220" height="140"><rect width="220" height="140" fill="#f0528f"/><text x="110" y="80" font-size="42" fill="#fff" text-anchor="middle">T</text></svg>';

async function assetChecks() {
  for (const name of ASSET_NAMES) {
    const assetUrl = data.PRODUCTION_ASSET_BASE + name;
    let last = { name, error: 'not attempted' };
    for (let attempt = 1; attempt <= 4; attempt++) {
      try {
        const response = await fetch(assetUrl, { redirect: 'follow' });
        const bytes = await response.arrayBuffer();
        last = {
          name,
          status: response.status,
          type: response.headers.get('content-type') || '',
          length: bytes.byteLength
        };
        if (response.status === 200 && bytes.byteLength > 0) break;
      } catch (error) {
        last = { name, error: error.message };
      }
      await wait(700 * attempt);
    }
    check('jsDelivr: ' + name + ' resolves',
      last.status === 200 && /^image\/jpeg\b/.test(last.type) && last.length > 0,
      JSON.stringify(last));
  }
}

async function loadRoute(context, query) {
  const page = await context.newPage();
  try {
    await page.goto(url + query, { waitUntil: 'domcontentloaded', timeout: 60000 });
    for (let attempt = 0; attempt < 240; attempt++) {
      for (const frame of page.frames()) {
        if (!/googleusercontent\.com/.test(frame.url())) continue;
        try {
          const state = await frame.evaluate(() => {
            const body = document.body ? document.body.textContent.trim() : '';
            const pageRoot = Boolean(
              document.querySelector('.sheet') ||
              document.querySelector('.slideshow') ||
              document.getElementById('rendersViewer') ||
              document.getElementById('renderSlideshow') ||
              document.getElementById('renderViewer'));
            const slides = document.querySelectorAll('.slide').length;
            const logos = document.querySelectorAll('.logo-row').length;
            let kind = null;
            if (pageRoot) kind = 'page';
            else if (slides > 0) kind = 'slides';
            else if (logos > 0) kind = 'tools';
            else if (/Slideshow unavailable/.test(body)) kind = 'neutral';
            return {
              kind,
              title: document.title,
              sheets: document.querySelectorAll('.sheet').length,
              tiles: document.querySelectorAll('.render-tile').length,
              parcels: document.querySelectorAll('.parcel').length,
              materials: document.querySelectorAll('.material').length,
              slides,
              logos,
              page: pageRoot,
              html: kind ? document.documentElement.outerHTML : ''
            };
          });
          if (state.kind) return state;
        } catch (error) {
          // The user-code frame is still navigating.
        }
      }
      await wait(250);
    }
    return null;
  } finally {
    await page.close();
  }
}

async function routeChecks(context) {
  const page = await loadRoute(context, '?page=' + data.PAGE_CODE);
  check('route: ?page=' + data.PAGE_CODE + ' returns the standalone page',
    Boolean(page) && page.kind === 'page' && page.sheets === 4, page && page.kind);
  check('route: page title is exact',
    Boolean(page) && page.title === data.PAGE_TITLE, page && page.title);
  check('route: page has 4 sheets, 7 blocks and 12 renders',
    Boolean(page) && page.sheets === 4 && page.parcels === 7 && page.tiles === 12,
    page ? page.sheets + ' / ' + page.parcels + ' / ' + page.tiles : null);
  check('route: page has both viewers',
    Boolean(page) && page.html.includes('id="boardViewer"') &&
      page.html.includes('id="renderViewer"'));
  check('route: page has the 14 copied page files',
    Boolean(page) && ASSET_NAMES.every(name =>
      page.html.includes(data.PRODUCTION_ASSET_BASE + name)));
  check('route: page has no Drive, Google Sites, or video chrome',
    Boolean(page) &&
      !/drive\.google\.com|sites\.google\.com|sitesv-images|googleusercontent|player\.vimeo\.com/i
        .test(page.html));
  check('route: page has no anchors or top navigation',
    Boolean(page) && !/<a\b|target="_blank"/i.test(page.html));

  for (const key of ['al-rashed', 'cellphone-store', 'dk-apartment', 'ab-apartment',
    'college-of-architecture-and-arts', 'african-cafeteria']) {
    const result = await loadRoute(context, '?page=' + key);
    check('route: ?page=' + key + ' still returns its page',
      Boolean(result) && result.kind === 'page');
  }

  const slide = await loadRoute(context, '?slide=P004-S01');
  check('route: ?slide=P004-S01 still returns its 7-slide page',
    Boolean(slide) && slide.kind === 'slides' && slide.slides === 7,
    slide ? slide.kind + ' / ' + slide.slides : null);
  const tools = await loadRoute(context, '?tools=P004');
  check('route: ?tools=P004 still returns a logo strip',
    Boolean(tools) && tools.kind === 'tools' && tools.logos === 1);

  const rejected = ['', '?page=', '?page=nope', '?page=' + data.PAGE_CODE + '/',
    '?page=' + data.PAGE_CODE + '&page=' + data.PAGE_CODE,
    '?page=' + data.PAGE_CODE + '&slide=P004-S01',
    '?slide=P004-S01&page=' + data.PAGE_CODE,
    '?page=' + data.PAGE_CODE + '&tools=P004'];
  for (const query of rejected) {
    const result = await loadRoute(context, query);
    check('route: rejects ' + (query || '(no query)'),
      Boolean(result) && result.kind === 'neutral' && !result.page &&
        result.slides === 0 && result.logos === 0,
      result ? result.kind : 'no user-code frame');
  }
}

async function blockThirdParty(context) {
  await context.route('https://i.imgur.com/**', route => {
    blockedImgurRequests += 1;
    const requestUrl = route.request().url();
    const isTool = data.TOOLS.some(tool => requestUrl === data.toolUrl(tool.id));
    return route.fulfill({
      status: 200,
      contentType: 'image/svg+xml',
      body: isTool ? LOGO_SVG : SLIDE_SVG
    });
  });
  await context.route('https://fonts.googleapis.com/**', route => route.fulfill({
    status: 200, contentType: 'text/css; charset=utf-8', body: ''
  }));
  await context.route('https://fonts.gstatic.com/**', route => route.abort());
}

function wrapperHtml(width) {
  return [
    '<!DOCTYPE html><html><head><meta charset="UTF-8"><style>',
    'html,body{margin:0;padding:0;background:#fff}',
    'iframe{display:block;border:0}',
    '</style></head><body>',
    '<iframe id="embed" src="' + url + '?page=' + data.PAGE_CODE + '" width="' + width +
      '" height="' + BEHANCE_HEIGHT + '"',
    ' sandbox="allow-same-origin allow-scripts allow-pointer-lock allow-forms"',
    ' allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen></iframe>',
    '</body></html>'
  ].join('');
}

async function findPageFrame(page) {
  for (let attempt = 0; attempt < 240; attempt++) {
    for (const frame of page.frames()) {
      try {
        const ready = await frame.evaluate(() =>
          document.querySelectorAll('.sheet').length === 4);
        if (ready) return frame;
      } catch (error) {
        // Frame is still navigating.
      }
    }
    await wait(250);
  }
  return null;
}

async function runViewport(browser, label, width) {
  const context = await browser.newContext({
    viewport: { width, height: BEHANCE_HEIGHT },
    deviceScaleFactor: 1,
    locale: 'en-US'
  });
  await blockThirdParty(context);
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  try {
    await page.setContent(wrapperHtml(width), { waitUntil: 'domcontentloaded' });
    const frame = await findPageFrame(page);
    check(label + ': the live sandboxed page frame loads', Boolean(frame));
    if (!frame) throw new Error('live page frame did not load');

    await frame.waitForFunction(() =>
      document.querySelectorAll('.sheet').length === 4 &&
      document.querySelectorAll('.render-tile').length === 12 &&
      document.querySelectorAll('.parcel').length === 7 &&
      document.querySelectorAll('.program-card').length === 4, null,
      { timeout: 60000, polling: 100 });
    await frame.waitForFunction(() => {
      const selected = Array.from(document.querySelectorAll(
        '.hero img, .sheet:first-child img, .render-tile:nth-child(-n+3) img, .tools-row img'));
      return selected.length === 9 &&
        selected.every(image => image.complete && image.naturalWidth > 0);
    }, null, { timeout: 60000, polling: 100 });
    await wait(1800);

    await frame.evaluate(() => {
      Object.defineProperty(screen, 'width', { configurable: true, get: () => window.innerWidth });
      Object.defineProperty(screen, 'height', { configurable: true, get: () => 900 });
      Object.defineProperty(screen, 'availWidth', { configurable: true, get: () => window.innerWidth });
      Object.defineProperty(screen, 'availHeight', { configurable: true, get: () => 900 });
    });

    const state = await frame.evaluate(() => {
      const rect = element => {
        const box = element.getBoundingClientRect();
        return { x: Math.round(box.x), y: Math.round(box.y + scrollY),
          width: Math.round(box.width), height: Math.round(box.height) };
      };
      const sourceOf = image => {
        const picture = image.parentElement;
        const source = picture && picture.tagName === 'PICTURE'
          ? picture.querySelector('source[media]') : null;
        if (source && window.matchMedia &&
            window.matchMedia(source.getAttribute('media')).matches) {
          return source.getAttribute('srcset');
        }
        return image.currentSrc || image.getAttribute('src');
      };
      return {
        title: document.title,
        inner: [innerWidth, innerHeight],
        scroll: [document.documentElement.scrollWidth, document.documentElement.scrollHeight],
        body: [document.body.scrollWidth, document.body.scrollHeight],
        main: rect(document.getElementById('page')),
        hero: sourceOf(document.querySelector('.hero img')),
        sheets: Array.from(document.querySelectorAll('.sheet img')).map(sourceOf),
        boardsDisplay: getComputedStyle(document.querySelector('.boards-grid')).display,
        renders: Array.from(document.querySelectorAll('.render-tile img')).slice(0, 3).map(sourceOf),
        tools: Array.from(document.querySelectorAll('.tool img')).map(image => image.src),
        programNames: Array.from(document.querySelectorAll('.program-card h3')).map(h => h.textContent),
        parcels: document.querySelectorAll('.parcel').length,
        reveals: Array.from(document.querySelectorAll('.reveal'))
          .filter(node => node.classList.contains('is-visible')).length,
        revealTotal: document.querySelectorAll('.reveal').length
      };
    });

    check(label + ': title is exact', state.title === data.PAGE_TITLE);
    check(label + ': frame viewport is ' + width + 'x' + BEHANCE_HEIGHT,
      state.inner[0] === width && state.inner[1] === BEHANCE_HEIGHT);
    check(label + ': page fills exactly ' + BEHANCE_HEIGHT + ' px',
      state.scroll[1] === BEHANCE_HEIGHT && state.body[1] === BEHANCE_HEIGHT &&
        Math.abs(state.main.height - BEHANCE_HEIGHT) <= 1,
      JSON.stringify({ scroll: state.scroll, body: state.body, main: state.main.height }));
    check(label + ': no horizontal overflow',
      state.scroll[0] === width && state.body[0] === width);
    check(label + ': hero uses the right source',
      state.hero.includes(width <= 700 ? 'hero-768.jpg' : 'hero-1920.jpg'));
    check(label + ': all four sheets use the right source',
      state.sheets.length === 4 &&
        state.sheets.every(src => src.includes(width <= 700 ? '-768.jpg' : '-1280.jpg')));
    check(label + ': desktop shows a sheet grid and phone uses a rail',
      width <= 700 ? state.boardsDisplay === 'flex' : state.boardsDisplay === 'grid',
      state.boardsDisplay);
    check(label + ': the first three renders use the right Imgur source',
      state.renders.length === 3 &&
        state.renders.every(src => width <= 700
          ? /https:\/\/i\.imgur\.com\/[A-Za-z0-9]+h\.jpg$/.test(src)
          : /https:\/\/i\.imgur\.com\/[A-Za-z0-9]+\.jpeg$/.test(src)));
    check(label + ': four tools use the exact Imgur logos',
      state.tools.length === 4 &&
        state.tools.every((src, index) => src === data.toolUrl(data.TOOLS[index].id)));
    check(label + ': the four programme cards are exact',
      JSON.stringify(state.programNames) ===
        JSON.stringify(data.PROGRAM.map(item => item.name)));
    check(label + ': seven diagram blocks are present', state.parcels === 7);
    check(label + ': all reveals are visible without an inner scroll',
      state.reveals === state.revealTotal, state.reveals + '/' + state.revealTotal);

    await frame.hover('.parcel[data-block="03"]');
    await wait(200);
    check(label + ': diagram hover updates the readout',
      await frame.evaluate(() =>
        document.getElementById('planBlock').textContent === 'BLOCK 03' &&
        document.getElementById('planNote').textContent === 'RESIDENTIAL BLOCK'));

    await frame.click('.sheet[data-index="0"]');
    await wait(600);
    const sheet = await frame.evaluate(() => {
      const viewer = document.getElementById('boardViewer');
      const image = document.getElementById('bvImage');
      const box = viewer.getBoundingClientRect();
      return {
        open: viewer.classList.contains('is-open') && !viewer.hidden,
        height: Math.round(box.height),
        top: Math.round(box.top),
        src: image.getAttribute('src'),
        plate: document.getElementById('bvPlate').textContent,
        title: document.getElementById('bvTitle').textContent,
        count: document.getElementById('bvCount').textContent,
        zoom: document.getElementById('bvZoomReset').textContent,
        body: document.body.classList.contains('board-open')
      };
    });
    check(label + ': live sheet viewer opens as a 900 px panel',
      sheet.open && sheet.height === 900 && sheet.top >= 0 && sheet.body &&
        sheet.plate === 'SHEET 01' && sheet.title === 'LAND USE & DATA' &&
        sheet.count === '01 / 04' && sheet.zoom === '100%',
      JSON.stringify(sheet));
    check(label + ': live sheet viewer uses the right inspection file',
      sheet.src.includes(width <= 700 ? 'board-1-1280.jpg' : 'board-1-2048.jpg'),
      sheet.src);

    await frame.click('#bvZoomIn');
    await wait(250);
    check(label + ': live sheet zoom works',
      await frame.evaluate(() =>
        document.getElementById('bvZoomReset').textContent === '135%'));
    await frame.click('#bvNext');
    await wait(500);
    check(label + ': live sheet viewer steps to sheet two and resets zoom',
      await frame.evaluate(() =>
        document.getElementById('bvPlate').textContent === 'SHEET 02' &&
        document.getElementById('bvTitle').textContent === 'BLOCKS & MODELS' &&
        document.getElementById('bvCount').textContent === '02 / 04' &&
        document.getElementById('bvZoomReset').textContent === '100%'));
    await frame.press('#boardViewer', 'Escape');
    await wait(300);
    check(label + ': live Escape closes the sheet viewer',
      await frame.evaluate(() =>
        document.getElementById('boardViewer').hidden &&
        !document.body.classList.contains('board-open')));

    await frame.click('.render-tile[data-index="0"]');
    await wait(600);
    const render = await frame.evaluate(() => {
      const viewer = document.getElementById('renderViewer');
      const image = document.getElementById('rvImage');
      const box = viewer.getBoundingClientRect();
      return {
        open: viewer.classList.contains('is-open') && !viewer.hidden,
        height: Math.round(box.height),
        top: Math.round(box.top),
        src: image.getAttribute('src'),
        code: document.getElementById('rvCode').textContent,
        count: document.getElementById('rvCount').textContent,
        body: document.body.classList.contains('render-viewer-open')
      };
    });
    check(label + ': live aerial viewer opens as a 900 px panel',
      render.open && render.height === 900 && render.top >= 0 && render.body &&
        render.code === 'AER-01' && render.count === '01 / 12',
      JSON.stringify(render));
    check(label + ': live aerial viewer uses the right render source',
      width <= 700
        ? /https:\/\/i\.imgur\.com\/[A-Za-z0-9]+h\.jpg$/.test(render.src)
        : /https:\/\/i\.imgur\.com\/[A-Za-z0-9]+\.jpeg$/.test(render.src));
    await frame.click('#rvNext');
    await wait(500);
    check(label + ': live aerial viewer steps to the next render',
      await frame.evaluate(() =>
        document.getElementById('rvCode').textContent === 'AER-02' &&
        document.getElementById('rvCount').textContent === '02 / 12'));
    await frame.press('#renderViewer', 'Escape');
    await wait(300);
    check(label + ': live Escape closes the aerial viewer',
      await frame.evaluate(() =>
        document.getElementById('renderViewer').hidden &&
        !document.body.classList.contains('render-viewer-open')));

    check(label + ': no page errors', pageErrors.length === 0,
      pageErrors.join(' | '));
  } finally {
    await context.close();
  }
}

async function main() {
  fs.mkdirSync(RESULTS_DIR, { recursive: true });
  check('deployment URL matches the shared deployment ID',
    url === data.embedUrl().replace('?page=' + data.PAGE_CODE, ''), url);

  await assetChecks();

  let browser;
  try {
    browser = await chromium.launch({ channel: 'chrome', headless: true });
    const routeContext = await browser.newContext({ locale: 'en-US' });
    await blockThirdParty(routeContext);
    try {
      await routeChecks(routeContext);
    } finally {
      await routeContext.close();
    }
    await runViewport(browser, 'desktop 987x' + BEHANCE_HEIGHT, BEHANCE_WIDTH);
    await runViewport(browser, 'phone 390x' + BEHANCE_HEIGHT, PHONE_WIDTH);
  } finally {
    if (browser) await browser.close();
  }

  const failed = checks.filter(item => !item.passed);
  const report = {
    url,
    scope: {
      page: '?page=' + data.PAGE_CODE,
      behanceFrames: [BEHANCE_WIDTH + 'x' + BEHANCE_HEIGHT,
        PHONE_WIDTH + 'x' + BEHANCE_HEIGHT],
      sheets: data.BOARDS.length,
      renders: data.RENDERS.length,
      blocks: 7,
      tools: data.TOOLS.length,
      assets: ASSET_NAMES.length
    },
    browser: browser ? 'Chrome ' + browser.version() : null,
    checks: checks.length,
    passed: checks.length - failed.length,
    failed: failed.length,
    blockedImgurRequests,
    failures,
    results: checks
  };
  fs.writeFileSync(REPORT_FILE, JSON.stringify(report, null, 2) + '\n', 'utf8');

  console.log(JSON.stringify({
    scope: report.scope,
    browser: report.browser,
    checks: report.checks,
    passed: report.passed,
    failed: report.failed,
    blockedImgurRequests,
    report: path.relative(ROOT, REPORT_FILE)
  }, null, 2));

  if (failures.length) process.exit(1);
}

main().catch(error => {
  console.error('ERROR: ' + error.stack);
  process.exit(1);
});
