#!/usr/bin/env node
'use strict';

/**
 * Local ArchViz App suite.
 *
 * Loads the page in Behance-like frames at 987x3825 and 390x3825 and exercises
 * the feature console, the film facade and the demo links. Remote images and
 * fonts are stubbed.
 */

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright-core');
const data = require('./archviz-app-data');
const { createPilotServer } = require('./serve');

const ROOT = path.resolve(__dirname, '..');
const PREVIEW_FILE = path.join(ROOT, '03_REBUILT_SLIDESHOWS', 'preview', 'archviz-app.html');
const PRODUCTION_FILE = path.join(ROOT, '04_APPS_SCRIPT', 'ArchVizApp.html');
const ASSET_DIR = path.resolve(ROOT, '..', 'assets', 'archviz-app');
const RESULTS_DIR = path.join(ROOT, '01_AUDIT', 'evidence', 'archviz-app');
const REPORT_FILE = path.join(RESULTS_DIR, 'archviz-app-test-results.json');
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

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

function imageTags(html) {
  return Array.from(html.matchAll(/<img\b[^>]*>/g)).map(match => match[0]);
}

function attr(tag, name) {
  const match = new RegExp('\\b' + name + '="([^"]*)"').exec(tag);
  return match ? match[1] : '';
}

const SLIDE_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900"><rect width="1600" height="900" fill="#0b1a21"/><circle cx="800" cy="450" r="260" fill="#ff6b3d"/></svg>';
const LOGO_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="220" height="140"><rect width="220" height="140" fill="#1b8e96"/><text x="110" y="80" font-size="42" fill="#fff" text-anchor="middle">T</text></svg>';

function staticChecks() {
  const production = fs.readFileSync(PRODUCTION_FILE, 'utf8');
  const preview = fs.readFileSync(PREVIEW_FILE, 'utf8');
  const images = imageTags(production);
  const tools = images.filter(tag => / Logo$/.test(attr(tag, 'alt')));

  check('page title is exact',
    production.includes('<title>' + escapeHtml(data.PAGE_TITLE) + '</title>'));
  check('page has no Google Sites chrome',
    !/sites\.google\.com|sitesv-images|googleusercontent|view\/hossam-alafandi|Report abuse/i
      .test(production));
  check('page has no Drive or YouTube embeds',
    !/drive\.google\.com|youtube\.com|youtu\.be/i.test(production));
  check('page carries the owner Vimeo film',
    production.includes('https://player.vimeo.com/video/' + data.VIDEO.vimeoId));
  check('both overview paragraphs are exact',
    data.OVERVIEW.every(text => production.includes(escapeHtml(text))));
  check('the build note is exact',
    production.includes(escapeHtml(data.BUILD_NOTE)));
  check('all eight feature titles are exact',
    data.FEATURES.every(feature => production.includes(escapeHtml(feature.title))));
  check('all eight feature notes are exact',
    data.FEATURES.every(feature => production.includes(escapeHtml(feature.text))));
  check('the original IMAGE GALARY spelling is preserved',
    production.includes('IMAGE GALARY'));
  check('the original section order is preserved',
    (() => {
      const markers = ['OVERVIEW', 'DEMO + FILM', 'FEATURES', 'TOOLS USED'];
      let last = -1;
      return markers.every(marker => {
        const index = production.indexOf('>' + marker + '<');
        if (index <= last) return false;
        last = index;
        return true;
      });
    })());
  check('page has 1 hero, 8 feature tabs and 5 tools',
    images.filter(tag => attr(tag, 'alt') === data.HERO.alt).length === 1 &&
      (production.match(/<button class="feature-tab/g) || []).length === 8 &&
      tools.length === 5,
    tools.length);
  check('page has 11 images',
    images.length === 11, images.length);
  check('page has 9 feature images in the data model',
    (production.match(/"src1100"/g) || []).length === 9 &&
      (production.match(/"src768"/g) || []).length === 9);
  check('all 9 feature images use the right 1100 and 768 assets',
    data.FEATURES.every(feature => feature.images.every(image =>
      production.includes(data.assetUrl(data.PRODUCTION_ASSET_BASE, image.file, 1100)) &&
      production.includes(data.assetUrl(data.PRODUCTION_ASSET_BASE, image.file, 768)))));
  check('hero uses the 1600 desktop and feature-08 phone sources',
    production.includes(data.assetUrl(data.PRODUCTION_ASSET_BASE, data.HERO.file, 1600)) &&
      production.includes(data.assetUrl(data.PRODUCTION_ASSET_BASE, 'feature-08', 768)));
  check('all 5 tool logos use the exact Imgur PNGs',
    tools.every((tag, index) => attr(tag, 'src') === data.toolUrl(data.TOOLS[index].id)) &&
      data.TOOLS.some(tool => tool.name === 'Unreal Engine' && tool.id === 'z0G51fu'));
  check('the demo link is exact',
    production.includes('href="' + data.LINKS.demo + '"') &&
      (production.match(/href="https:\/\/todecore\.systeme\.io\/c825b03e"/g) || []).length === 3);
  check('the film facade and player URL are present',
    production.includes('id="filmPlay"') &&
      production.includes('id="filmCard"') &&
      production.includes('https://player.vimeo.com/video/' + data.VIDEO.vimeoId));
  check('the feature console has both navigation controls',
    production.includes('id="featurePrev"') && production.includes('id="featureNext"') &&
      production.includes('id="featureInset"'));
  check('page uses no storage, cookies, or messaging',
    !/localStorage|sessionStorage|indexedDB|document\.cookie|postMessage|BroadcastChannel/i
      .test(production));
  check('page has no external scripts', !/<script\b[^>]*\bsrc=/i.test(production));
  check('page keeps the fixed 3825 px embed height',
    data.EMBED_HEIGHT === 3825 && data.EMBED_WIDTH === '100%');
  check('page has the phone, tablet and desktop breakpoints',
    /@media \(max-width: 700px\)/.test(production) &&
      /@media \(max-width: 920px\)/.test(production) &&
      /@media \(max-width: 1020px\)/.test(production));
  check('page keeps the exact copyright',
    production.includes(data.COPYRIGHT_TEXT));
  check('all 19 page assets exist on disk',
    ['hero-1600.jpg'].concat(
      data.FEATURES.flatMap(feature => feature.images.flatMap(image => [
        image.file + '-1100.jpg', image.file + '-768.jpg'
      ]))
    ).every(name => fs.existsSync(path.join(ASSET_DIR, name))));
  check('preview uses local page assets',
    preview.includes(data.PREVIEW_ASSET_BASE + 'hero-1600.jpg') &&
      preview.includes(data.PREVIEW_ASSET_BASE + 'feature-01-1100.jpg') &&
      preview.includes(data.PREVIEW_ASSET_BASE + 'feature-09-768.jpg'));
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
  await context.route('https://player.vimeo.com/**', route => route.fulfill({
    status: 200, contentType: 'text/html; charset=utf-8', body: '<!doctype html><title>Vimeo</title>'
  }));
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

    await frame.waitForFunction((phone) => {
      const parts = ['.hero-media img', '#featureImage', '.film-poster img', '.tool img'];
      if (!phone) parts.push('.hero-phone-card img');
      const selected = Array.from(document.querySelectorAll(parts.join(', ')));
      return selected.length === (phone ? 8 : 9) &&
        selected.every(image => image.complete && image.naturalWidth > 0);
    }, width <= 700, { timeout: 30000, polling: 100 });
    await wait(1600);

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
        featureInset: !document.getElementById('featureInset').hidden,
        featureTabs: document.querySelectorAll('.feature-tab').length,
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
    check(label + ': page fills exactly ' + BEHANCE_HEIGHT + ' px',
      state.scroll[1] === BEHANCE_HEIGHT && state.body[1] === BEHANCE_HEIGHT &&
        Math.abs(state.main.height - BEHANCE_HEIGHT) <= 1,
      JSON.stringify({ scroll: state.scroll, body: state.body, main: state.main.height }));
    check(label + ': no horizontal overflow',
      state.scroll[0] === width && state.body[0] === width);
    check(label + ': hero uses the right source',
      state.hero.includes(width <= 700 ? 'feature-08-768.jpg' : 'hero-1600.jpg'));
    check(label + ': feature stage starts on the main menu',
      state.featureImage.includes(width <= 700 ? 'feature-01-768.jpg' : 'feature-01-1100.jpg') &&
        state.featureTitle === 'MAIN MENU' && state.featureCount === '01 / 08');
    check(label + ': eight feature tabs and five tools are present',
      state.featureTabs === 8 && state.tools.length === 5);
    check(label + ': five tool logos are exact',
      state.tools.every((src, index) => src === data.toolUrl(data.TOOLS[index].id)));
    check(label + ': film poster uses the right source',
      state.filmPoster.includes(width <= 700 ? 'feature-06-768.jpg' : 'feature-06-1100.jpg'));
    check(label + ': three demo links point to the launcher',
      state.demoLinks === 3);
    check(label + ': all reveals are visible without an inner scroll',
      state.reveals === state.revealTotal, state.reveals + '/' + state.revealTotal);

    check(label + ': the feature console changes systems',
      await frame.evaluate(({ expectedImage, expectedInset }) => {
        document.querySelector('.feature-tab[data-index="3"]').click();
        const image = document.getElementById('featureImage');
        const inset = document.getElementById('featureInset');
        return new Promise(resolve => {
          window.setTimeout(() => resolve({
            title: document.getElementById('featureTitle').textContent,
            count: document.getElementById('featureCount').textContent,
            image: image.getAttribute('src'),
            inset: !inset.hidden,
            insetImage: document.getElementById('featureInsetImage').getAttribute('src')
          }), 150);
        });
      }, {
        expectedImage: width <= 700 ? 'feature-04-768.jpg' : 'feature-04-1100.jpg',
        expectedInset: width <= 700 ? 'feature-05-768.jpg' : 'feature-05-1100.jpg'
      }).then(value => value.title === 'MEASURE MODE' && value.count === '04 / 08' &&
        value.image.includes(width <= 700 ? 'feature-04-768.jpg' : 'feature-04-1100.jpg') &&
        value.inset &&
        value.insetImage.includes(width <= 700 ? 'feature-05-768.jpg' : 'feature-05-1100.jpg')));

    check(label + ': feature arrows move to the next system',
      await frame.evaluate(async () => {
        document.getElementById('featureNext').click();
        await new Promise(resolve => setTimeout(resolve, 150));
        return document.getElementById('featureTitle').textContent === 'ADVANCED PHOTO MODE' &&
          document.getElementById('featureCount').textContent === '05 / 08' &&
          document.getElementById('featureInset').hidden;
      }));

    check(label + ': feature keyboard navigation works',
      await frame.evaluate(async () => {
        const viewport = document.getElementById('featureViewport');
        viewport.focus();
        viewport.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
        await new Promise(resolve => setTimeout(resolve, 150));
        return document.getElementById('featureTitle').textContent === 'IMAGE GALARY';
      }));

    check(label + ': the film facade loads the Vimeo player',
      await frame.evaluate(async (expected) => {
        document.getElementById('filmPlay').click();
        await new Promise(resolve => setTimeout(resolve, 250));
        const frame = document.querySelector('#filmCard iframe');
        return Boolean(frame) && frame.src === expected &&
          document.getElementById('filmCard').classList.contains('is-playing');
      }, data.vimeoEmbedUrl() + '&autoplay=1'));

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
      features: data.FEATURES.length,
      featureImages: data.FEATURES.reduce((sum, feature) => sum + feature.images.length, 0),
      tools: data.TOOLS.length,
      assets: 19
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
