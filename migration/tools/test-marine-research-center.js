#!/usr/bin/env node
'use strict';

/**
 * Local Marine Research Center page suite.
 *
 * Loads the page in Behance-like frames at 987x6750 and 390x6750 and exercises
 * the seven-level section, the 14-page dossier, the 14-render viewer and the
 * eight-sketch process rail. Remote images and fonts are stubbed.
 */

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright-core');
const data = require('./marine-research-data');
const { createPilotServer } = require('./serve');

const ROOT = path.resolve(__dirname, '..');
const PREVIEW_FILE = path.join(ROOT, '03_REBUILT_SLIDESHOWS', 'preview',
  'marine-research-center.html');
const PRODUCTION_FILE = path.join(ROOT, '04_APPS_SCRIPT', 'MarineResearchCenter.html');
const ASSET_DIR = path.resolve(ROOT, '..', 'assets', 'marine-research-center');
const RESULTS_DIR = path.join(ROOT, '01_AUDIT', 'evidence', 'marine-research-center');
const REPORT_FILE = path.join(RESULTS_DIR, 'marine-research-center-test-results.json');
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

const SLIDE_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900"><rect width="1600" height="900" fill="#0b1a21"/><circle cx="800" cy="450" r="260" fill="#5ad0d8"/></svg>';
const LOGO_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="220" height="140"><rect width="220" height="140" fill="#1b8e96"/><text x="110" y="80" font-size="42" fill="#fff" text-anchor="middle">T</text></svg>';

function staticChecks() {
  const production = fs.readFileSync(PRODUCTION_FILE, 'utf8');
  const preview = fs.readFileSync(PREVIEW_FILE, 'utf8');
  const images = imageTags(production);
  const hero = images.filter(tag => attr(tag, 'alt') === data.HERO.alt);
  const brief = images.filter(tag => /^The new angular research building|^Aerial view of the coastal site/.test(attr(tag, 'alt')));
  const poster = images.filter(tag => attr(tag, 'alt') === data.POSTER.alt);
  const tools = images.filter(tag => / Logo$/.test(attr(tag, 'alt')));

  check('page title is exact',
    production.includes('<title>' + data.PAGE_TITLE + '</title>'));
  check('page has no Google Sites chrome',
    !/sites\.google\.com|sitesv-images|googleusercontent|view\/hossam-alafandi|Report abuse/i
      .test(production.replace(data.LINKS.project, '')));
  check('page has no Drive, Vimeo or YouTube embeds',
    !/drive\.google\.com|player\.vimeo\.com|youtube\.com/i.test(production));
  check('all three original brief paragraphs are exact',
    data.OVERVIEW.every(item => production.includes(item.text)));
  check('original award text is present',
    production.includes('LEADING NOMINEE') &&
      production.includes('Top Contender for the Best Graduation Project for the Benefit of Society'));
  check('page has 1 hero, 2 brief images, 1 poster and 5 tools',
    hero.length === 1 && brief.length === 2 && poster.length === 1 &&
      tools.length === 5,
    [hero.length, brief.length, poster.length, tools.length].join('/'));
  check('page has 36 images', images.length === 36, images.length);
  check('only the hero, dossier cover and render stage are eager',
    (production.match(/loading="eager"/g) || []).length === 3 &&
      (production.match(/loading="lazy"/g) || []).length === 31);
  check('hero uses the 1920 desktop file and 768 phone source',
    attr(hero[0] || '', 'src') ===
      data.assetUrl(data.PRODUCTION_ASSET_BASE, 'hero', 1920) &&
      production.includes('<source media="(max-width: 700px)" srcset="' +
        data.assetUrl(data.PRODUCTION_ASSET_BASE, 'hero', 768) + '">'));
  check('both brief images use the right local assets',
    production.includes(data.assetUrl(data.PRODUCTION_ASSET_BASE, 'brief-1', 1280)) &&
      production.includes(data.assetUrl(data.PRODUCTION_ASSET_BASE, 'brief-1', 768)) &&
      production.includes(data.assetUrl(data.PRODUCTION_ASSET_BASE, 'brief-2', 1280)) &&
      production.includes(data.assetUrl(data.PRODUCTION_ASSET_BASE, 'brief-2', 768)));
  check('poster uses the 1280, 2048 and 768 local assets',
    production.includes(data.assetUrl(data.PRODUCTION_ASSET_BASE, 'poster', 1280)) &&
      production.includes(data.assetUrl(data.PRODUCTION_ASSET_BASE, 'poster', 2048)) &&
      production.includes(data.assetUrl(data.PRODUCTION_ASSET_BASE, 'poster', 768)));
  check('all 14 dossier pages use the exact Imgur URLs',
    data.BROCHURE.every(page => production.includes(data.brochureUrl(page))));
  check('all 14 renders use the exact Imgur originals and h thumbnails',
    data.RENDERS.every(render => production.includes(data.renderUrl(render.id)) &&
      production.includes(data.renderThumbUrl(render.id))));
  check('all 8 sketches use the exact Imgur URLs',
    data.SKETCHES.every(sketch => production.includes(data.sketchUrl(sketch))));
  check('all 5 tool logos use the exact Imgur PNGs',
    tools.every((tag, index) => attr(tag, 'src') === data.toolUrl(data.TOOLS[index].id)));
  check('page has 14 dossier buttons', (production.match(/class="dossier-index-item/g) || []).length === 14);
  check('page has 14 film buttons', (production.match(/class="film-thumb/g) || []).length === 14);
  check('page has 8 sketch cards', (production.match(/class="sketch-card/g) || []).length === 8);
  check('page has 7 level slabs and 7 level panels',
    (production.match(/class="level-slab /g) || []).length === 7 &&
      (production.match(/class="level-panel-item/g) || []).length === 7);
  check('page has 4 project stats', (production.match(/class="stat"/g) || []).length === 4);
  check('external links match the award and project sites',
    (production.match(/<a\b/g) || []).length === 2 &&
      production.includes('href="' + data.LINKS.award + '"') &&
      production.includes('href="' + data.LINKS.project + '"'));
  check('page uses no storage, cookies, or messaging',
    !/localStorage|sessionStorage|indexedDB|document\.cookie|postMessage|BroadcastChannel/i
      .test(production));
  check('page has no external scripts', !/<script\b[^>]*\bsrc=/i.test(production));
  check('page keeps the fixed 6550 px embed height',
    data.EMBED_HEIGHT === 6550 && data.EMBED_WIDTH === '100%');
  check('page has the phone breakpoint', /@media \(max-width: 700px\)/.test(production));
  check('page has one dossier viewer and one render viewer',
    production.includes('id="dossierViewer"') && production.includes('id="renderViewer"'));
  check('page keeps the exact copyright',
    production.includes(data.COPYRIGHT_TEXT));
  check('all 9 page assets exist on disk',
    ['hero-1920.jpg', 'hero-768.jpg',
      'brief-1-1280.jpg', 'brief-1-768.jpg',
      'brief-2-1280.jpg', 'brief-2-768.jpg',
      'poster-2048.jpg', 'poster-1280.jpg', 'poster-768.jpg']
      .every(name => fs.existsSync(path.join(ASSET_DIR, name))));
  check('preview uses local page assets',
    preview.includes(data.PREVIEW_ASSET_BASE + 'hero-1920.jpg') &&
      preview.includes(data.PREVIEW_ASSET_BASE + 'brief-1-1280.jpg') &&
      preview.includes(data.PREVIEW_ASSET_BASE + 'poster-2048.jpg'));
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
      document.querySelectorAll('.dossier-index-item').length === 14 &&
      document.querySelectorAll('.film-thumb').length === 14 &&
      document.querySelectorAll('.level-slab').length === 7 &&
      document.querySelectorAll('.sketch-card').length === 8, null,
      { timeout: 30000, polling: 100 });
    await frame.waitForFunction(() => {
      const selected = Array.from(document.querySelectorAll(
        '.hero img, .brief-figure img, .poster-frame img, #dossierImage, ' +
        '#renderStageImage, .film-thumb:nth-child(-n+3) img, .tools-row img'));
      return selected.length === 14 &&
        selected.every(image => image.complete && image.naturalWidth > 0);
    }, null, { timeout: 30000, polling: 100 });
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
      state.film.every(src => width <= 700
        ? /https:\/\/i\.imgur\.com\/[A-Za-z0-9]+h\.jpg$/.test(src)
        : /https:\/\/i\.imgur\.com\/[A-Za-z0-9]+h\.jpg$/.test(src)));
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
      await frame.evaluate(() => ({
        page: document.getElementById('dossierPage').textContent,
        title: document.getElementById('dossierTitle').textContent,
        image: document.getElementById('dossierImage').getAttribute('src')
      })).then(value => value.page === 'PAGE 02 / 14' &&
        value.title === 'CONCEPT' && value.image === data.brochureUrl(data.BROCHURE[1])));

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
    check(label + ': dossier full-screen opens at page two',
      dv.open && dv.height === 900 && dv.top >= 0 && dv.body &&
        dv.page === 'PAGE 02 / 14' && dv.title === 'CONCEPT' &&
        dv.src === data.brochureUrl(data.BROCHURE[1]) && dv.zoom === '100%',
      JSON.stringify(dv));
    await frame.click('#dvZoomIn');
    await wait(250);
    check(label + ': dossier zoom works',
      await frame.evaluate(() => document.getElementById('dvZoomReset').textContent === '135%'));
    await frame.click('#dvNext');
    await wait(400);
    check(label + ': dossier full-screen page navigation works',
      await frame.evaluate(() =>
        document.getElementById('dvPage').textContent === 'PAGE 03 / 14' &&
        document.getElementById('dvTitle').textContent === 'SITE' &&
        document.getElementById('dvZoomReset').textContent === '100%'));
    await frame.click('#dvClose');
    await wait(300);
    check(label + ': dossier full-screen closes',
      await frame.evaluate(() => document.getElementById('dossierViewer').hidden &&
        !document.body.classList.contains('dossier-open')));

    await frame.click('.film-thumb[data-index="4"]');
    await wait(400);
    check(label + ': render film selection works',
      await frame.evaluate(() => ({
        code: document.getElementById('renderCode').textContent,
        label: document.getElementById('renderLabel').textContent,
        frame: document.getElementById('renderFrame').textContent,
        src: document.getElementById('renderStageImage').getAttribute('src')
      })).then(value => value.code === 'MRC-05' && value.label === 'THE NEW MASS' &&
        value.frame === '05 / 14' &&
        value.src === (width <= 700
          ? data.renderThumbUrl(data.RENDERS[4].id)
          : data.renderUrl(data.RENDERS[4].id))));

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
    check(label + ': render full-screen opens on frame five',
      rv.open && rv.height === 900 && rv.top >= 0 && rv.body &&
        rv.code === 'MRC-05' && rv.count === '05 / 14' &&
        (width <= 700 ? /h\.jpg$/.test(rv.src) : /\.jpeg$/.test(rv.src)),
      JSON.stringify(rv));
    await frame.click('#rvNext');
    await wait(400);
    check(label + ': render full-screen navigation works',
      await frame.evaluate(() =>
        document.getElementById('rvCode').textContent === 'MRC-06' &&
        document.getElementById('rvCount').textContent === '06 / 14'));
    await frame.click('#rvClose');
    await wait(300);
    check(label + ': render full-screen closes',
      await frame.evaluate(() => document.getElementById('renderViewer').hidden &&
        !document.body.classList.contains('render-viewer-open')));

    const railBefore = await frame.evaluate(() => document.getElementById('processRail').scrollLeft);
    await frame.click('#processNext');
    await wait(500);
    const railAfter = await frame.evaluate(() => document.getElementById('processRail').scrollLeft);
    check(label + ': process rail scrolls', railAfter > railBefore,
      railBefore + ' -> ' + railAfter);

    check(label + ': external links are exact',
      await frame.evaluate((links) =>
        document.querySelectorAll('a[target="_blank"]').length === 2 &&
        Boolean(document.querySelector('a[href="' + links.award + '"]')) &&
        Boolean(document.querySelector('a[href="' + links.project + '"]')), data.LINKS));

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
      levels: data.LEVELS.length,
      dossierPages: data.BROCHURE.length,
      renders: data.RENDERS.length,
      sketches: data.SKETCHES.length,
      tools: data.TOOLS.length,
      assets: 9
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
