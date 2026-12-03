'use strict';

/**
 * Source data for the standalone ArchViz App page.
 *
 * Page source: Google Sites
 *   /view/hossam-alafandi/archviz-app
 *
 * The hero, nine feature screenshots and the film facade are copied from the
 * Google Sites page into assets/archviz-app/ (page-only exception). The demo
 * download and the project film keep their original destinations; the film is
 * embedded from the owner's Vimeo instead of the old Drive preview.
 */

const DEPLOYMENT_ID =
  'AKfycbzV7OufIj8Q6yLZaKxccF_ETSNJ3l76gMV_s0cvIzkPnxND7ofDwOMn35gdPO_JxlZfHA';

const PAGE_TITLE = 'ArchViz App — TODECORE Experience — Hossam Alafandi';
const PAGE_CODE = 'archviz-app';
const EMBED_HEIGHT = 3825;
const EMBED_WIDTH = '100%';
const PRODUCTION_ASSET_BASE =
  'https://cdn.jsdelivr.net/gh/hossamalafandi/behance-slideshow@main/assets/archviz-app/';
const PREVIEW_ASSET_BASE = '/assets/archviz-app/';

const HERO = {
  file: 'hero',
  alt: 'Warm timber and stone interior of the Al-Rashid Villas apartment',
  kicker: 'TODECORE EXPERIENCE / 2025',
  title: 'ARCHVIZ APP',
  tagline: 'WALK THE SPACE / BEFORE IT EXISTS',
  meta: ['UNREAL ENGINE', 'REAL-TIME', 'UI / UX', 'DEMO AVAILABLE']
};

const OVERVIEW = [
  'This project is an interactive ArchViz application developed in Unreal Engine, designed to visualize architectural spaces in real time. The app provides clients with an immersive experience, allowing them to walk through and explore a space before it is built. With a fully designed UI/UX system, the application offers intuitive and easy-to-use tools, ensuring a seamless experience without unnecessary complexity.',
  'This skill set has been a major focus of my work over the past few years, and developing this application represents a significant step forward in combining design with technology, its a powerful tool not only for my practice but also as an essential skill for architects looking to align with the latest technological advancements in the field.'
];

const SPECS = [
  { key: 'ENGINE', value: 'UNREAL ENGINE' },
  { key: 'EXPERIENCE', value: 'REAL-TIME / INTERACTIVE' },
  { key: 'INTERFACE', value: 'FULL UI / UX SYSTEM' },
  { key: 'YEAR', value: '2025' },
  { key: 'DEMO', value: 'AVAILABLE' }
];

const BUILD_NOTE = 'NOTE: This entire project was developed entirely by me through extensive research using resources such as YouTube, blogs, Google, and ChatGPT. This was due to the limited availability of assistance from online communities like Reddit, Discord, or any other platform, because of the lack of people willing to offer help on the internet.';

const FEATURES = [
  {
    id: 'main-menu',
    code: '01',
    title: 'MAIN MENU',
    text: 'The main menu provides intuitive access to the application\u2019s key sections, including Start, Gallery, Options, Controls, and Exit, alongside team information and social media links. A scrolling navigation bar enhances accessibility, while the interface automatically fades away after 20 seconds of inactivity, transforming the main menu into a cinematic, real-time preview of the architectural space. The preview can also be paused and resumed, allowing you to freeze the scene at any moment and appreciate specific viewpoints.',
    images: [{ file: 'feature-01', alt: 'TODECORE main menu over the Al-Rashid Villas fireplace scene' }]
  },
  {
    id: 'interactive-system',
    code: '02',
    title: 'INTERACTIVE SYSTEM',
    text: 'TODECORE EXPERIENCE lets you interact with furniture in real time, exploring different colors and materials to visualize multiple design options and find the perfect combination for your space.',
    images: [{ file: 'feature-02', alt: 'Teal armchairs with real-time material and color options' }]
  },
  {
    id: 'navigation',
    code: '03',
    title: 'REAL-TIME NAVIGATION SYSTEM',
    text: 'TODECORE EXPERIENCE features an interactive navigation system that helps you understand your location and orientation in real time, eliminating the need to consult floor plans.',
    images: [{ file: 'feature-03', alt: 'First-person hallway view with the live navigation map' }]
  },
  {
    id: 'measure',
    code: '04',
    title: 'MEASURE MODE',
    text: 'The interactive measurement tool lets you measure distances between any two points in real time, making it easy to check wall dimensions, cabinet sizes, furniture clearances, and other spatial measurements directly within TODECORE EXPERIENCE.',
    images: [
      { file: 'feature-04', alt: 'Measure mode showing a 57.7 cm cabinet dimension' },
      { file: 'feature-05', alt: 'Measure mode showing a 40.0 cm shelf dimension' }
    ]
  },
  {
    id: 'photo-mode',
    code: '05',
    title: 'ADVANCED PHOTO MODE',
    text: 'Advanced Photo Mode lets you capture the space in real time using professional settings to achieve the best shots. Adjust brightness, colors, camera angles, and other visual parameters to create high-quality images that showcase every detail of the design.',
    images: [{ file: 'feature-06', alt: 'Advanced Photo Mode camera controls over the fireplace' }]
  },
  {
    id: 'gallery',
    code: '06',
    title: 'IMAGE GALARY',
    text: 'While navigating through the project, users can capture photos of the space. These images are automatically saved in the Gallery tab, where users can save and revisit them later.',
    images: [{ file: 'feature-07', alt: 'Gallery screen with captured interior photographs' }]
  },
  {
    id: 'movement',
    code: '07',
    title: 'REALISTIC MOVEMENT',
    text: 'The walking mode provides smooth animations and sound effects to simulate a realistic walking experience, enhancing user immersion. Users can also utilize multiple shortcuts, such as left mouse click to zoom in and out for detailed views of materials and design elements. Additionally, a shortcut opens Camera Mode, allowing users to capture images of their newly designed space.',
    images: [{ file: 'feature-08', alt: 'Realistic walking view through the apartment hallway' }]
  },
  {
    id: 'options',
    code: '08',
    title: 'OPTIONS',
    text: 'In the Options menu, users can adjust graphics quality, resolution, and frame rate limit to optimize performance based on their system capabilities, ensuring a smooth and clean experience for everyone.',
    images: [{ file: 'feature-09', alt: 'Graphics settings menu over a blurred living room' }]
  }
];

const TOOLS = [
  { name: '3ds Max', id: 'znQK1ti' },
  { name: 'Revit', id: 'STZTRZr' },
  { name: 'AutoCAD', id: 'eusbdWx' },
  { name: 'Unreal Engine', id: 'z0G51fu' },
  { name: 'Photoshop', id: '6sW1ghq' }
];

const VIDEO = {
  vimeoId: '1245598883',
  title: 'TDExperience Vid',
  duration: '05:55',
  url: 'https://vimeo.com/1245598883'
};

const LINKS = {
  demo: 'https://todecore.systeme.io/c825b03e'
};

const COPYRIGHT_TEXT = '© 2025 HOSSAM ALAFANDI. All rights reserved.';

function assetUrl(base, name, size) {
  return base + name + '-' + size + '.jpg';
}

function toolUrl(id) {
  return 'https://i.imgur.com/' + id + '.png';
}

function vimeoEmbedUrl(vimeoId) {
  return 'https://player.vimeo.com/video/' + (vimeoId || VIDEO.vimeoId) +
    '?dnt=1&title=0&byline=0&portrait=0';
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
  SPECS,
  BUILD_NOTE,
  FEATURES,
  TOOLS,
  VIDEO,
  LINKS,
  COPYRIGHT_TEXT,
  assetUrl,
  toolUrl,
  vimeoEmbedUrl,
  embedUrl,
  embedSnippet
};
