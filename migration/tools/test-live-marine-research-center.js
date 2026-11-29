#!/usr/bin/env node
'use strict';

/**
 * Live Marine Research Center page suite.
 *
 * Runs against the deployed Apps Script URL:
 *  - the new page route and the existing page/slide/tools routes;
 *  - the 9 copied page files on jsDelivr;
 *  - both Behance-like frames, 7 levels, 14 dossier pages, 14 renders and
 *    8 process sketches.
 */

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright-core');
const data = require('./marine-research-data');

const ROOT = path.resolve(__dirname, '..');
const RESULTS_DIR = path.join(ROOT, '01_AUDIT', 'evidence', 'marine-research-center');
const REPORT_FILE = path.join(RESULTS_DIR, 'marine-research-center-live-test-results.json');
const BEHANCE_WIDTH = 987;
const PHONE_WIDTH = 390;
const BEHANCE_HEIGHT = data.EMBED_HEIGHT;
const ASSET_NAMES = [
  'hero-1920.jpg', 'hero-768.jpg',
  'brief-1-1280.jpg', 'brief-1-768.jpg',
  'brief-2-1280.jpg', 'brief-2-768.jpg',
  'poster-2048.jpg', 'poster-1280.jpg', 'poster-768.jpg'
];

const url = process.argv[2];
if (!url || !/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(url)) {
  console.error('Usage: node test-live-marine-research-center.js <https://script.google.com/macros/s/.../exec>');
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

const SLIDE_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900"><rect width="1600" height="900" fill="#0b1a21"/><circle cx="800" cy="450" r="260" fill="#5ad0d8"/></svg>';
const LOGO_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="220" height="140"><rect width="220" height="140" fill="#1b8e96"/><text x="110" y="80" font-size="42" fill="#fff" text-anchor="middle">T</text></svg>';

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
              document.querySelector('.dossier-index-item') ||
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
              levels: document.querySelectorAll('.level-slab').length,
              dossier: document.querySelectorAll('.dossier-index-item').length,
              film: document.querySelectorAll('.film-thumb').length,
              sketches: document.querySelectorAll('.sketch-card').length,
              sheets: document.querySelectorAll('.sheet').length,
              parcels: document.querySelectorAll('.parcel').length,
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
    Boolean(page) && page.kind === 'page' && page.levels === 7, page && page.kind);
  check('route: page title is exact',
    Boolean(page) && page.title === data.PAGE_TITLE, page && page.title);
  check('route: page has 7 levels, 14 dossier pages, 14 renders and 8 sketches',
    Boolean(page) && page.levels === 7 && page.dossier === 14 &&
      page.film === 14 && page.sketches === 8,
    page ? page.levels + ' / ' + page.dossier + ' / ' + page.film + ' / ' + page.sketches : null);
  check('route: page has both viewers and two external links',
    Boolean(page) && page.html.includes('id="dossierViewer"') &&
      page.html.includes('id="renderViewer"') &&
      page.html.includes('href="' + data.LINKS.award + '"') &&
      page.html.includes('href="' + data.LINKS.project + '"'));
  check('route: page has the 9 copied page files',
    Boolean(page) && ASSET_NAMES.every(name =>
      page.html.includes(data.PRODUCTION_ASSET_BASE + name)));
  check('route: page has no Drive, Vimeo, or Google Sites chrome',
    Boolean(page) &&
      !/drive\.google\.com|player\.vimeo\.com|sitesv-images|googleusercontent|view\/hossam-alafandi/i
        .test(page.html.replace(data.LINKS.project, '')));

  for (const key of ['al-rashed', 'cellphone-store', 'dk-apartment', 'ab-apartment',
    'college-of-architecture-and-arts', 'african-cafeteria',
    'residentia-neighborhood-in-hama-1']) {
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
    const isBrochure = data.BROCHURE.some(page => requestUrl.startsWith(data.brochureUrl(page)));
    return route.fulfill({
      status: 200,
      contentType: 'image/svg+xml',
      body: isTool || isBrochure ? LOGO_SVG : SLIDE_SVG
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
    ' sandbox="allow-same-origin allow-scripts allow-pointer-lock allow-forms allow-popups"',
    ' allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen></iframe>',
    '</body></html>'
  ].join('');
}

async function findPageFrame(page) {
  for (let attempt = 0; attempt < 240; attempt++) {
    for (const frame of page.frames()) {
      try {
        const ready = await frame.evaluate(() =>
          document.querySelectorAll('.dossier-index-item').length === 14 &&
          document.querySelectorAll('.film-thumb').length === 14);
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
      document.querySelectorAll('.dossier-index-item').length === 14 &&
      document.querySelectorAll('.film-thumb').length === 14 &&
      document.querySelectorAll('.level-slab').length === 7 &&
      document.querySelectorAll('.sketch-card').length === 8, null,
      { timeout: 60000, polling: 100 });
    await frame.waitForFunction(() => {
      const selected = Array.from(document.querySelectorAll(
        '.hero img, .brief-figure img, .poster-frame img, #dossierImage, ' +
        '#renderStageImage, .film-thumb:nth-child(-n+3) img, .tools-row img'));
      return selected.length === 14 &&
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
        brief: Array.from(document.querySelectorAll('.brief-figure img')).map(sourceOf),
        poster: sourceOf(document.querySelector('.poster-frame img')),
        dossier: document.getElementById('dossierImage').getAttribute('src'),
        stage: document.getElementById('renderStageImage').getAttribute('src'),
        film: Array.from(document.querySelectorAll('.film-thumb img')).slice(0, 3).map(sourceOf),
        tools: Array.from(document.querySelectorAll('.tool img')).map(image => image.src),
        stats: Array.from(document.querySelectorAll('.stat b')).map(b => b.textContent),
        levels: document.querySelectorAll('.level-slab').length,
        sketches: document.querySelectorAll('.sketch-card').length,
        activeLevel: document.querySelector('.level-slab.is-active').getAttribute('data-level'),
        visiblePanel: document.querySelector('.level-panel-item:not([hidden])')
          .getAttribute('data-level'),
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
    check(label + ': brief images use the right sources',
      state.brief.length === 2 &&
        state.brief.every(src => src.includes(width <= 700 ? '-768.jpg' : '-1280.jpg')));
    check(label + ': poster uses the right source',
      state.poster.includes(width <= 700 ? 'poster-768.jpg'
        : (state.poster.includes('poster-2048.jpg') ? 'poster-2048.jpg' : 'poster-1280.jpg')));
    check(label + ': dossier starts on page one',
      state.dossier === data.brochureUrl(data.BROCHURE[0]));
    check(label + ': render stage starts with the first render',
      state.stage === (width <= 700
        ? data.renderThumbUrl(data.RENDERS[0].id)
        : data.renderUrl(data.RENDERS[0].id)));
    check(label + ': first three film thumbs use the right sources',
      state.film.every(src => /https:\/\/i\.imgur\.com\/[A-Za-z0-9]+h\.jpg$/.test(src)));
    check(label + ': five tool logos are exact',
      state.tools.length === 5 &&
        state.tools.every((src, index) => src === data.toolUrl(data.TOOLS[index].id)));
    check(label + ': four project stats are present',
      state.stats.length === 4 && state.stats[0].startsWith('03') &&
        state.stats[1] === '02' && state.stats[2] === '07' && state.stats[3] === '01');
    check(label + ': seven levels and eight sketches are present',
      state.levels === 7 && state.sketches === 8);
    check(label + ': level 01 is active by default',
      state.activeLevel === '01' && state.visiblePanel === '01');
    check(label + ': all reveals are visible without an inner scroll',
      state.reveals === state.revealTotal, state.reveals + '/' + state.revealTotal);

    await frame.hover('.level-slab[data-level="04"]');
    await wait(250);
    check(label + ': hovering a level changes the programme panel',
      await frame.evaluate(() =>
        document.querySelector('.level-slab.is-active').getAttribute('data-level') === '04' &&
        document.querySelector('.level-panel-item:not([hidden])').getAttribute('data-level') === '04' &&
        document.querySelector('.level-panel-item:not([hidden]) .level-number').textContent === '04'));

    await frame.click('.dossier-index-item[data-index="1"]');
    await wait(300);
    check(label + ': dossier page selection works',
      await frame.evaluate(expected =>
        document.getElementById('dossierPage').textContent === 'PAGE 02 / 14' &&
        document.getElementById('dossierTitle').textContent === 'CONCEPT' &&
        document.getElementById('dossierImage').getAttribute('src') === expected,
        data.brochureUrl(data.BROCHURE[1])));

    await frame.click('#dossierFull');
    await wait(600);
    const dv = await frame.evaluate(() => {
      const viewer = document.getElementById('dossierViewer');
      const image = document.getElementById('dvImage');
      const box = viewer.getBoundingClientRect();
      return {
        open: viewer.classList.contains('is-open') && !viewer.hidden,
        height: Math.round(box.height),
        top: Math.round(box.top),
        page: document.getElementById('dvPage').textContent,
        title: document.getElementById('dvTitle').textContent,
        src: image.getAttribute('src'),
        zoom: document.getElementById('dvZoomReset').textContent,
        body: document.body.classList.contains('dossier-open')
      };
    });
    check(label + ': live dossier full-screen opens at page two',
      dv.open && dv.height === 900 && dv.top >= 0 && dv.body &&
        dv.page === 'PAGE 02 / 14' && dv.title === 'CONCEPT' &&
        dv.src === data.brochureUrl(data.BROCHURE[1]) && dv.zoom === '100%',
      JSON.stringify(dv));
    await frame.click('#dvZoomIn');
    await wait(250);
    check(label + ': live dossier zoom works',
      await frame.evaluate(() => document.getElementById('dvZoomReset').textContent === '135%'));
    await frame.click('#dvNext');
    await wait(400);
    check(label + ': live dossier navigation works',
      await frame.evaluate(() =>
        document.getElementById('dvPage').textContent === 'PAGE 03 / 14' &&
        document.getElementById('dvTitle').textContent === 'SITE' &&
        document.getElementById('dvZoomReset').textContent === '100%'));
    await frame.click('#dvClose');
    await wait(300);
    check(label + ': live dossier full-screen closes',
      await frame.evaluate(() => document.getElementById('dossierViewer').hidden &&
        !document.body.classList.contains('dossier-open')));

    await frame.click('.film-thumb[data-index="4"]');
    await wait(400);
    check(label + ': live film selection works',
      await frame.evaluate(() =>
        document.getElementById('renderCode').textContent === 'MRC-05' &&
        document.getElementById('renderLabel').textContent === 'THE NEW MASS' &&
        document.getElementById('renderFrame').textContent === '05 / 14'));

    await frame.click('#renderFsButton');
    await wait(600);
    const rv = await frame.evaluate(() => {
      const viewer = document.getElementById('renderViewer');
      const image = document.getElementById('rvImage');
      const box = viewer.getBoundingClientRect();
      return {
        open: viewer.classList.contains('is-open') && !viewer.hidden,
        height: Math.round(box.height),
        top: Math.round(box.top),
        code: document.getElementById('rvCode').textContent,
        count: document.getElementById('rvCount').textContent,
        src: image.getAttribute('src'),
        body: document.body.classList.contains('render-viewer-open')
      };
    });
    check(label + ': live render full-screen opens on frame five',
      rv.open && rv.height === 900 && rv.top >= 0 && rv.body &&
        rv.code === 'MRC-05' && rv.count === '05 / 14' &&
        (width <= 700 ? /h\.jpg$/.test(rv.src) : /\.jpeg$/.test(rv.src)),
      JSON.stringify(rv));
    await frame.click('#rvNext');
    await wait(400);
    check(label + ': live render full-screen navigation works',
      await frame.evaluate(() =>
        document.getElementById('rvCode').textContent === 'MRC-06' &&
        document.getElementById('rvCount').textContent === '06 / 14'));
    await frame.click('#rvClose');
    await wait(300);
    check(label + ': live render full-screen closes',
      await frame.evaluate(() => document.getElementById('renderViewer').hidden &&
        !document.body.classList.contains('render-viewer-open')));

    const railBefore = await frame.evaluate(() => document.getElementById('processRail').scrollLeft);
    await frame.click('#processNext');
    await wait(500);
    const railAfter = await frame.evaluate(() => document.getElementById('processRail').scrollLeft);
    check(label + ': live process rail scrolls', railAfter > railBefore);

    check(label + ': external links are exact',
      await frame.evaluate((links) =>
        document.querySelectorAll('a[target="_blank"]').length === 2 &&
        Boolean(document.querySelector('a[href="' + links.award + '"]')) &&
        Boolean(document.querySelector('a[href="' + links.project + '"]')), data.LINKS));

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
      levels: data.LEVELS.length,
      dossierPages: data.BROCHURE.length,
      renders: data.RENDERS.length,
      sketches: data.SKETCHES.length,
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
