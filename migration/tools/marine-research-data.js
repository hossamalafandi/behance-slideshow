'use strict';

/**
 * Source data for the standalone Marine Research Center page.
 *
 * Page source: Google Sites
 *   /view/hossam-alafandi/graduation
 * Brochure source: 14-page flipbook embedded on that page.
 *
 * The hero, two brief images and the master poster are copied from Google Sites
 * into assets/marine-research-center/ (page-only exception). The 14 brochure
 * pages, 14 renders and 8 sketches keep their exact Imgur URLs.
 */

const DEPLOYMENT_ID =
  'AKfycbzV7OufIj8Q6yLZaKxccF_ETSNJ3l76gMV_s0cvIzkPnxND7ofDwOMn35gdPO_JxlZfHA';

const PAGE_TITLE = 'Marine Research Center — Hossam Alafandi';
const PAGE_CODE = 'marine-research-center';
const EMBED_HEIGHT = 6550;
const EMBED_WIDTH = '100%';
const PRODUCTION_ASSET_BASE =
  'https://cdn.jsdelivr.net/gh/hossamalafandi/behance-slideshow@main/assets/marine-research-center/';
const PREVIEW_ASSET_BASE = '/assets/marine-research-center/';

const HERO = {
  file: 'hero',
  alt: 'Aerial view of the Marine Research Center on the Latakia coast',
  kicker: 'GRADUATION PROJECT / 2023–2024',
  title: 'MARINE RESEARCH CENTER',
  school: 'AL-WATANIYA PRIVATE UNIVERSITY',
  city: 'LATAKIA, SYRIA',
  coords: '35.5196° N / 35.7915° E',
  award: 'LEADING NOMINEE — DAW AWARD',
  awardNote: 'BEST GRADUATION PROJECT FOR THE BENEFIT OF SOCIETY'
};

const OVERVIEW = [
  {
    label: 'INTRODUCTION',
    text: 'In the heart of the city of Latakia, on the shores of the Mediterranean Sea, ' +
      'lies the Marine Research Center—a scientific and architectural landmark that ' +
      'embodies the spirit of innovation and sustainability. The center aims to be a ' +
      'meeting point for scientists and researchers from around the world, collaborating ' +
      'to develop innovative solutions for preserving marine resources.'
  },
  {
    label: 'REASON FOR CHOOSING THE PROJECT',
    text: 'Many buildings around the world are abandoned when they no longer meet the ' +
      'demands of the era. However, this option should be ruled out at a time when we are ' +
      'in dire need of construction. The goal is to find sustainable, eco-friendly ' +
      'solutions that bridge the gap between our past and present.'
  },
  {
    label: 'PROJECT CONCEPT',
    text: 'The city of Latakia is home to a marine research center that was built over 50 ' +
      'years ago. Over time, the building no longer met modern standards. Instead of ' +
      'abandoning it, we developed an innovative solution by preserving the old research ' +
      'building and integrating it with a new structure, creating a cohesive architectural ' +
      'mass. This design provides a modern center equipped with the latest technologies ' +
      'for researchers, including cultural spaces dedicated to all those interested in ' +
      'marine sciences, while maintaining the privacy of the research department. Using ' +
      'architectural design software, we successfully turned this concept into a realistic ' +
      'model, which can serve as a model for the development of other research centers.'
  }
];

const QUOTE = 'Instead of abandoning it, we developed an innovative solution by preserving ' +
  'the old research building and integrating it with a new structure.';

const STATS = [
  { value: '03', unit: 'HA', label: 'SITE AREA' },
  { value: '02', unit: '', label: 'MASSES' },
  { value: '07', unit: '', label: 'LEVELS' },
  { value: '01', unit: '', label: 'AQUATIC HALL' }
];

const SITE_FACTS = [
  { key: '01', text: '8 KM NORTHWEST OF LATAKIA' },
  { key: '02', text: 'ADJACENT TO BLUE BEACH RESORT' },
  { key: '03', text: 'FLAT ROCKY BEACHFRONT' }
];

const POSTER = {
  file: 'poster',
  alt: '440 by 160 cm master poster with site plan, floor plans, sections and renders',
  caption: 'PROJECT LAYOUT / 440 × 160 CM'
};

const LEVELS = [
  {
    level: '05',
    name: 'ROOF',
    note: 'The roof plane and its glass openings.',
    items: ['Roof', 'Glass openings', 'Natural light']
  },
  {
    level: '04',
    name: 'LABORATORIES & LOUNGES',
    note: 'The upper research floor.',
    items: ['4 Laboratories', '4 Lounges']
  },
  {
    level: '03',
    name: 'LABORATORIES & LOUNGES',
    note: 'The second research floor.',
    items: ['4 Laboratories', '4 Lounges']
  },
  {
    level: '02',
    name: 'RESEARCH & ADMINISTRATION',
    note: 'The research department and general administration.',
    items: ['12 Research management offices', '7 General administration offices',
      'Library', 'Electronic reading room']
  },
  {
    level: '01',
    name: 'CULTURE & LEARNING',
    note: 'The cultural section above the recreational area.',
    items: ['9 Laboratories', '2 Classrooms', 'Library', 'Electronic reading room',
      '2 Seminar rooms', 'Main auditorium']
  },
  {
    level: '00',
    name: 'PUBLIC PROGRAMME',
    note: 'The shared ground floor of the center.',
    items: ['6 Laboratories', '3 Classrooms', 'Cafeteria', 'Multipurpose hall',
      '5 Exhibition halls']
  },
  {
    level: '-1',
    name: 'MARINE WORKSHOPS',
    note: 'Service spaces and the aquatic exhibition hall.',
    items: ['8 General warehouses', '4 Workshops', 'Aquatic exhibition hall']
  }
];

const BROCHURE = [
  { id: 'kfo1Jxp', ext: 'png', title: 'COVER' },
  { id: '2P8JKHl', ext: 'png', title: 'CONCEPT' },
  { id: 'lztkfGv', ext: 'png', title: 'SITE' },
  { id: 'DJ7VQ5d', ext: 'png', title: 'SITE ELEMENTS' },
  { id: 'dcKitTU', ext: 'png', title: 'COMPOSITION / LEVELS' },
  { id: 'x2H74n3', ext: 'png', title: 'PLANS / GROUND + FIRST' },
  { id: 'nad2ULr', ext: 'png', title: 'PLANS / SECOND + BASEMENT' },
  { id: 'A8sI3Ul', ext: 'png', title: 'SECTIONS / FACADES' },
  { id: 'xAF8dOv', ext: 'png', title: 'RENDERS / COAST' },
  { id: '8xaerKs', ext: 'png', title: 'RENDERS / APPROACH' },
  { id: 'ClE76oD', ext: 'png', title: 'RENDERS / FACADE' },
  { id: '9sBSXt3', ext: 'png', title: 'CONTEXT / CITY' },
  { id: 'vhA7jeu', ext: 'png', title: 'REFERENCES' },
  { id: 'lU9aBZB', ext: 'jpeg', title: 'BACK COVER' }
];

const RENDERS = [
  { id: 'iK0HzmH', code: 'MRC-01', label: 'COASTAL APPROACH', alt: 'Aerial approach to the Marine Research Center across the Mediterranean' },
  { id: 'PGNYWBk', code: 'MRC-02', label: 'LATAKIA BAY', alt: 'Wide view of Latakia bay with the research center on the rocky shore' },
  { id: 't8Wz6t9', code: 'MRC-03', label: 'CITY EDGE', alt: 'Aerial view of the city edge meeting the Mediterranean coast' },
  { id: 'e0uCng7', code: 'MRC-04', label: 'SITE FROM THE SEA', alt: 'Aerial view of the site and the city from the sea' },
  { id: 'PE8Te7r', code: 'MRC-05', label: 'THE NEW MASS', alt: 'Aerial view of the new angular research building' },
  { id: 'q03WYNu', code: 'MRC-06', label: 'OLD + NEW', alt: 'Aerial view of the old and new research buildings integrated on the coast' },
  { id: '0rvjoub', code: 'MRC-07', label: 'ROOFSCAPE', alt: 'Aerial view of the center roofscape and courtyards' },
  { id: 'dSOCh7E', code: 'MRC-08', label: 'GLASS ENVELOPE', alt: 'Close view of the glass and colestra facade' },
  { id: 'N4MUpSp', code: 'MRC-09', label: 'THE DOME', alt: 'Aerial view of the aquatic exhibition dome at the water edge' },
  { id: '6K2O0F7', code: 'MRC-10', label: 'WATER COURT', alt: 'Aerial view of the water court and floating paths' },
  { id: 'mMNVgCb', code: 'MRC-11', label: 'FLOATING PATH', alt: 'View along the floating pedestrian pathway and boats' },
  { id: 'byrcXKH', code: 'MRC-12', label: 'THE PROMENADE', alt: 'View of the promenade and the center entrance' },
  { id: '5Nd26EJ', code: 'MRC-13', label: 'WEST FACADE', alt: 'View of the west facade and the sea' },
  { id: 'L1ewIoK', code: 'MRC-14', label: 'ENTRANCE', alt: 'View of the research center entrance from the road' }
];

const SKETCHES = [
  {
    id: '9btVQI2', ext: 'jpeg', code: 'SKETCH 01',
    text: 'First, I started by exploring several possibilities for connecting the existing ' +
      'building with the new building mass. The exhibition halls and laboratories were ' +
      'placed on either side, close to the water, to support the building’s activities.'
  },
  {
    id: 'HEWNy5d', ext: 'jpeg', code: 'SKETCH 02',
    text: 'The main auditorium is located at the center of the building’s entrance, and ' +
      'the old building has its own separate entrance, which is connected to the new building.'
  },
  {
    id: 'kUd1CgV', ext: 'jpeg', code: 'SKETCH 03',
    text: 'The previous solution was further developed to improve the ratios and ' +
      'connections between the various departments. A primary sketch for the landscape ' +
      'was also created.'
  },
  {
    id: 'krod5By', ext: 'jpeg', code: 'SKETCH 04',
    text: 'This wasn\'t a good idea. Instead, it was to think in a different way that might ' +
      'lead to a new solution, but nothing worked out. So, I decided to continue developing ' +
      'the previous.'
  },
  {
    id: 'HeX2Hzz', ext: 'png', code: 'SKETCH 05',
    text: 'Here, I moved to AutoCAD to begin creating the final sketch with the correct ' +
      'ratios and dimensions.'
  },
  {
    id: '8OoSxT6', ext: 'png', code: 'SKETCH 06',
    text: 'This step wasn’t a big leap, but it allowed for better grouping of the sections, ' +
      'providing a clearer vision for the next move.'
  },
  {
    id: 'P1DbYoe', ext: 'png', code: 'SKETCH 07',
    text: 'I began exploring the relationship between the sections, which helped in ' +
      'thinking on both the formal and functional levels.'
  },
  {
    id: '8u0RQcY', ext: 'png', code: 'SKETCH 08',
    text: 'After extensive study of the building departments and better sizing of spaces ' +
      'and sections, I arrived at this final approach.'
  }
];

const TOOLS = [
  { name: '3ds Max', id: 'znQK1ti' },
  { name: 'Revit', id: 'STZTRZr' },
  { name: 'AutoCAD', id: 'eusbdWx' },
  { name: 'Photoshop', id: '6sW1ghq' },
  { name: 'Lumion', id: '8y2GzCS' }
];

const LINKS = {
  award: 'https://www.facebook.com/share/v/1CCzwfBBsh/',
  project: 'https://sites.google.com/view/mrc-x/home'
};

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

function brochureUrl(page) {
  return 'https://i.imgur.com/' + page.id + '.' + page.ext;
}

function brochureThumbUrl(page) {
  return brochureUrl(page);
}

function sketchUrl(sketch) {
  return 'https://i.imgur.com/' + sketch.id + '.' + sketch.ext;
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
  OVERVIEW,
  QUOTE,
  STATS,
  SITE_FACTS,
  POSTER,
  LEVELS,
  BROCHURE,
  RENDERS,
  SKETCHES,
  TOOLS,
  LINKS,
  COPYRIGHT_TEXT,
  assetUrl,
  toolUrl,
  renderUrl,
  renderThumbUrl,
  brochureUrl,
  brochureThumbUrl,
  sketchUrl,
  embedUrl,
  embedSnippet
};
