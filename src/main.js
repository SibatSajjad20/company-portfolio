import './styles/main.css';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  heroShowcaseItems,
  heroClientLogos,
  spotlightReelItems,
  brandVideoReelSlides,
  stages,
  manifestoQuotes,
  capabilities,
  growthPipeline,
  aiTouchpoints,
  archiveFilters,
  archiveItems,
} from './data/portfolio.js';
import { initAllAnimations } from './js/animations.js';

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let lenis;
if (!prefersReducedMotion) {
  lenis = new Lenis({ duration: 1.2, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

// ─── Split text helpers ───────────────────────────────────────
function splitChars(el) {
  const text = el.textContent;
  el.innerHTML = text.split('').map((c) => `<span class="char">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
}

function splitWords(el) {
  const text = el.textContent;
  el.innerHTML = text.split(' ').map((w) => `<span class="word">${w}</span>`).join(' ');
}

// ─── Filter.im Hero Client Logos Marquee ──────────────────────
function renderHeroLogos() {
  const track = document.getElementById('hero-logos-track') || document.getElementById('hero-logos-cloud');
  if (!track) return;
  track.innerHTML = '';
  // Repeat logos 3x for seamless infinite marquee loop
  const repeatedLogos = [...heroClientLogos, ...heroClientLogos, ...heroClientLogos];
  repeatedLogos.forEach((logo) => {
    const pill = document.createElement('div');
    pill.className = 'hero-logo-pill';
    pill.setAttribute('title', logo.name);
    pill.innerHTML = `<img src="${logo.svg}" alt="${logo.name}" loading="eager" />`;
    track.appendChild(pill);
  });
}

// ─── DOM Builders ────────────────────────────────────────────
function buildShowcaseItem(item) {
  const el = document.createElement('div');
  el.className = 'showcase__item';
  el.setAttribute('role', 'button');
  el.setAttribute('tabindex', '0');
  el.setAttribute('aria-label', `View ${item.name}`);

  if (item.type === 'video') {
    const video = document.createElement('video');
    video.src = item.video;
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.setAttribute('preload', 'metadata');
    el.appendChild(video);
    el.addEventListener('mouseenter', () => video.play().catch(() => {}));
    el.addEventListener('mouseleave', () => { video.pause(); video.currentTime = 0; });
    el.addEventListener('click', () => openLightbox(item.video, 'video'));
  } else {
    const img = document.createElement('img');
    img.src = item.image;
    img.alt = item.name;
    img.loading = 'lazy';
    el.appendChild(img);
    el.addEventListener('click', () => openLightbox(item.image, 'image'));
  }

  return el;
}

// ─── Filter.im Style Featured Project Cards (Sticky Stacking) ──
function buildFeaturedProjectCard(cap, index, total) {
  const card = document.createElement('div');
  card.className = 'featured-project-card';
  card.dataset.index = index;
  card.id = `card-${cap.id}`;

  const heroItem = cap.items && cap.items[0] ? cap.items[0] : null;
  const secondItem = cap.items && cap.items[1] ? cap.items[1] : null;

  let mediaHtml = '';
  if (heroItem && heroItem.type === 'video') {
    mediaHtml = `<video src="${heroItem.video}" muted loop playsinline autoplay preload="metadata" poster="${secondItem ? secondItem.image : ''}"></video>`;
  } else if (heroItem) {
    mediaHtml = `<img src="${heroItem.image}" alt="${cap.title}" loading="lazy" />`;
  } else {
    mediaHtml = `<video src="/MP4/Scene-2.mp4" muted loop playsinline autoplay preload="metadata"></video>`;
  }

  card.innerHTML = `
    <div class="featured-project-card-inner">
      <div class="featured-project-card-content">
        <div class="featured-project-card-info">
          ${cap.manifestoCallout ? `<span class="featured-project-card-quote">"${cap.manifestoCallout}"</span>` : ''}
        </div>
        <div class="featured-project-card-content-main">
          <div class="featured-project-card-title">
            <h2>${cap.title}</h2>
          </div>
          <p class="featured-project-card-tagline">${cap.tagline}</p>
          <div class="featured-project-card-description">
            <p>${cap.subtext || 'Crystallizing market positioning, identity systems, and high-converting touchpoints that turn early ideas into undeniable authority.'}</p>
          </div>
        </div>
      </div>
      <div class="featured-project-card-img" role="button" tabindex="0" aria-label="View ${cap.title}">
        ${mediaHtml}
      </div>
    </div>
  `;

  const imgWrap = card.querySelector('.featured-project-card-img');
  imgWrap?.addEventListener('click', () => {
    if (heroItem && heroItem.type === 'video') openLightbox(heroItem.video, 'video');
    else if (heroItem) openLightbox(heroItem.image, 'image');
    else openLightbox('/MP4/Scene-2.mp4', 'video');
  });

  return card;
}

function renderFeaturedCapabilities() {
  const wrapper = document.getElementById('featured-capabilities');
  const caps = capabilities.startups;
  if (!wrapper) return;

  wrapper.innerHTML = '';
  caps.forEach((cap, i) => {
    wrapper.appendChild(buildFeaturedProjectCard(cap, i, caps.length));
  });
}

function buildGrowingEditorialCard(cap, index) {
  const card = document.createElement('article');
  const isReversed = index % 2 !== 0; // Card 1 (0): Text Left, Images Right; Card 2 (1): Images Left, Text Right
  card.className = `growing-card${isReversed ? ' growing-card--reversed' : ''}`;
  card.id = `growing-card-${cap.id}`;
  card.dataset.cardId = cap.id;

  const tagsHtml = (cap.tags || []).map((t) => `<span class="growing-card__tag">${t}</span>`).join('');

  const layersHtml = (cap.items || []).slice(0, 3).map((item, i) => `
    <div class="growing-card__parallax-layer growing-card__parallax-layer--${i + 1}" data-speed="${i === 0 ? '-32' : i === 1 ? '38' : '-20'}">
      <div class="growing-card__fan-item growing-card__fan-item--${i + 1}">
        <img src="${item.image}" alt="${item.name}" loading="lazy" class="growing-card__img" />
        <div class="growing-card__img-glass-bar">
          <span class="growing-card__img-label">${item.name}</span>
        </div>
      </div>
    </div>
  `).join('');

  card.innerHTML = `
    <div class="growing-card__glow" aria-hidden="true"></div>
    <div class="growing-card__text">
      ${cap.eyebrow ? `<span class="type-eyebrow growing-card__eyebrow">${cap.eyebrow}</span>` : ''}
      <h3 class="growing-card__title">${cap.title}</h3>
      <p class="growing-card__tagline">${cap.tagline}</p>
      ${cap.subtext ? `<p class="growing-card__desc">${cap.subtext}</p>` : ''}
      ${tagsHtml ? `<div class="growing-card__tags">${tagsHtml}</div>` : ''}
    </div>
    <div class="growing-card__media-stage">
      <div class="growing-card__fan-wrapper">
        ${layersHtml}
      </div>
    </div>
  `;

  return card;
}

function buildScalePillarCard(cap, index) {
  const card = document.createElement('article');
  card.className = 'scale-card-pillar';
  card.innerHTML = `
    <div class="scale-card-pillar__header">
      <h3 class="scale-card-pillar__title">${cap.title}</h3>
      <p class="scale-card-pillar__tagline">${cap.tagline}</p>
    </div>
    <div class="showcase${cap.items.length >= 4 ? ' showcase--3' : ''}"></div>
  `;
  const showcase = card.querySelector('.showcase');
  cap.items.forEach((item) => showcase.appendChild(buildShowcaseItem(item)));
  return card;
}

// ─── Cinematic Reel Showcase (Full-Bleed Sticky Scroll) ───────
function renderSpotlightSection() {
  const mediaContainer = document.getElementById('cinematic-reel-media');
  const titlesContainer = document.getElementById('cinematic-reel-titles');
  if (!mediaContainer || !titlesContainer) return;

  mediaContainer.innerHTML = '';
  titlesContainer.innerHTML = '';

  spotlightReelItems.forEach((item, i) => {
    // 1. Full-Bleed Media Item
    const mediaEl = document.createElement('div');
    mediaEl.className = `cinematic-reel__media-item${i === 0 ? ' is-active' : ''}`;
    mediaEl.dataset.index = i.toString();

    if (item.video) {
      const vid = document.createElement('video');
      vid.src = item.video;
      vid.muted = true;
      vid.loop = true;
      vid.playsInline = true;
      vid.preload = 'metadata';
      if (item.poster) vid.poster = item.poster;
      if (i === 0) vid.play().catch(() => {});
      mediaEl.appendChild(vid);
    } else {
      const img = document.createElement('img');
      img.src = item.image;
      img.alt = item.name;
      img.loading = 'lazy';
      mediaEl.appendChild(img);
    }

    const overlay = document.createElement('div');
    overlay.className = 'cinematic-reel__media-vignette';
    mediaEl.appendChild(overlay);

    mediaContainer.appendChild(mediaEl);

    // 2. Giant Stacked Project Title
    const titleBtn = document.createElement('button');
    titleBtn.className = `cinematic-reel__title-item${i === 0 ? ' is-active' : ''}`;
    titleBtn.dataset.index = i.toString();
    titleBtn.setAttribute('aria-label', `Select ${item.name} project`);
    titleBtn.innerHTML = `
      <span class="cinematic-reel__title-name">${item.name}</span>
      <span class="cinematic-reel__title-tag">${item.subtitle}</span>
    `;

    titlesContainer.appendChild(titleBtn);
  });
}


// ─── Where are you in the journey? — Horizontal Progress Stepper ────
export function selectJourneyStep(index) {
  const steps = document.querySelectorAll('.journey-open-step');
  const nodes = document.querySelectorAll('.journey-node');
  const fill = document.getElementById('journey-stepper-fill');
  const total = stages.length;

  steps.forEach((step, i) => {
    const isActive = i === index;
    step.classList.toggle('is-active', isActive);
    if (isActive) {
      gsap.fromTo(step.querySelectorAll('.journey-step-num-big, .journey-step-badge, .journey-step-title, .journey-step-tagline, .journey-step-metric, .journey-open-step__right'), {
        y: 20, opacity: 0,
      }, {
        y: 0, opacity: 1, stagger: 0.06, duration: 0.45, ease: 'power2.out',
      });
    }
  });

  nodes.forEach((node, i) => {
    node.classList.toggle('is-active', i === index);
    node.classList.toggle('is-completed', i < index);
    node.setAttribute('aria-selected', i === index ? 'true' : 'false');
  });

  if (fill && total > 1) {
    fill.style.transform = `scaleX(${index / (total - 1)})`;
  }
}

function renderJourneySteps() {
  const nodesContainer = document.getElementById('journey-stepper-nav');
  const grid = document.getElementById('journey-steps-grid');
  if (!nodesContainer || !grid) return;

  nodesContainer.innerHTML = '';
  grid.innerHTML = '';

  stages.forEach((stage, i) => {
    // Horizontal Milestone Node
    const node = document.createElement('button');
    node.className = `journey-node${i === 0 ? ' is-active' : ''}`;
    node.dataset.index = i;
    node.setAttribute('role', 'tab');
    node.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
    node.setAttribute('aria-label', `${stage.stepNumber}: ${stage.subtitle}`);
    node.innerHTML = `
      <div class="journey-node__circle">
        <span>${stage.number}</span>
      </div>
      <span class="journey-node__label">${stage.stepNumber}</span>
    `;
    node.addEventListener('click', () => selectJourneyStep(i));
    nodesContainer.appendChild(node);

    // Open Step Layout (No Boxed Card)
    const step = document.createElement('div');
    step.className = `journey-open-step${i === 0 ? ' is-active' : ''}`;
    step.dataset.index = i;
    step.dataset.stage = stage.id;
    step.innerHTML = `
      <div class="journey-open-step__left">
        <span class="journey-step-num-big">${stage.stepNumber}</span>
        <h3 class="journey-step-title">${stage.title} — <span class="accent">${stage.subtitle}</span></h3>
        <p class="journey-step-tagline">"${stage.tagline}"</p>
        <div class="journey-step-metric">
          <strong>${stage.metrics}</strong>
          <span>${stage.metricsLabel}</span>
        </div>
      </div>
      <div class="journey-open-step__right">
        <p class="journey-step-narrative">${stage.narrative}</p>
        <div class="journey-step-deliverables">
          <span class="journey-deliverables-label">Strategic Deliverables &amp; Focus</span>
          <div class="journey-pills">
            ${stage.focusPoints.map((point) => `<span class="journey-pill">${point}</span>`).join('')}
          </div>
        </div>
        <button class="journey-step-cta" data-target="${stage.target}" aria-label="${stage.ctaText}">
          <span>${stage.ctaText}</span>
          <span class="arrow">→</span>
        </button>
      </div>
    `;

    step.querySelector('.journey-step-cta')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const target = document.querySelector(stage.target);
      if (target) {
        if (lenis) lenis.scrollTo(target, { offset: 0 });
        else target.scrollIntoView({ behavior: 'smooth' });
      }
    });

    grid.appendChild(step);
  });
}

function renderStartupsTrack() {
  const wrapper = document.getElementById('stack-startups');
  const caps = capabilities.startups;
  if (!wrapper) return;

  wrapper.innerHTML = '';
  caps.forEach((cap, i) => {
    wrapper.appendChild(buildStackPanel(cap, i, caps.length));
  });
}

function renderGrowingSection() {
  const container = document.getElementById('growing-cards-container');
  if (!container) return;
  container.innerHTML = '';
  const caps = capabilities.growing.filter((c) => c.id !== 'video-production');
  caps.forEach((cap, i) => container.appendChild(buildGrowingEditorialCard(cap, i)));
}

function renderVideoSlideStage() {
  const track = document.getElementById('video-slide-track');
  if (!track) return;
  track.innerHTML = '';

  brandVideoReelSlides.forEach((slide, i) => {
    const item = document.createElement('div');
    item.className = 'video-slide-item';
    item.dataset.index = i;
    item.id = `video-slide-${i}`;

    item.innerHTML = `
      <div class="video-slide-item-inner">
        <video class="video-slide-media" src="${slide.video}" poster="${slide.poster}" muted loop playsinline preload="metadata"></video>
        <div class="video-slide-overlay">
          <div class="video-slide-meta">
            <h4 class="video-slide-meta-title">${slide.title}</h4>
            <p class="video-slide-meta-desc">${slide.desc}</p>
          </div>
          <div class="video-slide-counter">${slide.num}</div>
        </div>
      </div>
    `;

    item.addEventListener('click', () => openLightbox(slide.video, 'video'));
    track.appendChild(item);
  });
}

function renderPipeline() {
  const content = document.getElementById('pipeline-content');
  const dots = document.getElementById('pipeline-dots');

  growthPipeline.forEach((step, i) => {
    const card = document.createElement('article');
    card.className = 'pipeline-card';
    card.dataset.index = i;
    card.innerHTML = `
      <div class="pipeline-card__copy">
        <p class="pipeline-card__num">0${i + 1}</p>
        <h3 class="pipeline-card__label">${step.label}</h3>
        <p class="pipeline-card__desc">${step.desc}</p>
      </div>
      <div class="pipeline-card__image">
        <img src="${step.image}" alt="${step.label}" loading="lazy" />
      </div>
    `;
    content.appendChild(card);

    const dot = document.createElement('button');
    dot.className = 'pipeline-progress__dot';
    dot.dataset.index = i;
    dot.setAttribute('aria-label', step.label);
    dots.appendChild(dot);
  });

  if (dots.firstChild) dots.firstChild.classList.add('is-active');

  initPipelineScroll();
}

function initPipelineScroll() {
  const scrollWrap = document.getElementById('pipeline-scroll');
  const cards = document.querySelectorAll('.pipeline-card');
  const dots = document.querySelectorAll('.pipeline-progress__dot');
  if (!scrollWrap || !cards.length) return;

  function updateActiveDot() {
    const scrollLeft = scrollWrap.scrollLeft;
    const center = scrollLeft + scrollWrap.clientWidth / 2;
    let activeIdx = 0;
    let minDist = Infinity;

    cards.forEach((card, i) => {
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const dist = Math.abs(center - cardCenter);
      if (dist < minDist) {
        minDist = dist;
        activeIdx = i;
      }
    });

    dots.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === activeIdx);
      dot.classList.toggle('is-complete', i < activeIdx);
    });
  }

  scrollWrap.addEventListener('scroll', updateActiveDot, { passive: true });
  updateActiveDot();

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      const card = cards[i];
      if (!card) return;
      scrollWrap.scrollTo({
        left: card.offsetLeft - parseFloat(getComputedStyle(scrollWrap).paddingLeft || 0),
        behavior: 'smooth',
      });
    });
  });

  let isDown = false;
  let startX = 0;
  let scrollLeft = 0;

  scrollWrap.addEventListener('mousedown', (e) => {
    isDown = true;
    scrollWrap.classList.add('is-dragging');
    startX = e.pageX - scrollWrap.offsetLeft;
    scrollLeft = scrollWrap.scrollLeft;
  });
  scrollWrap.addEventListener('mouseleave', () => {
    isDown = false;
    scrollWrap.classList.remove('is-dragging');
  });
  scrollWrap.addEventListener('mouseup', () => {
    isDown = false;
    scrollWrap.classList.remove('is-dragging');
  });
  scrollWrap.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - scrollWrap.offsetLeft;
    scrollWrap.scrollLeft = scrollLeft - (x - startX) * 1.5;
  });

  scrollWrap.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
    scrollWrap.scrollLeft += e.deltaY;
    e.preventDefault();
  }, { passive: false });
}

function renderScaleSection() {
  const container = document.getElementById('scale-cards-container');
  if (!container) return;
  container.innerHTML = '';
  capabilities.established.forEach((cap, i) => {
    container.appendChild(buildScalePillarCard(cap, i));
  });
}

function renderAiSection() {
  const pillsNav = document.getElementById('ai-pills-nav');
  const cardsFeed = document.getElementById('ai-cards-feed');
  if (!pillsNav || !cardsFeed) return;

  pillsNav.innerHTML = '';
  cardsFeed.innerHTML = '';

  aiTouchpoints.forEach((tp, i) => {
    // 1. Render Sticky Nav Pill
    const pill = document.createElement('button');
    pill.className = `ai-nav-pill${i === 0 ? ' is-active' : ''}`;
    pill.id = `ai-pill-${tp.id}`;
    pill.dataset.targetId = tp.id;
    pill.dataset.index = i.toString();
    pill.innerHTML = `
      <span class="ai-nav-pill__icon" aria-hidden="true">${tp.icon}</span>
      <span>${tp.name}</span>
    `;

    pill.addEventListener('click', () => {
      const targetCard = document.getElementById(tp.id);
      if (targetCard) {
        const yOffset = -window.innerHeight * 0.18;
        const y = targetCard.getBoundingClientRect().top + window.pageYOffset + yOffset;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    });

    pillsNav.appendChild(pill);

    // 2. Render Glassmorphic Feature Card
    const card = document.createElement('article');
    card.className = `ai-card${i === 0 ? ' is-active' : ''}`;
    card.id = tp.id;
    card.dataset.index = i.toString();

    const tagsHtml = tp.tags.map((tag) => `<span class="ai-card__tag">${tag}</span>`).join('');
    const stepNum = (i + 1).toString().padStart(2, '0');

    card.innerHTML = `
      <div class="ai-card__glow" aria-hidden="true"></div>
      <div class="ai-card__glass">
        <div class="ai-card__header">
          <div class="ai-card__badge">
            <span class="ai-card__icon" aria-hidden="true">${tp.icon}</span>
            <span class="ai-card__cat">${tp.name}</span>
          </div>
          <span class="ai-card__step-num">${stepNum} / 08</span>
        </div>

        <h3 class="ai-card__headline">${tp.headline}</h3>
        <p class="ai-card__desc">${tp.desc}</p>

        <div class="ai-card__tags">
          ${tagsHtml}
        </div>

        <div class="ai-card__metric-box">
          <div class="ai-card__metric-val">
            <span class="ai-card__metric-prefix">${tp.metricPrefix || ''}</span><span class="ai-card__counter" data-target="${tp.metricValue}" data-decimals="${tp.metricDecimals}">0</span><span class="ai-card__metric-suffix">${tp.metricSuffix || ''}</span>
          </div>
          <span class="ai-card__metric-label">${tp.metricLabel}</span>
        </div>
      </div>
    `;

    cardsFeed.appendChild(card);
  });
}

function renderArchive() {
  const filters = document.getElementById('archive-filters');
  archiveFilters.forEach((f) => {
    const btn = document.createElement('button');
    btn.className = 'archive__filter' + (f === 'All' ? ' is-active' : '');
    btn.textContent = f;
    btn.addEventListener('click', () => {
      filters.querySelectorAll('.archive__filter').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      document.querySelectorAll('.archive__item').forEach((item) => {
        item.classList.toggle('is-hidden', f !== 'All' && item.dataset.category !== f);
      });
    });
    filters.appendChild(btn);
  });

  const grid = document.getElementById('archive-grid');
  archiveItems.forEach((item) => {
    const el = document.createElement('div');
    el.className = 'archive__item';
    el.dataset.category = item.category;
    el.innerHTML = `
      <div class="archive__item-img">
        <img src="${item.image}" alt="${item.name}" loading="lazy" />
      </div>
      <div class="archive__item-meta">
        <span class="archive__item-category">${item.category}</span>
        <h4 class="archive__item-name">${item.name}</h4>
      </div>
    `;
    el.addEventListener('click', () => openLightbox(item.image, 'image'));
    grid.appendChild(el);
  });
}

function openLightbox(src, type) {
  const lb = document.getElementById('lightbox');
  const content = document.getElementById('lightbox-content');
  content.innerHTML = '';
  if (type === 'video') {
    const v = document.createElement('video');
    v.src = src; v.controls = true; v.autoplay = true;
    content.appendChild(v);
  } else {
    const img = document.createElement('img');
    img.src = src; img.alt = 'Portfolio work';
    content.appendChild(img);
  }
  lb.classList.add('is-open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  document.getElementById('lightbox').classList.remove('is-open');
  document.getElementById('lightbox-content').innerHTML = '';
  document.body.style.overflow = '';
}

document.getElementById('lightbox-close').addEventListener('click', closeLightbox);
document.getElementById('lightbox').addEventListener('click', (e) => { if (e.target.id === 'lightbox') closeLightbox(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLightbox(); });

// ─── Init ────────────────────────────────────────────────────
function init() {
  renderHeroLogos();
  renderJourneySteps();
  renderFeaturedCapabilities();
  renderGrowingSection();
  renderVideoSlideStage();
  renderPipeline();
  renderSpotlightSection();
  renderAiSection();

  initAllAnimations({ lenis, prefersReducedMotion });
  ScrollTrigger.refresh();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
