'use strict';

/**
 * Source data for the standalone Residentia Neighborhood in Hama page.
 *
 * Page source: Google Sites
 *   /view/hossam-alafandi/collage/residentia-neighborhood-in-hama-1
 *
 * The hero and the four master-plan sheets are Google Sites images, so they are
 * copied into assets/residentia-neighborhood/ (page-only exception, see
 * IMAGE_HOSTING_POLICY.md). The twelve aerial renders keep their exact Imgur
 * URLs.
 */

const DEPLOYMENT_ID =
  'AKfycbzV7OufIj8Q6yLZaKxccF_ETSNJ3l76gMV_s0cvIzkPnxND7ofDwOMn35gdPO_JxlZfHA';

const PAGE_TITLE = 'Residentia Neighborhood In Hama 1 — Hossam Alafandi';
const PAGE_CODE = 'residentia-neighborhood-in-hama-1';
const EMBED_HEIGHT = 4100;
const EMBED_WIDTH = '100%';
const PRODUCTION_ASSET_BASE =
  'https://cdn.jsdelivr.net/gh/hossamalafandi/behance-slideshow@main/assets/residentia-neighborhood/';
const PREVIEW_ASSET_BASE = '/assets/residentia-neighborhood/';

const HERO = {
  file: 'hero',
  alt: 'Aerial view of the Residentia neighborhood with its central park and boulevard',
  kicker: 'ACADEMIC PROJECT / URBAN PLANNING',
  title: 'RESIDENTIA',
  subtitle: 'NEIGHBOURHOOD IN HAMA 1',
  school: 'AL-WATANIYA PRIVATE UNIVERSITY',
  city: 'HAMA, SYRIA',
  semester: '3RD YEAR, SECOND SEMESTER',
  year: '- 2022 -',
  coords: '35.1318° N / 36.7578° E'
};

const OVERVIEW_TEXT = [
  'The project involves the complete planning of a residential neighborhood covering an ' +
    'area of 87 hectares, accommodating approximately 2,400 residents, divided into 7 ' +
    'diverse blocks to meet the needs of all income groups: low, middle, upper-middle, ' +
    'and high. The neighborhood is designed to integrate residential, service, and ' +
    'recreational functions, featuring a neighborhood center, an investment tower, and ' +
    'a main boulevard running through the center to provide a recreational space and a ' +
    'public promenade for residents.',
  'The urban plan emphasizes a balance between open spaces, residential buildings, and ' +
    'service facilities, aiming to create a fully integrated neighborhood in terms of ' +
    'functionality, circulation, and environmental quality, while incorporating ' +
    'distinctive elements that give the community a contemporary identity and enhance ' +
    'residential comfort.'
];

const STATS = [
  { value: '87', unit: 'HA', label: 'SITE AREA' },
  { value: '2,400', unit: '', label: 'RESIDENTS' },
  { value: '07', unit: '', label: 'BLOCKS' },
  { value: '04', unit: '', label: 'INCOME GROUPS' }
];

const PROGRAM = [
  {
    key: 'residential',
    name: 'RESIDENTIAL',
    note: 'Seven blocks for low, middle, upper-middle and high income groups.'
  },
  {
    key: 'services',
    name: 'SERVICES',
    note: 'A neighbourhood centre, an investment tower and service facilities.'
  },
  {
    key: 'recreation',
    name: 'RECREATION',
    note: 'Open spaces, parks and the public promenade along the main boulevard.'
  },
  {
    key: 'circulation',
    name: 'CIRCULATION',
    note: 'A central boulevard connecting the blocks and the neighbourhood.'
  }
];

const BOARDS = [
  {
    file: 'board-1',
    plate: 'SHEET 01',
    title: 'LAND USE & DATA',
    meta: 'ZONING · AREA SCHEDULE · CHARTS',
    alt: 'Master-plan sheet one: land-use plan, project data, area schedule, pie chart and road network'
  },
  {
    file: 'board-2',
    plate: 'SHEET 02',
    title: 'BLOCKS & MODELS',
    meta: 'MASTER PLAN · MODELS · UNIT PLANS',
    alt: 'Master-plan sheet two: block master plan, aerial models, unit plans and sections'
  },
  {
    file: 'board-3',
    plate: 'SHEET 03',
    title: 'BLOCKS & MODELS',
    meta: 'SITE PLAN · MODELS · UNIT PLANS',
    alt: 'Master-plan sheet three: site plan, aerial models, unit plans and building sections'
  },
  {
    file: 'board-4',
    plate: 'SHEET 04',
    title: 'BLOCKS & MODELS',
    meta: 'SITE PLAN · MODELS · UNIT PLANS',
    alt: 'Master-plan sheet four: site plan, aerial models, unit plans and building sections'
  }
];

const RENDERS = [
  { id: 'ddBKECe', code: 'AER-01', alt: 'Aerial view of the neighbourhood with the central park and curved residential blocks' },
  { id: 't4km4HL', code: 'AER-02', alt: 'Aerial view of a residential block with courtyard gardens and a water feature' },
  { id: 'hGGCAME', code: 'AER-03', alt: 'Aerial view of high-rise blocks around a shared green courtyard' },
  { id: 'JVU2V8G', code: 'AER-04', alt: 'Aerial view of a residential block with a circular plaza and parking court' },
  { id: '8Rx4bPh', code: 'AER-05', alt: 'Aerial view of perimeter housing around a central landscaped park' },
  { id: 'u8NKumm', code: 'AER-06', alt: 'Aerial view of a compact residential block with towers and a pool' },
  { id: 'FJwezhf', code: 'AER-07', alt: 'Aerial view of a residential block with perimeter buildings and green courtyards' },
  { id: 'dr645HW', code: 'AER-08', alt: 'Aerial view of a residential block with a diagonal pedestrian spine' },
  { id: 'QjgKI79', code: 'AER-09', alt: 'Aerial view of a residential block around a long central garden' },
  { id: 'QUh6i2u', code: 'AER-10', alt: 'Aerial view of a residential block with a curved boulevard and planted edges' },
  { id: 'pBBJKSP', code: 'AER-11', alt: 'Aerial view of a residential block with towers set in a green landscape' },
  { id: 'K9S0cB6', code: 'AER-12', alt: 'Aerial view of a residential block with a central plaza and tree-lined streets' }
];

const TOOLS = [
  { name: '3ds Max', id: 'znQK1ti' },
  { name: 'AutoCAD', id: 'eusbdWx' },
  { name: 'Photoshop', id: '6sW1ghq' },
  { name: 'Lumion', id: '8y2GzCS' }
];

const COPYRIGHT_TEXT = '© 2025 HOSSAM ALAFANDI. All rights reserved.';

function assetUrl(base, name, size) {
  return base + name + '-' + size + '.jpg';
}

function toolUrl(id) {
  return 'https://i.imgur.com/' + id + '.png';
}

function renderUrl(id) {
  return 'https://i.imgur.com/' + id + '.jpeg';
}

function renderThumbUrl(id) {
  return 'https://i.imgur.com/' + id + 'h.jpg';
}

function embedUrl(deploymentId) {
  return 'https://script.google.com/macros/s/' +
    (deploymentId || DEPLOYMENT_ID) + '/exec?page=' + PAGE_CODE;
}

function embedSnippet(deploymentId) {
  return [
    '<iframe',
    '  src="' + embedUrl(deploymentId) + '"',
    '  width="' + EMBED_WIDTH + '"',
    '  height="' + EMBED_HEIGHT + '"',
    '  style="border:0;overflow:hidden"',
    '  loading="lazy"',
    '  allowfullscreen',
    '  allow="autoplay; fullscreen; picture-in-picture; encrypted-media">',
    '</iframe>'
  ].join('\n');
}

module.exports = {
  DEPLOYMENT_ID,
  PAGE_TITLE,
  PAGE_CODE,
  EMBED_HEIGHT,
  EMBED_WIDTH,
  PRODUCTION_ASSET_BASE,
  PREVIEW_ASSET_BASE,
  HERO,
  OVERVIEW_TEXT,
  STATS,
  PROGRAM,
  BOARDS,
  RENDERS,
  TOOLS,
  COPYRIGHT_TEXT,
  assetUrl,
  toolUrl,
  renderUrl,
  renderThumbUrl,
  embedUrl,
  embedSnippet
};
