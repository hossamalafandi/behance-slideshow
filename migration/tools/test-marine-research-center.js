#!/usr/bin/env node
'use strict';

/**
 * Local Marine Research Center page suite.
 *
 * Loads the page in Behance-like frames at 987x6885 and 390x6885 and exercises
 * the right-bound brochure book, the eight sketch insights and the 14-render
 * viewer. Remote images and fonts are stubbed so the suite is deterministic.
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
  const stripped = production.replace(data.LINKS.project, '');

  check('page title is exact',
    production.includes('<title>' + data.PAGE_TITLE + '</title>'));
  check('page has no Google Sites chrome',
    !/sites\.google\.com|sitesv-images|googleusercontent|view\/hossam-alafandi|Report abuse/i
      .test(stripped));
  check('page embeds the owner Vimeo film',
    production.includes('https://player.vimeo.com/video/' + data.VIDEO.vimeoId));
  check('page has no Drive or YouTube embeds',
    !/drive\.google\.com|youtube\.com|youtu\.be/i.test(production));
  check('all overview paragraphs are exact',
    data.OVERVIEW.every(item => item.paragraphs.every(text =>
      production.includes(escapeHtml(text)))));
  check('overview labels are exact',
    data.OVERVIEW.every(item => production.includes(escapeHtml(item.label))));
  check('original award wording is present',
    production.includes('Top Contender for the DAW Award') &&
      production.includes('Best Graduation Project for the Benefit of Society'));
  check('the original section order is preserved',
    (() => {
      const markers = ['OVERVIEW', 'Project Development Stages', 'Project Layout',
        'Project Brochure', 'VEDIO', 'RENDERS', 'TOOLS USED'];
      let last = -1;
      return markers.every(marker => {
        const index = production.indexOf('>' + marker + '<');
        if (index <= last) return false;
        last = index;
        return true;
      });
    })());
  check('page has 1 hero, 2 brief PNGs, 1 poster and 5 tools',
    hero.length === 1 && brief.length === 2 && poster.length === 1 &&
      tools.length === 5,
    [hero.length, brief.length, poster.length, tools.length].join('/'));
  check('page has 36 images',
    images.length === 36, images.length);
  check('only the hero, brochure cover and render stage are explicitly eager',
    images.filter(tag => /loading="eager"/.test(tag)).length === 3 &&
      images.filter(tag => /loading="lazy"/.test(tag)).length === 16);
  check('hero uses the 1920 desktop file and 768 phone source',
    attr(hero[0] || '', 'src') ===
      data.assetUrl(data.PRODUCTION_ASSET_BASE, 'hero', 1920) &&
      production.includes('<source media="(max-width: 700px)" srcset="' +
        data.assetUrl(data.PRODUCTION_ASSET_BASE, 'hero', 768) + '">'));
  check('both overview PNGs use the right local assets',
    production.includes(data.assetUrl(data.PRODUCTION_ASSET_BASE, 'brief-1', 960, 'png')) &&
      production.includes(data.assetUrl(data.PRODUCTION_ASSET_BASE, 'brief-1', 640, 'png')) &&
      production.includes(data.assetUrl(data.PRODUCTION_ASSET_BASE, 'brief-2', 960, 'png')) &&
      production.includes(data.assetUrl(data.PRODUCTION_ASSET_BASE, 'brief-2', 640, 'png')));
  check('poster uses the 1280, 2048 and 768 local assets',
    production.includes(data.assetUrl(data.PRODUCTION_ASSET_BASE, 'poster', 1280)) &&
      production.includes(data.assetUrl(data.PRODUCTION_ASSET_BASE, 'poster', 2048)) &&
      production.includes(data.assetUrl(data.PRODUCTION_ASSET_BASE, 'poster', 768)));
  check('all 14 English brochure pages use the lighter h images',
    data.BROCHURE.every(page => production.includes(data.brochureUrl(page))));
  check('all 14 Arabic brochure pages use the lighter h images',
    data.BROCHURE_AR.every(page => production.includes(data.brochureUrl(page))));
  check('all 14 renders use the exact Imgur originals and h thumbnails',
    data.RENDERS.every(render => production.includes(data.renderUrl(render.id)) &&
      production.includes(data.renderThumbUrl(render.id))));
  check('all 8 sketches use the exact Imgur URLs',
    data.SKETCHES.every(sketch => production.includes(data.sketchUrl(sketch))));
  check('all 5 tool logos use the exact Imgur PNGs',
    tools.every((tag, index) => attr(tag, 'src') === data.toolUrl(data.TOOLS[index].id)));
  check('page has 8 book sheets and 14 render dots',
    (production.match(/class="sheet(?: |")/g) || []).length === 8 &&
      (production.match(/<button class="render-dot/g) || []).length === 14);
  check('page has 8 sketch cards',
    (production.match(/class="sketch-card/g) || []).length === 8);
  check('all eight sketch notes are exact',
    data.SKETCHES.every(sketch => production.includes(escapeHtml(sketch.text))));
  check('page has the 3D book, single-page book and render viewer',
    production.includes('id="book"') && production.includes('id="singleBook"') &&
      production.includes('id="renderViewer"') && production.includes('id="bookStage"'));
  check('page has no open-page or open-poster links',
    !production.includes('id="bookOpen"') && !/Open page/i.test(production) &&
      !/Open full poster/i.test(production));
  check('external links include the award, project and Vimeo',
    production.includes('href="' + data.LINKS.award + '"') &&
      production.includes('href="' + data.LINKS.project + '"') &&
      production.includes('href="' + data.VIDEO.url + '"') &&
      (production.match(/target="_blank"/g) || []).length === 3);
  check('page uses no storage, cookies, or messaging',
    !/localStorage|sessionStorage|indexedDB|document\.cookie|postMessage|BroadcastChannel/i
      .test(production));
  check('page has no external scripts', !/<script\b[^>]*\bsrc=/i.test(production));
  check('page keeps the fixed 6885 px embed height',
    data.EMBED_HEIGHT === 6885 && data.EMBED_WIDTH === '100%');
  check('page has the phone and single-book breakpoints',
    /@media \(max-width: 700px\)/.test(production) &&
      /@media \(max-width: 860px\)/.test(production));
  check('page keeps the exact copyright',
    production.includes(data.COPYRIGHT_TEXT));
  check('all 9 page assets exist on disk',
    ['hero-1920.jpg', 'hero-768.jpg',
      'brief-1-960.png', 'brief-1-640.png',
      'brief-2-960.png', 'brief-2-640.png',
      'poster-2048.jpg', 'poster-1280.jpg', 'poster-768.jpg']
      .every(name => fs.existsSync(path.join(ASSET_DIR, name))));
  check('preview uses local page assets',
    preview.includes(data.PREVIEW_ASSET_BASE + 'hero-1920.jpg') &&
      preview.includes(data.PREVIEW_ASSET_BASE + 'brief-1-960.png') &&
      preview.includes(data.PREVIEW_ASSET_BASE + 'brief-2-960.png') &&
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
      document.querySelectorAll('.sheet').length === 8 &&
      document.querySelectorAll('.render-dot').length === 14 &&
      document.querySelectorAll('.sketch-card').length === 8, null,
      { timeout: 30000, polling: 100 });
    try {
      await frame.waitForFunction((phone) => {
        const parts = ['.hero img', '.overview-figure img',
          '.poster-frame img', '#renderStageImage', '.tools-row img'];
        parts.push(phone ? '#singleImage' : '.sheet[data-sheet="0"] .sheet-front img');
        const selected = Array.from(document.querySelectorAll(parts.join(', ')));
        return selected.length === 11 &&
          selected.every(image => image.complete && image.naturalWidth > 0);
      }, width <= 700, { timeout: 30000, polling: 100 });
    } catch (error) {
      const debug = await frame.evaluate((phone) => {
        const parts = ['.hero img', '.overview-figure img',
          '.poster-frame img', '#renderStageImage', '.tools-row img'];
        parts.push(phone ? '#singleImage' : '.sheet[data-sheet="0"] .sheet-front img');
        return Array.from(document.querySelectorAll(parts.join(', '))).map(image => ({
          src: image.getAttribute('src'),
          complete: image.complete,
          nw: image.naturalWidth,
          loading: image.getAttribute('loading')
        }));
      }, width <= 700);
      console.error('IMAGE WAIT DEBUG', JSON.stringify(debug, null, 2));
      throw error;
    }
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
        bookTransform: document.getElementById('book').style.transform,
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
    check(label + ': page fills exactly ' + BEHANCE_HEIGHT + ' px',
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
    check(label + ': the book starts on the lighter English cover',
      (width <= 700 ? state.single === data.brochureUrl(data.BROCHURE[0])
        : state.cover === data.brochureUrl(data.BROCHURE[0])));
    check(label + ': the book carries both English and Arabic page sets',
      await frame.evaluate(expected => {
        const book = window.__MRC_BROCHURE__ || {};
        return book.en && book.ar && book.en.length === 14 && book.ar.length === 14 &&
          book.en.every((page, index) => page.src === expected.en[index]) &&
          book.ar.every((page, index) => page.src === expected.ar[index]);
      }, {
        en: data.BROCHURE.map(page => data.brochureUrl(page)),
        ar: data.BROCHURE_AR.map(page => data.brochureUrl(page))
      }));
    check(label + ': render stage starts with the first render',
      state.stage === (width <= 700
        ? data.renderThumbUrl(data.RENDERS[0].id)
        : data.renderUrl(data.RENDERS[0].id)));
    check(label + ': five tool logos are exact',
      state.tools.length === 5 &&
        state.tools.every((src, index) => src === data.toolUrl(data.TOOLS[index].id)));
    check(label + ': eight sketches and fourteen render dots are present',
      state.sketches === 8 && state.dots === 14);
    check(label + ': book starts on the cover',
      state.bookCount === '01 / 14' && state.bookTitle === 'COVER' &&
        state.bookPrev === true && state.bookNext === false &&
        state.bookLang === 'العربية / AR' &&
        (width <= 700 ? !state.bookVisible && state.singleVisible
          : state.bookVisible && !state.singleVisible),
      JSON.stringify({ count: state.bookCount, book: state.bookVisible, single: state.singleVisible }));
    check(label + ': Vimeo iframe is exact',
      state.vimeo === data.vimeoEmbedUrl());
    check(label + ': all reveals are visible without an inner scroll',
      state.reveals === state.revealTotal, state.reveals + '/' + state.revealTotal);

    if (width > 700) {
      await frame.hover('.sketch-card[data-index="2"]');
      await wait(500);
      check(label + ': hovering a sketch reveals its insight',
        await frame.evaluate(() => {
          const card = document.querySelector('.sketch-card[data-index="2"]');
          const insight = card.querySelector('.sketch-insight');
          return parseFloat(getComputedStyle(insight).opacity) > 0.9 &&
            insight.textContent.includes('previous solution was further developed');
        }));

      await frame.click('#bookNext');
      await wait(1100);
      const opened = await frame.evaluate(() => ({
        count: document.getElementById('bookCount').textContent,
        title: document.getElementById('bookTitle').textContent,
        prev: document.getElementById('bookPrev').disabled,
        next: document.getElementById('bookNext').disabled,
        open: document.getElementById('book').classList.contains('is-open'),
        transform: document.querySelector('.sheet').style.transform,
        bookTransform: document.getElementById('book').style.transform,
        right: document.querySelector('.sheet[data-sheet="0"] .sheet-back img').getAttribute('src'),
        left: document.querySelector('.sheet[data-sheet="1"] .sheet-front img').getAttribute('src')
      }));
      check(label + ': the cover opens into the right-bound concept/site spread',
        opened.count === '02–03 / 14' && opened.title === 'CONCEPT / SITE' &&
          opened.prev === false && opened.next === false && opened.open &&
          opened.transform === 'rotateY(180deg)' &&
          opened.bookTransform === 'translateX(-50%)' &&
          opened.right === data.brochureUrl(data.BROCHURE[1]) &&
          opened.left === data.brochureUrl(data.BROCHURE[2]),
        JSON.stringify(opened));

      await frame.click('#bookLang');
      await wait(500);
      const arabic = await frame.evaluate(() => ({
        title: document.getElementById('bookTitle').textContent,
        lang: document.getElementById('bookLang').textContent,
        right: document.querySelector('.sheet[data-sheet="0"] .sheet-back img').getAttribute('src'),
        left: document.querySelector('.sheet[data-sheet="1"] .sheet-front img').getAttribute('src')
      }));
      check(label + ': the language switch turns the spread into Arabic',
        arabic.title === 'المفهوم / الموقع' && arabic.lang === 'ENGLISH / EN' &&
          arabic.right === data.brochureUrl(data.BROCHURE_AR[1]) &&
          arabic.left === data.brochureUrl(data.BROCHURE_AR[2]),
        JSON.stringify(arabic));
      await frame.click('#bookLang');
      await wait(400);

      await frame.click('#bookNext');
      await wait(1100);
      check(label + ': the next spread advances two pages',
        await frame.evaluate(() =>
          document.getElementById('bookCount').textContent === '04–05 / 14' &&
          document.getElementById('bookTitle').textContent ===
            'SITE ELEMENTS / COMPOSITION / LEVELS'));

      await frame.click('#bookPrev');
      await wait(1100);
      check(label + ': the previous spread goes back two pages',
        await frame.evaluate(() => document.getElementById('bookCount').textContent ===
          '02–03 / 14'));

      for (let index = 0; index < 6; index++) {
        await frame.click('#bookNext');
        await wait(1050);
      }
      const last = await frame.evaluate(() => ({
        count: document.getElementById('bookCount').textContent,
        title: document.getElementById('bookTitle').textContent,
        next: document.getElementById('bookNext').disabled,
        back: document.querySelector('.sheet[data-sheet="6"] .sheet-back img').getAttribute('src'),
        endVisible: getComputedStyle(document.querySelector('.sheet-end')).display !== 'none'
      }));
      check(label + ': the book reaches the back cover and closing page',
        last.count === '14 / 14' && last.title === 'BACK COVER' &&
          last.next === true && last.endVisible &&
          last.back === data.brochureUrl(data.BROCHURE[13]),
        JSON.stringify(last));

      await frame.click('#renderDots .render-dot[data-index="4"]');
      await wait(350);
      check(label + ': render dot selection works',
        await frame.evaluate(() => ({
          code: document.getElementById('renderCode').textContent,
          label: document.getElementById('renderLabel').textContent,
          frame: document.getElementById('renderFrame').textContent,
          src: document.getElementById('renderStageImage').getAttribute('src')
        })).then(value => value.code === 'MRC-05' && value.label === 'THE NEW MASS' &&
          value.frame === '05 / 14' && value.src === data.renderUrl(data.RENDERS[4].id)));

      await frame.click('#renderFsButton');
      await wait(600);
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
      check(label + ': render full-screen opens on frame five',
        rv.open && rv.height === 900 && rv.top >= 0 && rv.body &&
          rv.code === 'MRC-05' && rv.count === '05 / 14' &&
          rv.src === data.renderUrl(data.RENDERS[4].id),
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
    } else {
      const sketch = await frame.evaluate(() => {
        const card = document.querySelector('.sketch-card');
        const insight = card.querySelector('.sketch-insight');
        return {
          aria: card.getAttribute('aria-expanded'),
          opacity: getComputedStyle(insight).opacity,
          position: getComputedStyle(insight).position,
          cards: document.querySelectorAll('.sketch-card').length
        };
      });
      check(label + ': the phone shows every sketch note below its card',
        sketch.cards === 8 && sketch.aria === 'true' && sketch.position === 'relative' &&
          parseFloat(sketch.opacity) > 0.9, JSON.stringify(sketch));

      await frame.click('#bookNext');
      await wait(800);
      const page2 = await frame.evaluate(() => ({
        count: document.getElementById('bookCount').textContent,
        title: document.getElementById('bookTitle').textContent,
        src: document.getElementById('singleImage').getAttribute('src'),
        prev: document.getElementById('bookPrev').disabled
      }));
      check(label + ': the phone book turns to page two',
        page2.count === '02 / 14' && page2.title === 'CONCEPT' &&
          page2.src === data.brochureUrl(data.BROCHURE[1]) && page2.prev === false,
        JSON.stringify(page2));

      await frame.click('#bookLang');
      await wait(400);
      check(label + ': the phone language switch shows the Arabic page',
        await frame.evaluate(expected =>
          document.getElementById('singleImage').getAttribute('src') === expected &&
          document.getElementById('bookTitle').textContent === 'المفهوم' &&
          document.getElementById('bookLang').textContent === 'ENGLISH / EN',
          data.brochureUrl(data.BROCHURE_AR[1])));
      await frame.click('#bookLang');
      await wait(400);

      await frame.click('#bookNext');
      await wait(800);
      check(label + ': the phone book continues to page three',
        await frame.evaluate(() =>
          document.getElementById('bookCount').textContent === '03 / 14' &&
          document.getElementById('bookTitle').textContent === 'SITE'));

      await frame.click('#bookPrev');
      await wait(800);
      check(label + ': the phone book turns back to page two',
        await frame.evaluate(() =>
          document.getElementById('bookCount').textContent === '02 / 14' &&
          document.getElementById('bookTitle').textContent === 'CONCEPT'));

      for (let index = 0; index < 12; index++) {
        await frame.click('#bookNext');
        await wait(720);
      }
      check(label + ': the phone book reaches the back cover',
        await frame.evaluate(() =>
          document.getElementById('bookCount').textContent === '14 / 14' &&
          document.getElementById('bookTitle').textContent === 'BACK COVER' &&
          document.getElementById('bookNext').disabled));

      await frame.click('#renderDots .render-dot[data-index="4"]');
      await wait(350);
      check(label + ': phone render dot selection uses the phone thumbnail',
        await frame.evaluate(expected =>
          document.getElementById('renderCode').textContent === 'MRC-05' &&
          document.getElementById('renderStageImage').getAttribute('src') === expected,
          data.renderThumbUrl(data.RENDERS[4].id)));

      await frame.click('#renderFsButton');
      await wait(600);
      const rvPhone = await frame.evaluate(() => ({
        height: Math.round(document.getElementById('renderViewer').getBoundingClientRect().height),
        src: document.getElementById('rvImage').getAttribute('src'),
        count: document.getElementById('rvCount').textContent
      }));
      check(label + ': phone render full-screen uses the phone thumbnail',
        rvPhone.height === 900 && rvPhone.count === '05 / 14' &&
          rvPhone.src === data.renderThumbUrl(data.RENDERS[4].id));
      await frame.click('#rvClose');
      await wait(300);
      check(label + ': phone render full-screen closes',
        await frame.evaluate(() => document.getElementById('renderViewer').hidden));
    }

    check(label + ': external links are exact',
      await frame.evaluate((links) =>
        Boolean(document.querySelector('a[href="' + links.award + '"]')) &&
        Boolean(document.querySelector('a[href="' + links.project + '"]')) &&
        Boolean(document.querySelector('a[href="' + links.vimeo + '"]')), {
        award: data.LINKS.award, project: data.LINKS.project, vimeo: data.VIDEO.url
      }));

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
      brochurePages: data.BROCHURE.length,
      bookSheets: 8,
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
