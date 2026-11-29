#!/usr/bin/env node
'use strict';

/**
 * Local Residentia Neighborhood in Hama page suite.
 *
 * Loads the page in Behance-like frames at 987x4100 and 390x4100 and exercises
 * the four master-plan sheets, the seven-block diagram and the twelve aerial
 * renders. Imgur and the fonts are stubbed.
 */

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright-core');
const data = require('./hama-neighborhood-data');
const { createPilotServer } = require('./serve');

const ROOT = path.resolve(__dirname, '..');
const PREVIEW_FILE = path.join(ROOT, '03_REBUILT_SLIDESHOWS', 'preview',
  'residentia-neighborhood-in-hama-1.html');
const PRODUCTION_FILE = path.join(ROOT, '04_APPS_SCRIPT', 'ResidentiaNeighborhood.html');
const ASSET_DIR = path.resolve(ROOT, '..', 'assets', 'residentia-neighborhood');
const RESULTS_DIR = path.join(ROOT, '01_AUDIT', 'evidence', 'residentia-neighborhood');
const REPORT_FILE = path.join(RESULTS_DIR, 'residentia-neighborhood-test-results.json');
const BEHANCE_WIDTH = 987;
const PHONE_WIDTH = 390;
const BEHANCE_HEIGHT = data.EMBED_HEIGHT;

const checks = [];
const failures = [];
let blockedImgurRequests = 0;

function check(name, condition, detail) {
  const passed = Boolean(condition);
  checks.push({ name, passed, detail: detail === undefined ? null : String(detail) });
  if (!passed) failures.push(name + (detail === undefined ? '' : ': ' + detail));
  return passed;
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function wait(milliseconds) {
  return new Promise(resolve => setTimeout(resolve, milliseconds));
}

function imageTags(html) {
  return Array.from(html.matchAll(/<img\b[^>]*>/g)).map(match => match[0]);
}

function attr(tag, name) {
  const match = new RegExp('\\b' + name + '="([^"]*)"').exec(tag);
  return match ? match[1] : '';
}

const SLIDE_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900"><rect width="1600" height="900" fill="#2c1e14"/><circle cx="800" cy="450" r="260" fill="#f3d34a"/></svg>';
const LOGO_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="220" height="140"><rect width="220" height="140" fill="#f0528f"/><text x="110" y="80" font-size="42" fill="#fff" text-anchor="middle">T</text></svg>';

function staticChecks() {
  const production = fs.readFileSync(PRODUCTION_FILE, 'utf8');
  const preview = fs.readFileSync(PREVIEW_FILE, 'utf8');
  const images = imageTags(production);
  const hero = images.filter(tag => attr(tag, 'alt') === data.HERO.alt);
  const boards = images.filter(tag => /^Master-plan sheet/.test(attr(tag, 'alt')));
  const renders = images.filter(tag => data.RENDERS.some(render => attr(tag, 'alt') === render.alt));
  const tools = images.filter(tag => / Logo$/.test(attr(tag, 'alt')));

  check('page title is exact',
    production.includes('<title>' + data.PAGE_TITLE + '</title>'));
  check('page has no Google Sites chrome',
    !/sites\.google\.com|sitesv-images|googleusercontent|view\/hossam-alafandi|Report abuse/i
      .test(production));
  check('page has no Vimeo, Drive or YouTube embeds',
    !/player\.vimeo\.com|drive\.google\.com|youtube\.com/i.test(production));
  check('both original overview paragraphs are exact',
    data.OVERVIEW_TEXT.every(text => production.includes(text)));
  check('original semester and year are exact',
    production.includes(data.HERO.semester) && production.includes(data.HERO.year));
  check('page has 1 hero, 4 sheets, 12 renders and 4 tools',
    hero.length === 1 && boards.length === 4 && renders.length === 12 &&
      tools.length === 4,
    [hero.length, boards.length, renders.length, tools.length].join('/'));
  check('page has 23 images', images.length === 23, images.length);
  check('hero uses the 1920 desktop file and 768 phone source',
    attr(hero[0] || '', 'src') ===
      data.assetUrl(data.PRODUCTION_ASSET_BASE, 'hero', 1920) &&
      production.includes('<source media="(max-width: 700px)" srcset="' +
        data.assetUrl(data.PRODUCTION_ASSET_BASE, 'hero', 768) + '">'));
  check('all four sheets use 1280 files with 768 phone sources',
    boards.every((tag, index) =>
      attr(tag, 'src') ===
        data.assetUrl(data.PRODUCTION_ASSET_BASE, data.BOARDS[index].file, 1280)) &&
      data.BOARDS.every(board => production.includes(
        '<source media="(max-width: 700px)" srcset="' +
        data.assetUrl(data.PRODUCTION_ASSET_BASE, board.file, 768) + '">')));
  check('sheet viewer keeps 2048 files for inspection',
    data.BOARDS.every(board => production.includes(
      'data-src-2048="' +
      data.assetUrl(data.PRODUCTION_ASSET_BASE, board.file, 2048) + '"')));
  check('all 12 renders use the exact Imgur originals',
    renders.every((tag, index) => attr(tag, 'src') === data.renderUrl(data.RENDERS[index].id)));
  check('all 12 renders provide exact phone h JPG sources',
    data.RENDERS.every(render => production.includes(
      '<source media="(max-width: 700px)" srcset="' +
      data.renderThumbUrl(render.id) + '">')));
  check('only the hero and first three renders are eager',
    (production.match(/loading="eager"/g) || []).length === 4 &&
      (production.match(/loading="lazy"/g) || []).length === 17);
  check('all 4 tool logos use the exact Imgur PNGs',
    tools.length === 4 &&
      tools.every((tag, index) => attr(tag, 'src') === data.toolUrl(data.TOOLS[index].id)));
  check('page has 7 diagram parcels',
    (production.match(/class="parcel /g) || []).length === 7);
  check('page has 4 program cards',
    (production.match(/class="program-card program-card--/g) || []).length === 4);
  check('page has 4 project stats',
    (production.match(/class="stat"/g) || []).length === 4);
  check('page has no anchors or popup navigation',
    !/<a\b|window\.open|target="_blank"/i.test(production));
  check('page uses no storage, cookies, or messaging',
    !/localStorage|sessionStorage|indexedDB|document\.cookie|postMessage|BroadcastChannel/i
      .test(production));
  check('page has no external scripts', !/<script\b[^>]*\bsrc=/i.test(production));
  check('page keeps the fixed 4100 px embed height',
    data.EMBED_HEIGHT === 4100 && data.EMBED_WIDTH === '100%');
  check('page has the phone breakpoint', /@media \(max-width: 700px\)/.test(production));
  check('page has one sheet viewer and one render viewer',
    production.includes('id="boardViewer"') && production.includes('id="renderViewer"'));
  check('page keeps the exact copyright',
    production.includes(data.COPYRIGHT_TEXT));
  check('all 14 page assets exist on disk',
    ['hero-1920.jpg', 'hero-768.jpg',
      'board-1-2048.jpg', 'board-1-1280.jpg', 'board-1-768.jpg',
      'board-2-2048.jpg', 'board-2-1280.jpg', 'board-2-768.jpg',
      'board-3-2048.jpg', 'board-3-1280.jpg', 'board-3-768.jpg',
      'board-4-2048.jpg', 'board-4-1280.jpg', 'board-4-768.jpg']
      .every(name => fs.existsSync(path.join(ASSET_DIR, name))));
  check('preview uses local page assets',
    preview.includes(data.PREVIEW_ASSET_BASE + 'hero-1920.jpg') &&
      preview.includes(data.PREVIEW_ASSET_BASE + 'board-1-1280.jpg') &&
      preview.includes(data.PREVIEW_ASSET_BASE + 'board-4-1280.jpg'));
}

async function blockThirdParty(context) {
  await context.route('https://i.imgur.com/**', route => {
    blockedImgurRequests += 1;
    const url = route.request().url();
    const isTool = data.TOOLS.some(tool => url === data.toolUrl(tool.id));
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

function wrapperHtml(base, width) {
  return [
    '<!DOCTYPE html><html><head><meta charset="UTF-8"><style>',
    'html,body{margin:0;padding:0;background:#fff}',
    'iframe{display:block;border:0}',
    '</style></head><body>',
    '<iframe id="embed" src="' + base + '/exec?page=' + data.PAGE_CODE + '" width="' + width +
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
          document.querySelectorAll('.sheet').length === 4 &&
          document.querySelectorAll('.render-tile').length === 12);
        if (ready) return frame;
      } catch (error) {
        // Frame is still navigating.
      }
    }
    await wait(250);
  }
  return null;
}

async function runViewport(browser, base, label, width) {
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
    await page.setContent(wrapperHtml(base, width), { waitUntil: 'domcontentloaded' });
    const frame = await findPageFrame(page);
    check(label + ': the sandboxed page frame loads', Boolean(frame));
    assert(frame, 'page frame did not load');

    await frame.waitForFunction(() =>
      document.querySelectorAll('.sheet').length === 4 &&
      document.querySelectorAll('.render-tile').length === 12 &&
      document.querySelectorAll('.parcel').length === 7 &&
      document.querySelectorAll('.program-card').length === 4, null,
      { timeout: 30000, polling: 100 });

    const visibleSelector = width <= 700
      ? '.hero img, .sheet:first-child img, .render-tile:nth-child(-n+3) img, .tools-row img'
      : '.hero img, .sheet img, .render-tile:nth-child(-n+3) img, .tools-row img';
    await frame.waitForFunction(selector => {
      const selected = Array.from(document.querySelectorAll(selector));
      return selected.length === (selector.includes('.sheet img') ? 12 : 9) &&
        selected.every(image => image.complete && image.naturalWidth > 0);
    }, visibleSelector, { timeout: 30000, polling: 100 });
    await wait(1600);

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
        statValues: Array.from(document.querySelectorAll('.stat b')).map(b => b.textContent),
        parcels: document.querySelectorAll('.parcel').length,
        reveals: Array.from(document.querySelectorAll('.reveal'))
          .filter(node => node.classList.contains('is-visible')).length,
        revealTotal: document.querySelectorAll('.reveal').length
      };
    });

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
    check(label + ': the four project stats are present',
      state.statValues.length === 4 && state.statValues[0].startsWith('87') &&
        state.statValues[1] === '2,400' && state.statValues[2] === '07' &&
        state.statValues[3] === '04');
    check(label + ': seven diagram blocks are present', state.parcels === 7);
    check(label + ': all reveals are visible without an inner scroll',
      state.reveals === state.revealTotal, state.reveals + '/' + state.revealTotal);

    await frame.hover('.parcel[data-block="03"]');
    await wait(200);
    const readout = await frame.evaluate(() => ({
      block: document.getElementById('planBlock').textContent,
      note: document.getElementById('planNote').textContent
    }));
    check(label + ': diagram hover updates the readout',
      readout.block === 'BLOCK 03' && readout.note === 'RESIDENTIAL BLOCK',
      JSON.stringify(readout));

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
    check(label + ': sheet viewer opens as a 900 px panel',
      sheet.open && sheet.height === 900 && sheet.top >= 0 && sheet.body &&
        sheet.plate === 'SHEET 01' && sheet.title === 'LAND USE & DATA' &&
        sheet.count === '01 / 04' && sheet.zoom === '100%',
      JSON.stringify(sheet));
    check(label + ': sheet viewer uses the right inspection file',
      sheet.src.includes(width <= 700 ? 'board-1-1280.jpg' : 'board-1-2048.jpg'),
      sheet.src);

    await frame.click('#bvZoomIn');
    await wait(250);
    check(label + ': sheet zoom works',
      await frame.evaluate(() =>
        document.getElementById('bvZoomReset').textContent === '135%'));

    await frame.click('#bvNext');
    await wait(500);
    const nextSheet = await frame.evaluate(() => ({
      plate: document.getElementById('bvPlate').textContent,
      title: document.getElementById('bvTitle').textContent,
      count: document.getElementById('bvCount').textContent,
      zoom: document.getElementById('bvZoomReset').textContent,
      src: document.getElementById('bvImage').getAttribute('src')
    }));
    check(label + ': sheet viewer steps to sheet two and resets zoom',
      nextSheet.plate === 'SHEET 02' &&
        nextSheet.title === 'BLOCKS & MODELS' &&
        nextSheet.count === '02 / 04' &&
        nextSheet.zoom === '100%' &&
        nextSheet.src.includes(width <= 700 ? 'board-2-1280.jpg' : 'board-2-2048.jpg'),
      JSON.stringify(nextSheet));

    await frame.press('#boardViewer', 'Escape');
    await wait(300);
    check(label + ': Escape closes the sheet viewer',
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
    check(label + ': aerial viewer opens as a 900 px panel',
      render.open && render.height === 900 && render.top >= 0 && render.body &&
        render.code === 'AER-01' && render.count === '01 / 12',
      JSON.stringify(render));
    check(label + ': aerial viewer uses the right render source',
      width <= 700
        ? /https:\/\/i\.imgur\.com\/[A-Za-z0-9]+h\.jpg$/.test(render.src)
        : /https:\/\/i\.imgur\.com\/[A-Za-z0-9]+\.jpeg$/.test(render.src),
      render.src);

    await frame.click('#rvNext');
    await wait(500);
    check(label + ': aerial viewer steps to the next render',
      await frame.evaluate(() => ({
        code: document.getElementById('rvCode').textContent === 'AER-02',
        count: document.getElementById('rvCount').textContent === '02 / 12'
      })).then(value => value.code && value.count));
    await frame.press('#renderViewer', 'Escape');
    await wait(300);
    check(label + ': Escape closes the aerial viewer',
      await frame.evaluate(() =>
        document.getElementById('renderViewer').hidden &&
        !document.body.classList.contains('render-viewer-open')));

    check(label + ': no page errors', pageErrors.length === 0, pageErrors.join(' | '));
  } finally {
    await context.close();
  }
}

async function main() {
  fs.mkdirSync(RESULTS_DIR, { recursive: true });
  staticChecks();

  const server = createPilotServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = 'http://127.0.0.1:' + server.address().port;

  let browser;
  try {
    browser = await chromium.launch({ channel: 'chrome', headless: true });
    await runViewport(browser, base, 'desktop 987x' + BEHANCE_HEIGHT, BEHANCE_WIDTH);
    await runViewport(browser, base, 'phone 390x' + BEHANCE_HEIGHT, PHONE_WIDTH);
  } finally {
    if (browser) await browser.close();
    await new Promise(resolve => server.close(resolve));
  }

  const failed = checks.filter(item => !item.passed);
  const report = {
    scope: {
      page: '?page=' + data.PAGE_CODE,
      behanceFrames: [BEHANCE_WIDTH + 'x' + BEHANCE_HEIGHT,
        PHONE_WIDTH + 'x' + BEHANCE_HEIGHT],
      sheets: data.BOARDS.length,
      renders: data.RENDERS.length,
      blocks: 7,
      tools: data.TOOLS.length,
      assets: 14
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
