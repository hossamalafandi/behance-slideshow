#!/usr/bin/env node
'use strict';

/**
 * Live ArchViz App suite.
 *
 * Runs against the deployed Apps Script URL:
 *  - the new page route and the existing page/slide/tools routes;
 *  - the 19 copied page files on jsDelivr;
 *  - both Behance-like frames at 987x3825 and 390x3825;
 *  - the feature console and film facade.
 */

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright-core');
const data = require('./archviz-app-data');

const ROOT = path.resolve(__dirname, '..');
const RESULTS_DIR = path.join(ROOT, '01_AUDIT', 'evidence', 'archviz-app');
const REPORT_FILE = path.join(RESULTS_DIR, 'archviz-app-live-test-results.json');
const BEHANCE_WIDTH = 987;
const PHONE_WIDTH = 390;
const BEHANCE_HEIGHT = data.EMBED_HEIGHT;
const ASSETS = ['hero-1600.jpg'].concat(
  data.FEATURES.flatMap(feature => feature.images.flatMap(image => [
    image.file + '-1100.jpg',
    image.file + '-768.jpg'
  ]))
);

const url = process.argv[2];
if (!url || !/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(url)) {
  console.error('Usage: node test-live-archviz-app.js <https://script.google.com/macros/s/.../exec>');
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

const SLIDE_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900"><rect width="1600" height="900" fill="#0b1a21"/><circle cx="800" cy="450" r="260" fill="#ff6b3d"/></svg>';
const LOGO_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="220" height="140"><rect width="220" height="140" fill="#1b8e96"/><text x="110" y="80" font-size="42" fill="#fff" text-anchor="middle">T</text></svg>';

async function assetChecks() {
  for (const name of ASSETS) {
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
    check('jsDelivr: ' + name + ' resolves as a JPEG',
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
            const tabs = document.querySelectorAll('.feature-tab').length;
            const hasHero = Boolean(document.querySelector('header.hero, .hero'));
            const pageRoot = tabs === 8 || Boolean(document.getElementById('featureViewport')) ||
              Boolean(
                (document.querySelector('main#page') && hasHero) ||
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
              tabs,
              sketches: document.querySelectorAll('.sketch-card').length,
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
    Boolean(page) && page.kind === 'page' && page.tabs === 8, page && page.kind);
  check('route: page title is exact',
    Boolean(page) && page.title === data.PAGE_TITLE, page && page.title);
  check('route: page has 8 feature tabs',
    Boolean(page) && page.tabs === 8, page && page.tabs);
  check('route: page has the feature console and film facade',
    Boolean(page) && page.html.includes('id="featureViewport"') &&
      page.html.includes('id="filmPlay"') &&
      page.html.includes('id="filmCard"'));
  check('route: page embeds the Vimeo film and no Drive or YouTube',
    Boolean(page) && page.html.includes('https://player.vimeo.com/video/' + data.VIDEO.vimeoId) &&
      !/drive\.google\.com|youtube\.com|youtu\.be/i.test(page.html));
  check('route: page has all 19 copied assets',
    Boolean(page) && ASSETS.every(name =>
      page.html.includes(data.PRODUCTION_ASSET_BASE + name)));
  check('route: page has no Google Sites chrome',
    Boolean(page) &&
      !/sitesv-images|googleusercontent|view\/hossam-alafandi|Report abuse/i.test(page.html));

  for (const key of ['al-rashed', 'marine-research-center']) {
    let result = await loadRoute(context, '?page=' + key);
    if (!result || result.kind !== 'page') {
      await wait(1200);
      result = await loadRoute(context, '?page=' + key);
    }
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
      !result || (result.kind === 'neutral' && !result.page &&
        result.slides === 0 && result.logos === 0),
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
    status: 200, contentType: 'text/html; charset=utf-8', body: '<!doctype html><title>Vimeo</title>'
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
          document.querySelectorAll('.feature-tab').length === 8 &&
          Boolean(document.getElementById('featureViewport')));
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
      const parts = ['.hero-media img', '#featureImage', '.film-poster img', '.tool img'];
      if (!phone) parts.push('.hero-phone-card img');
      const selected = Array.from(document.querySelectorAll(parts.join(', ')));
      return selected.length === (phone ? 8 : 9) &&
        selected.every(image => image.complete && image.naturalWidth > 0);
    }, width <= 700, { timeout: 60000, polling: 100 });
    await wait(1800);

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
        hero: sourceOf(document.querySelector('.hero-media img')),
        featureImage: document.getElementById('featureImage').getAttribute('src'),
        featureTitle: document.getElementById('featureTitle').textContent,
        featureCount: document.getElementById('featureCount').textContent,
        featureTabs: document.querySelectorAll('.feature-tab').length,
        featureInset: !document.getElementById('featureInset').hidden,
        tools: Array.from(document.querySelectorAll('.tool img')).map(image => image.src),
        filmPoster: sourceOf(document.querySelector('.film-poster img')),
        demoLinks: Array.from(document.querySelectorAll('a')).filter(a =>
          a.getAttribute('href') === 'https://todecore.systeme.io/c825b03e').length,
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
      state.hero.includes(width <= 700 ? 'feature-08-768.jpg' : 'hero-1600.jpg'));
    check(label + ': live feature stage starts on the main menu',
      state.featureImage.includes(width <= 700 ? 'feature-01-768.jpg' : 'feature-01-1100.jpg') &&
        state.featureTitle === 'MAIN MENU' && state.featureCount === '01 / 08');
    check(label + ': eight feature tabs and five tools are present',
      state.featureTabs === 8 && state.tools.length === 5);
    check(label + ': five live tool logos are exact',
      state.tools.every((src, index) => src === data.toolUrl(data.TOOLS[index].id)));
    check(label + ': live film poster uses the right source',
      state.filmPoster.includes(width <= 700 ? 'feature-06-768.jpg' : 'feature-06-1100.jpg'));
    check(label + ': three demo links point to the launcher',
      state.demoLinks === 3);
    check(label + ': all reveals are visible without an inner scroll',
      state.reveals === state.revealTotal, state.reveals + '/' + state.revealTotal);

    check(label + ': the live feature console changes systems',
      await frame.evaluate(async () => {
        document.querySelector('.feature-tab[data-index="3"]').click();
        await new Promise(resolve => setTimeout(resolve, 200));
        return document.getElementById('featureTitle').textContent === 'MEASURE MODE' &&
          document.getElementById('featureCount').textContent === '04 / 08' &&
          !document.getElementById('featureInset').hidden &&
          document.getElementById('featureInsetImage').getAttribute('src').includes('feature-05');
      }));

    check(label + ': live feature arrows move to the next system',
      await frame.evaluate(async () => {
        document.getElementById('featureNext').click();
        await new Promise(resolve => setTimeout(resolve, 200));
        return document.getElementById('featureTitle').textContent === 'ADVANCED PHOTO MODE' &&
          document.getElementById('featureCount').textContent === '05 / 08' &&
          document.getElementById('featureInset').hidden;
      }));

    check(label + ': live film facade loads the Vimeo player',
      await frame.evaluate(async (expected) => {
        document.getElementById('filmPlay').click();
        await new Promise(resolve => setTimeout(resolve, 300));
        const frame = document.querySelector('#filmCard iframe');
        return Boolean(frame) && frame.src === expected &&
          document.getElementById('filmCard').classList.contains('is-playing');
      }, data.vimeoEmbedUrl() + '&autoplay=1'));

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
      features: data.FEATURES.length,
      featureImages: data.FEATURES.reduce((sum, feature) => sum + feature.images.length, 0),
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
