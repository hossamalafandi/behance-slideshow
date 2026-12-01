#!/usr/bin/env node
'use strict';

/**
 * Live Marine Research Center page suite.
 *
 * Runs against the deployed Apps Script URL and checks:
 *  - the page route, all 9 copied assets on jsDelivr, section order and Vimeo;
 *  - both Behance-like frames at 987x6885 and 390x6885;
 *  - the brochure book, eight sketch insights and 14-render viewer;
 *  - the shared page/slide/tools routes.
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
const ASSETS = [
  { name: 'hero-1920.jpg', type: /^image\/jpeg\b/ },
  { name: 'hero-768.jpg', type: /^image\/jpeg\b/ },
  { name: 'brief-1-960.png', type: /^image\/png\b/ },
  { name: 'brief-1-640.png', type: /^image\/png\b/ },
  { name: 'brief-2-960.png', type: /^image\/png\b/ },
  { name: 'brief-2-640.png', type: /^image\/png\b/ },
  { name: 'poster-2048.jpg', type: /^image\/jpeg\b/ },
  { name: 'poster-1280.jpg', type: /^image\/jpeg\b/ },
  { name: 'poster-768.jpg', type: /^image\/jpeg\b/ }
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
  for (const asset of ASSETS) {
    const assetUrl = data.PRODUCTION_ASSET_BASE + asset.name;
    let last = { name: asset.name, error: 'not attempted' };
    for (let attempt = 1; attempt <= 4; attempt++) {
      try {
        const response = await fetch(assetUrl, { redirect: 'follow' });
        const bytes = await response.arrayBuffer();
        last = {
          name: asset.name,
          status: response.status,
          type: response.headers.get('content-type') || '',
          length: bytes.byteLength
        };
        if (response.status === 200 && bytes.byteLength > 0) break;
      } catch (error) {
        last = { name: asset.name, error: error.message };
      }
      await wait(700 * attempt);
    }
    check('jsDelivr: ' + asset.name + ' resolves as the right image type',
      last.status === 200 && asset.type.test(last.type) && last.length > 0,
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
            const sheets = document.querySelectorAll('.sheet').length;
            const dots = document.querySelectorAll('.render-dot').length;
            const sketches = document.querySelectorAll('.sketch-card').length;
            const pageRoot = sheets === 8 || Boolean(document.getElementById('bookStage')) ||
              Boolean(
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
              sheets,
              dots,
              sketches,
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
    Boolean(page) && page.kind === 'page' && page.sheets === 8, page && page.kind);
  check('route: page title is exact',
    Boolean(page) && page.title === data.PAGE_TITLE, page && page.title);
  check('route: page has 8 sheets, 14 render dots and 8 sketches',
    Boolean(page) && page.sheets === 8 && page.dots === 14 && page.sketches === 8,
    page ? page.sheets + ' / ' + page.dots + ' / ' + page.sketches : null);
  check('route: page has the 3D book and render viewer',
    Boolean(page) && page.html.includes('id="bookStage"') &&
      page.html.includes('id="book"') &&
      page.html.includes('id="singleBook"') &&
      page.html.includes('id="renderViewer"'));
  check('route: page embeds the Vimeo film and no Drive or YouTube',
    Boolean(page) && page.html.includes('https://player.vimeo.com/video/' + data.VIDEO.vimeoId) &&
      !/drive\.google\.com|youtube\.com|youtu\.be/i.test(page.html));
  check('route: page has all 9 copied assets',
    Boolean(page) && ASSETS.every(asset =>
      page.html.includes(data.PRODUCTION_ASSET_BASE + asset.name)));
  check('route: page has no Google Sites chrome',
    Boolean(page) &&
      !/sitesv-images|googleusercontent|view\/hossam-alafandi|Report abuse/i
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
    return route.fulfill({
      status: 200,
      contentType: 'image/svg+xml',
      body: isTool ? LOGO_SVG : SLIDE_SVG
    });
  });
  await context.route('https://player.vimeo.com/**', route => route.fulfill({
    status: 200, contentType: 'text/html; charset=utf-8',
    body: '<!doctype html><title>Vimeo</title>'
  }));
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
          document.querySelectorAll('.sheet').length === 8 &&
          document.querySelectorAll('.render-dot').length === 14 &&
          document.querySelectorAll('.sketch-card').length === 8);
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

    await frame.waitForFunction((phone) => {
      const parts = ['.hero img', '.overview-figure img',
        '.poster-frame img', '#renderStageImage', '.tools-row img'];
      parts.push(phone ? '#singleImage' : '.sheet[data-sheet="0"] .sheet-front img');
      const selected = Array.from(document.querySelectorAll(parts.join(', ')));
      return selected.length === 11 &&
        selected.every(image => image.complete && image.naturalWidth > 0);
    }, width <= 700, { timeout: 60000, polling: 100 });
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
        brief: Array.from(document.querySelectorAll('.overview-figure img')).map(sourceOf),
        poster: sourceOf(document.querySelector('.poster-frame img')),
        cover: sourceOf(document.querySelector('.sheet[data-sheet="0"] .sheet-front img')),
        single: document.getElementById('singleImage').getAttribute('src'),
        stage: document.getElementById('renderStageImage').getAttribute('src'),
        tools: Array.from(document.querySelectorAll('.tool img')).map(image => image.src),
        sketches: document.querySelectorAll('.sketch-card').length,
        dots: document.querySelectorAll('.render-dot').length,
        bookCount: document.getElementById('bookCount').textContent,
        bookTitle: document.getElementById('bookTitle').textContent,
        bookPrev: document.getElementById('bookPrev').disabled,
        bookNext: document.getElementById('bookNext').disabled,
        bookLang: document.getElementById('bookLang').textContent,
        vimeo: document.querySelector('.video-frame iframe').getAttribute('src'),
        bookVisible: !document.getElementById('book').hidden,
        singleVisible: !document.getElementById('singleBook').hidden,
        reveals: Array.from(document.querySelectorAll('.reveal'))
          .filter(node => node.classList.contains('is-visible')).length,
        revealTotal: document.querySelectorAll('.reveal').length
      };
    });

    check(label + ': title is exact', state.title === data.PAGE_TITLE);
    check(label + ': frame viewport is ' + width + 'x' + BEHANCE_HEIGHT,
      state.inner[0] === width && state.inner[1] === BEHANCE_HEIGHT);
    check(label + ': live page fills exactly ' + BEHANCE_HEIGHT + ' px',
      state.scroll[1] === BEHANCE_HEIGHT && state.body[1] === BEHANCE_HEIGHT &&
        Math.abs(state.main.height - BEHANCE_HEIGHT) <= 1,
      JSON.stringify({ scroll: state.scroll, body: state.body, main: state.main.height }));
    check(label + ': no horizontal overflow',
      state.scroll[0] === width && state.body[0] === width);
    check(label + ': hero uses the right source',
      state.hero.includes(width <= 700 ? 'hero-768.jpg' : 'hero-1920.jpg'));
    check(label + ': overview images use the right sources',
      state.brief.length === 2 &&
        state.brief[0].includes(width <= 700 ? 'brief-1-640.png' : 'brief-1-960.png') &&
        state.brief[1].includes(width <= 700 ? 'brief-2-640.png' : 'brief-2-960.png'));
    check(label + ': poster uses the right source',
      state.poster.includes(width <= 700 ? 'poster-768.jpg'
        : (state.poster.includes('poster-2048.jpg') ? 'poster-2048.jpg' : 'poster-1280.jpg')));
    check(label + ': live book starts on the lighter English cover',
      (width <= 700 ? state.single === data.brochureUrl(data.BROCHURE[0])
        : state.cover === data.brochureUrl(data.BROCHURE[0])));
    check(label + ': live render stage starts with the first render',
      state.stage === (width <= 700
        ? data.renderThumbUrl(data.RENDERS[0].id)
        : data.renderUrl(data.RENDERS[0].id)));
    check(label + ': five tool logos are exact',
      state.tools.length === 5 &&
        state.tools.every((src, index) => src === data.toolUrl(data.TOOLS[index].id)));
    check(label + ': eight sketches and fourteen render dots are present',
      state.sketches === 8 && state.dots === 14);
    check(label + ': live book starts on the cover',
      state.bookCount === '01 / 14' && state.bookTitle === 'COVER' &&
        state.bookPrev === true && state.bookNext === false &&
        state.bookLang === 'العربية / AR' &&
        (width <= 700 ? !state.bookVisible && state.singleVisible
          : state.bookVisible && !state.singleVisible));
    check(label + ': live Vimeo iframe is exact',
      state.vimeo === data.vimeoEmbedUrl());
    check(label + ': all reveals are visible without an inner scroll',
      state.reveals === state.revealTotal, state.reveals + '/' + state.revealTotal);

    if (width > 700) {
      await frame.hover('.sketch-card[data-index="2"]');
      await wait(500);
      check(label + ': live sketch hover reveals the insight',
        await frame.evaluate(() => {
          const insight = document.querySelector('.sketch-card[data-index="2"] .sketch-insight');
          return parseFloat(getComputedStyle(insight).opacity) > 0.9 &&
            insight.textContent.includes('previous solution was further developed');
        }));

      await frame.click('#bookNext');
      await wait(1150);
      check(label + ': live cover opens into the right-bound concept/site spread',
        await frame.evaluate(() => ({
          count: document.getElementById('bookCount').textContent,
          title: document.getElementById('bookTitle').textContent,
          open: document.getElementById('book').classList.contains('is-open'),
          transform: document.querySelector('.sheet').style.transform,
          bookTransform: document.getElementById('book').style.transform,
          right: document.querySelector('.sheet[data-sheet="0"] .sheet-back img').getAttribute('src'),
          left: document.querySelector('.sheet[data-sheet="1"] .sheet-front img').getAttribute('src')
        })).then(value => value.count === '02–03 / 14' &&
          value.title === 'CONCEPT / SITE' && value.open &&
          value.transform === 'rotateY(180deg)' &&
          value.bookTransform === 'translateX(-50%)' &&
          value.right === data.brochureUrl(data.BROCHURE[1]) &&
          value.left === data.brochureUrl(data.BROCHURE[2])));

      await frame.click('#bookLang');
      await wait(550);
      check(label + ': live language switch turns the spread into Arabic',
        await frame.evaluate(({ right, left }) =>
          document.getElementById('bookTitle').textContent === 'المفهوم / الموقع' &&
          document.getElementById('bookLang').textContent === 'ENGLISH / EN' &&
          document.querySelector('.sheet[data-sheet="0"] .sheet-back img').getAttribute('src') === right &&
          document.querySelector('.sheet[data-sheet="1"] .sheet-front img').getAttribute('src') === left,
          { right: data.brochureUrl(data.BROCHURE_AR[1]), left: data.brochureUrl(data.BROCHURE_AR[2]) }));
      await frame.click('#bookLang');
      await wait(400);

      await frame.click('#renderDots .render-dot[data-index="4"]');
      await wait(350);
      check(label + ': live render dot selection works',
        await frame.evaluate(() => ({
          code: document.getElementById('renderCode').textContent,
          label: document.getElementById('renderLabel').textContent,
          frame: document.getElementById('renderFrame').textContent,
          src: document.getElementById('renderStageImage').getAttribute('src')
        })).then(value => value.code === 'MRC-05' && value.label === 'THE NEW MASS' &&
          value.frame === '05 / 14' && value.src === data.renderUrl(data.RENDERS[4].id)));

      await frame.click('#renderFsButton');
      await wait(700);
      const rv = await frame.evaluate(() => {
        const viewer = document.getElementById('renderViewer');
        const box = viewer.getBoundingClientRect();
        return {
          open: viewer.classList.contains('is-open') && !viewer.hidden,
          height: Math.round(box.height),
          top: Math.round(box.top),
          code: document.getElementById('rvCode').textContent,
          count: document.getElementById('rvCount').textContent,
          src: document.getElementById('rvImage').getAttribute('src'),
          body: document.body.classList.contains('render-viewer-open')
        };
      });
      check(label + ': live render full-screen opens on frame five',
        rv.open && rv.height === 900 && rv.top >= 0 && rv.body &&
          rv.code === 'MRC-05' && rv.count === '05 / 14' &&
          rv.src === data.renderUrl(data.RENDERS[4].id),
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
    } else {
      const sketch = await frame.evaluate(() => {
        const card = document.querySelector('.sketch-card');
        const insight = card.querySelector('.sketch-insight');
        return {
          aria: card.getAttribute('aria-expanded'),
          opacity: getComputedStyle(insight).opacity,
          position: getComputedStyle(insight).position
        };
      });
      check(label + ': live phone shows every sketch note below its card',
        sketch.aria === 'true' && sketch.position === 'relative' &&
          parseFloat(sketch.opacity) > 0.9, JSON.stringify(sketch));

      await frame.click('#bookNext');
      await wait(850);
      check(label + ': live phone book turns to page two',
        await frame.evaluate((expected) =>
          document.getElementById('bookCount').textContent === '02 / 14' &&
          document.getElementById('bookTitle').textContent === 'CONCEPT' &&
          document.getElementById('singleImage').getAttribute('src') === expected,
          data.brochureUrl(data.BROCHURE[1])));

      await frame.click('#bookLang');
      await wait(450);
      check(label + ': live phone language switch shows the Arabic page',
        await frame.evaluate((expected) =>
          document.getElementById('singleImage').getAttribute('src') === expected &&
          document.getElementById('bookTitle').textContent === 'المفهوم' &&
          document.getElementById('bookLang').textContent === 'ENGLISH / EN',
          data.brochureUrl(data.BROCHURE_AR[1])));
      await frame.click('#bookLang');
      await wait(400);

      await frame.click('#renderDots .render-dot[data-index="4"]');
      await wait(350);
      check(label + ': live phone render dot uses the phone thumbnail',
        await frame.evaluate(expected =>
          document.getElementById('renderCode').textContent === 'MRC-05' &&
          document.getElementById('renderStageImage').getAttribute('src') === expected,
          data.renderThumbUrl(data.RENDERS[4].id)));

      await frame.click('#renderFsButton');
      await wait(700);
      const rvPhone = await frame.evaluate(() => ({
        height: Math.round(document.getElementById('renderViewer').getBoundingClientRect().height),
        src: document.getElementById('rvImage').getAttribute('src'),
        count: document.getElementById('rvCount').textContent
      }));
      check(label + ': live phone render full-screen uses the phone thumbnail',
        rvPhone.height === 900 && rvPhone.count === '05 / 14' &&
          rvPhone.src === data.renderThumbUrl(data.RENDERS[4].id));
      await frame.click('#rvClose');
      await wait(300);
      check(label + ': live phone render full-screen closes',
        await frame.evaluate(() => document.getElementById('renderViewer').hidden));
    }

    check(label + ': external links are exact',
      await frame.evaluate((links) =>
        Boolean(document.querySelector('a[href="' + links.award + '"]')) &&
        Boolean(document.querySelector('a[href="' + links.project + '"]')) &&
        Boolean(document.querySelector('a[href="' + links.vimeo + '"]')), {
        award: data.LINKS.award, project: data.LINKS.project, vimeo: data.VIDEO.url
      }));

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
      brochurePages: data.BROCHURE.length,
      bookSheets: 8,
      renders: data.RENDERS.length,
      sketches: data.SKETCHES.length,
      tools: data.TOOLS.length,
      assets: ASSETS.length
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
