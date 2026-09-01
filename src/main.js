import './styles/main.css';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  spotlightReelItems,
  brandVideoReelSlides,
  manifestoQuotes,
  capabilities,
  contentCreationCards,
  marketingCapabilities,
  scaleCapabilities,
  growthPipeline,
  aiTouchpoints,
} from './data/portfolio.js';
import { initAllAnimations } from './js/animations.js';

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let lenis;
if (!prefersReducedMotion) {
  lenis = new Lenis({ duration: 1.0, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
  window.lenis = lenis;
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
  const isReversed = index % 2 !== 0;
  const hasDetail = cap.id === 'branding';
  card.className = `featured-project-card${isReversed ? ' featured-project-card--reversed' : ''}${hasDetail ? ' has-detail' : ''}`;
  card.dataset.index = index;
  card.id = `card-${cap.id}`;

  const heroItem = cap.items && cap.items[0] ? cap.items[0] : null;
  const secondItem = cap.items && cap.items[1] ? cap.items[1] : null;
  const details = cap.details || {
    headline: cap.tagline,
    description: 'Engineering systems and visual clarity built to compound velocity and market trust.',
    video: heroItem && heroItem.type === 'video' ? heroItem.video : '/MP4/Scene-2.mp4',
    poster: secondItem ? secondItem.image : '',
    image: secondItem ? secondItem.image : (heroItem ? heroItem.image : '/WEBP/New-Elegant.png.webp'),
  };

  let mediaHtml = '';
  if (heroItem && heroItem.type === 'video') {
    mediaHtml = `<video src="${heroItem.video}" muted loop playsinline autoplay preload="metadata" poster="${secondItem ? secondItem.image : ''}"></video>`;
  } else if (heroItem) {
    mediaHtml = `<img src="${heroItem.image}" alt="${cap.title}" loading="lazy" />`;
  } else {
    mediaHtml = `<video src="/MP4/Scene-2.mp4" muted loop playsinline autoplay preload="metadata"></video>`;
  }

  let detailMediaVideoHtml = '';
  if (hasDetail) {
    if (details.video) {
      detailMediaVideoHtml = `
        <video src="${details.video}" muted loop playsinline preload="metadata" poster="${details.poster || ''}"></video>
        <div class="split-card-detail__play-indicator" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
        </div>
      `;
    } else {
      detailMediaVideoHtml = `<img src="${details.image || ''}" alt="${cap.title}" loading="lazy" />`;
    }
  }

  const detailCardHtml = hasDetail ? `
      <!-- PHASE 3: Detail Card (Slides from bottom on scroll for Branding) -->
      <div class="split-card-detail" aria-label="${cap.title} Details">
        <div class="split-card-detail__inner">
          <div class="split-card-detail__media-grid">
            <div class="split-card-detail__media-item split-card-detail__media-item--primary" role="button" tabindex="0" aria-label="Play ${cap.title} Reel">
              ${detailMediaVideoHtml}
            </div>
            ${details.image ? `
              <div class="split-card-detail__media-item split-card-detail__media-item--secondary" role="button" tabindex="0" aria-label="View ${cap.title} Asset">
                <img src="${details.image}" alt="${cap.title} Asset" loading="lazy" />
              </div>
            ` : ''}
          </div>
          <div class="split-card-detail__content">
            <h3 class="split-card-detail__headline">${details.headline}</h3>
            <p class="split-card-detail__desc">${details.description}</p>
          </div>
        </div>
      </div>
  ` : '';

  card.innerHTML = `
    <div class="featured-project-card-inner${isReversed ? ' featured-project-card-inner--reversed' : ''}">
      <!-- PHASE 1 & 2: Split Intro View -->
      <div class="split-card-intro">
        <div class="split-card-panel split-card-panel--media">
          <div class="featured-project-card-img" role="button" tabindex="0" aria-label="View ${cap.title}">
            ${mediaHtml}
          </div>
        </div>
        <div class="split-card-panel split-card-panel--text">
          <div class="featured-project-card-content">
            <div class="featured-project-card-content-main">
              <div class="featured-project-card-title">
                <h2>${cap.title}</h2>
              </div>
              <p class="featured-project-card-tagline">${cap.tagline}</p>
            </div>
          </div>
        </div>
      </div>

      ${detailCardHtml}
    </div>
  `;

  // Attach lightbox events
  const introImg = card.querySelector('.split-card-panel--media .featured-project-card-img');
  introImg?.addEventListener('click', () => {
    if (heroItem && heroItem.type === 'video') openLightbox(heroItem.video, 'video');
    else if (heroItem) openLightbox(heroItem.image, 'image');
    else openLightbox('/MP4/Scene-2.mp4', 'video');
  });

  if (hasDetail) {
    const detailPrimary = card.querySelector('.split-card-detail__media-item--primary');
    detailPrimary?.addEventListener('click', () => {
      if (details.video) openLightbox(details.video, 'video');
      else if (details.image) openLightbox(details.image, 'image');
    });

    const detailSecondary = card.querySelector('.split-card-detail__media-item--secondary');
    detailSecondary?.addEventListener('click', () => {
      if (details.image) openLightbox(details.image, 'image');
    });
  }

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

// ─── Luxury 3-Pillar Experience for Content Creation ────────
function renderContentCreationCards() {
  const container = document.getElementById('content-pillars-container') || document.getElementById('expandable-cards-container');
  if (!container) return;
  container.innerHTML = '';

  contentCreationCards.forEach((cardData, idx) => {
    const card = document.createElement('article');
    card.className = 'content-pillar-card';
    card.dataset.index = idx.toString();
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', `${cardData.title} — ${cardData.tagline}`);

    let mediaHtml = '';
    if (cardData.type === 'video' && cardData.video) {
      mediaHtml = `
        <div class="content-pillar-card__media-wrap">
          <video class="content-pillar-card__video" src="${cardData.video}" muted loop playsinline autoplay preload="metadata" poster="${cardData.image || ''}"></video>
          <div class="content-pillar-card__play-indicator" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
          </div>
        </div>
      `;
    } else {
      mediaHtml = `
        <div class="content-pillar-card__media-wrap">
          <img class="content-pillar-card__img" src="${cardData.image}" alt="${cardData.title}" loading="lazy" />
        </div>
      `;
    }

    card.innerHTML = `
      ${mediaHtml}
      <div class="content-pillar-card__body">
        <span class="content-pillar-card__category">${cardData.category}</span>
        <h3 class="content-pillar-card__title">${cardData.title}</h3>
        <p class="content-pillar-card__tagline">${cardData.tagline}</p>
      </div>
    `;

    card.addEventListener('click', () => {
      if (cardData.type === 'video' && cardData.video) {
        openLightbox(cardData.video, 'video');
      } else {
        openLightbox(cardData.image, 'image');
      }
    });

    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        card.click();
      }
    });

    container.appendChild(card);
  });
}

// ─── Marketing Stage Render ──────────────────────────────────
function renderMarketingSection() {
  const container = document.getElementById('marketing-cards-container');
  if (!container) return;
  container.innerHTML = '';

  marketingCapabilities.forEach((cap) => {
    const card = document.createElement('article');
    card.className = `marketing-card marketing-card--${cap.id}`;
    card.id = `marketing-card-${cap.id}`;

    const pillsHtml = (cap.channels || []).map((ch) => `<span class="marketing-pill">${ch}</span>`).join('');

    let mediaHtml = '';
    if (cap.video) {
      mediaHtml = `
        <video src="${cap.video}" muted loop playsinline autoplay preload="metadata" poster="${cap.image || ''}"></video>
        <div class="marketing-play-btn" aria-hidden="true"><span>▶</span></div>
      `;
    } else {
      mediaHtml = `<img src="${cap.image}" alt="${cap.title}" loading="lazy" />`;
    }

    card.innerHTML = `
      <div class="marketing-card__media-wrap" role="button" tabindex="0" aria-label="View ${cap.title}">
        <div class="marketing-card__media">
          ${mediaHtml}
        </div>
      </div>
      <div class="marketing-card__body">
        <h3 class="marketing-card__title">${cap.title}</h3>
        <p class="marketing-card__tagline">${cap.tagline}</p>
        ${pillsHtml ? `<div class="marketing-card__pills">${pillsHtml}</div>` : ''}
      </div>
    `;

    const mediaEl = card.querySelector('.marketing-card__media-wrap');
    mediaEl?.addEventListener('click', () => {
      if (cap.video) openLightbox(cap.video, 'video');
      else openLightbox(cap.image, 'image');
    });

    container.appendChild(card);
  });
}

// ─── Scale Stage Render (Minimalist & Impactful Automation & AI Engineering) ───
function renderScaleSection() {
  const container = document.getElementById('scale-cards-container');
  if (!container) return;
  container.innerHTML = '';

  const scaleData = [
    {
      id: 'automation',
      num: '01',
      title: 'AUTOMATION',
      tagline: 'Making the business work smarter.',
      desc: 'Connecting disparate tools, customer touchpoints, and business logic into seamless, self-executing systems that run 24/7 with zero human latency.',
      pills: ['Autonomous Workflows', 'CRM & ERP Sync', 'API Orchestration', 'Zero-Latency Pipeline'],
      type: 'flow',
    },
    {
      id: 'ai-engineering',
      num: '02',
      title: 'AI ENGINEERING',
      tagline: 'Building intelligence into the way businesses work.',
      desc: 'Deploying custom LLMs, autonomous agentic loops, and neural retrieval pipelines tailored to proprietary company knowledge and workflows.',
      pills: ['Custom LLM Layers', 'Agentic Loops', 'Proprietary RAG', 'Predictive Modeling'],
      type: 'neural',
    },
  ];

  scaleData.forEach((item, idx) => {
    const card = document.createElement('article');
    const isReversed = idx % 2 !== 0;
    card.className = `scale-card scale-card--${item.id}${isReversed ? ' scale-card--reversed' : ''}`;
    card.id = `scale-card-${item.id}`;

    let visualContent = '';
    if (item.type === 'flow') {
      visualContent = `
        <div class="scale-flow-stage">
          <div class="scale-flow-ambient-glow" aria-hidden="true"></div>
          
          <div class="scale-flow-pipeline">
            <!-- Node 1: Ingestion -->
            <div class="scale-flow-step scale-flow-step--1">
              <div class="scale-flow-icon-wrap">
                <span class="scale-flow-icon">⚡</span>
                <span class="scale-flow-pulse-ring"></span>
              </div>
              <div class="scale-flow-meta">
                <span class="scale-flow-name">Signal Ingest</span>
                <span class="scale-flow-sub">Web · CRM · API</span>
              </div>
            </div>

            <!-- Beam 1 -->
            <div class="scale-flow-beam">
              <div class="scale-flow-beam-line"></div>
              <div class="scale-flow-beam-pulse"></div>
            </div>

            <!-- Node 2: Logic Engine -->
            <div class="scale-flow-step scale-flow-step--2">
              <div class="scale-flow-icon-wrap scale-flow-icon-wrap--active">
                <span class="scale-flow-icon">⚙️</span>
                <span class="scale-flow-pulse-ring"></span>
              </div>
              <div class="scale-flow-meta">
                <span class="scale-flow-name">Logic Engine</span>
                <span class="scale-flow-sub">Autonomous Rules</span>
              </div>
            </div>

            <!-- Beam 2 -->
            <div class="scale-flow-beam">
              <div class="scale-flow-beam-line"></div>
              <div class="scale-flow-beam-pulse scale-flow-beam-pulse--delay"></div>
            </div>

            <!-- Node 3: Execution -->
            <div class="scale-flow-step scale-flow-step--3">
              <div class="scale-flow-icon-wrap">
                <span class="scale-flow-icon">✦</span>
                <span class="scale-flow-pulse-ring"></span>
              </div>
              <div class="scale-flow-meta">
                <span class="scale-flow-name">Auto Action</span>
                <span class="scale-flow-sub">Instant Velocity</span>
              </div>
            </div>
          </div>
        </div>
      `;
    } else {
      visualContent = `
        <div class="scale-neural-stage">
          <div class="scale-neural-ambient-glow" aria-hidden="true"></div>

          <div class="scale-neural-matrix">
            <!-- Central Synaptic Core -->
            <div class="scale-neural-core">
              <div class="scale-core-orb"></div>
              <div class="scale-core-ring scale-core-ring--1"></div>
              <div class="scale-core-ring scale-core-ring--2"></div>
            </div>

            <!-- Satellite Cognitive Nodes -->
            <div class="scale-satellite-node scale-satellite-node--tl">
              <span class="scale-satellite-dot"></span>
              <span class="scale-satellite-label">Reasoning</span>
            </div>
            <div class="scale-satellite-node scale-satellite-node--tr">
              <span class="scale-satellite-dot"></span>
              <span class="scale-satellite-label">Custom LLMs</span>
            </div>
            <div class="scale-satellite-node scale-satellite-node--bl">
              <span class="scale-satellite-dot"></span>
              <span class="scale-satellite-label">Agentic Loops</span>
            </div>
            <div class="scale-satellite-node scale-satellite-node--br">
              <span class="scale-satellite-dot"></span>
              <span class="scale-satellite-label">RAG Memory</span>
            </div>

            <!-- Synaptic connection SVG filaments -->
            <svg class="scale-synapse-lines" viewBox="0 0 300 200" preserveAspectRatio="none">
              <line x1="60" y1="45" x2="150" y2="100" class="synapse-line" />
              <line x1="240" y1="45" x2="150" y2="100" class="synapse-line" />
              <line x1="60" y1="155" x2="150" y2="100" class="synapse-line" />
              <line x1="240" y1="155" x2="150" y2="100" class="synapse-line" />
            </svg>
          </div>
        </div>
      `;
    }

    const pillsHtml = item.pills.map((pill) => `<span class="scale-pill">${pill}</span>`).join('');

    card.innerHTML = `
      <div class="scale-card__inner${isReversed ? ' scale-card__inner--reversed' : ''}">
        <div class="scale-card__text">
          <h3 class="scale-card__title">${item.title}</h3>
          <p class="scale-card__tagline">"${item.tagline}"</p>
          <p class="scale-card__desc">${item.desc}</p>
          <div class="scale-card__pills">
            ${pillsHtml}
          </div>
        </div>
        <div class="scale-card__visual">
          ${visualContent}
        </div>
      </div>
    `;

    container.appendChild(card);
  });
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
    `;

    titlesContainer.appendChild(titleBtn);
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
  const track = document.getElementById('pipeline-track');
  const dots = document.getElementById('pipeline-dots');
  if (!track || !dots) return;

  track.innerHTML = '';
  dots.innerHTML = '';

  growthPipeline.forEach((step, i) => {
    const slide = document.createElement('div');
    slide.className = 'pipeline-slide-item';
    slide.dataset.index = i.toString();
    slide.id = `pipeline-slide-${i}`;

    slide.innerHTML = `
      <article class="pipeline-card">
        <div class="pipeline-card__copy">
          <div class="pipeline-card__heading-group">
            <h3 class="pipeline-card__label">${step.label}</h3>
            <p class="pipeline-card__tagline">"${step.tagline}"</p>
          </div>

          <p class="pipeline-card__desc">${step.desc}</p>
        </div>

        <div class="pipeline-card__image" role="button" tabindex="0" aria-label="View ${step.label} preview">
          <img src="${step.image}" alt="${step.label}" loading="lazy" />
        </div>
      </article>
    `;

    slide.querySelector('.pipeline-card__image')?.addEventListener('click', () => {
      openLightbox(step.image, 'image');
    });

    track.appendChild(slide);

    const dot = document.createElement('button');
    dot.className = `pipeline-progress__dot${i === 0 ? ' is-active' : ''}`;
    dot.dataset.index = i.toString();
    dot.setAttribute('aria-label', `Go to ${step.label}`);
    dots.appendChild(dot);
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
        if (window.lenis) {
          window.lenis.scrollTo(y, { duration: 0.85 });
        } else {
          window.scrollTo({ top: y, behavior: 'smooth' });
        }
      }
    });

    pillsNav.appendChild(pill);

    // 2. Render Glassmorphic Feature Card
    const card = document.createElement('article');
    card.className = `ai-card${i === 0 ? ' is-active' : ''}`;
    card.id = tp.id;
    card.dataset.index = i.toString();

    const tagsHtml = tp.tags.map((tag) => `<span class="ai-card__tag">${tag}</span>`).join('');

    card.innerHTML = `
      <div class="ai-card__glow" aria-hidden="true"></div>
      <div class="ai-card__glass">
        <div class="ai-card__header">
          <div class="ai-card__badge">
            <span class="ai-card__icon" aria-hidden="true">${tp.icon}</span>
            <span class="ai-card__cat">${tp.name}</span>
          </div>
        </div>

        <h3 class="ai-card__headline">${tp.headline}</h3>
        <p class="ai-card__desc">${tp.desc}</p>

        <div class="ai-card__tags">
          ${tagsHtml}
        </div>

        ${tp.metricValue !== undefined ? `
        <div class="ai-card__metric-box">
          <div class="ai-card__metric-val">
            <span class="ai-card__metric-prefix">${tp.metricPrefix || ''}</span><span class="ai-card__counter" data-target="${tp.metricValue}" data-decimals="${tp.metricDecimals}">0</span><span class="ai-card__metric-suffix">${tp.metricSuffix || ''}</span>
          </div>
          <span class="ai-card__metric-label">${tp.metricLabel}</span>
        </div>
        ` : ''}
      </div>
    `;

    cardsFeed.appendChild(card);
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
  renderFeaturedCapabilities();
  renderContentCreationCards();
  renderVideoSlideStage();
  renderSpotlightSection();
  renderMarketingSection();
  renderPipeline();
  renderScaleSection();
  renderAiSection();

  initAllAnimations({ lenis, prefersReducedMotion });
  ScrollTrigger.refresh();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

// ─── Agentation Visual Feedback (Development Mode) ───────────
if (import.meta.env.DEV) {
  import('react').then((React) => {
    import('react-dom/client').then(({ createRoot }) => {
      import('agentation').then(({ Agentation }) => {
        const mountContainer = document.createElement('div');
        mountContainer.id = 'agentation-root';
        document.body.appendChild(mountContainer);
        const root = createRoot(mountContainer);
        root.render(React.createElement(Agentation, { endpoint: 'http://localhost:4747' }));
      });
    });
  });
}
