import './styles/main.css';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  capabilities,
  contentCreationCards,
  marketingCapabilities,
  scaleCapabilities,
  growthPipeline,
  aiTouchpoints,
  archiveFilters,
  archiveItems,
} from './data/portfolio.js';
import { initAllAnimations } from './js/animations.js';

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let lenis;
if (!prefersReducedMotion) {
  lenis = new Lenis({
    duration: 0.6,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  });
  window.lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

function sentenceCase(str) {
  if (!str) return '';
  let t = str.trim();
  t = t.charAt(0).toUpperCase() + t.slice(1).toLowerCase();
  t = t.replace(/\bai\b/gi, 'AI');
  return t;
}

function firstMedia(item) {
  if (!item) return { type: 'image', src: '', poster: '' };
  if (item.type === 'video' && item.video) {
    return { type: 'video', src: item.video, poster: item.image || item.poster || '' };
  }
  if (item.video) {
    return { type: 'video', src: item.video, poster: item.image || item.poster || '' };
  }
  return { type: 'image', src: item.image || '', poster: item.image || '' };
}

function chapterItems() {
  const startups = (capabilities.startups || []).filter((c) =>
    ['consultancy', 'branding', 'online-presence'].includes(c.id)
  );

  const start = startups.map((cap) => {
    const hero = cap.items && cap.items[0] ? cap.items[0] : null;
    const media = firstMedia(hero);
    return {
      id: cap.id,
      title: sentenceCase(cap.title),
      tagline: cap.tagline,
      ...media,
    };
  });

  const growContent = contentCreationCards.map((card) => ({
    id: card.id,
    title: sentenceCase(card.title),
    tagline: card.tagline,
    type: card.type === 'video' && card.video ? 'video' : 'image',
    src: card.type === 'video' && card.video ? card.video : card.image,
    poster: card.image || '',
  }));

  const growMarketing = marketingCapabilities.map((cap) => ({
    id: cap.id,
    title: sentenceCase(cap.title),
    tagline: cap.tagline,
    type: cap.video ? 'video' : 'image',
    src: cap.video || cap.image,
    poster: cap.image || '',
  }));

  const scale = scaleCapabilities.map((cap) => {
    const hero = cap.items && cap.items[0] ? cap.items[0] : null;
    return {
      id: cap.id,
      title: sentenceCase(cap.title),
      tagline: cap.tagline,
      type: 'image',
      src: hero ? hero.image : '',
      poster: hero ? hero.image : '',
    };
  });

  const aiByName = Object.fromEntries(aiTouchpoints.map((tp) => [tp.name.toLowerCase(), tp]));

  return {
    start: {
      items: start,
      ai: aiByName.strategy
        ? { label: 'AI in this stage', text: aiByName.strategy.desc }
        : null,
    },
    grow: {
      items: [...growContent, ...growMarketing],
      ai: aiByName.content
        ? { label: 'AI in this stage', text: aiByName.content.desc }
        : null,
    },
    scale: {
      items: scale,
      ai: aiByName.operations
        ? { label: 'AI in this stage', text: aiByName.operations.desc }
        : null,
    },
  };
}

function mediaMarkup(item) {
  if (item.type === 'video' && item.src) {
    const poster = item.poster ? ` poster="${item.poster}"` : '';
    return `
      <video src="${item.src}"${poster} muted loop playsinline preload="metadata"></video>
      <span class="work-card__play" aria-hidden="true">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
      </span>
    `;
  }
  if (item.src) {
    return `<img src="${item.src}" alt="${item.title}" loading="lazy" />`;
  }
  return `<img src="${item.poster || '/WEBP/pf-web.jpg.webp'}" alt="${item.title}" loading="lazy" />`;
}

function renderChapters() {
  const data = chapterItems();

  document.querySelectorAll('.chapter').forEach((section) => {
    const key = section.dataset.chapter;
    const chapter = data[key];
    if (!chapter) return;

    const track = section.querySelector('[data-track]');
    const titles = section.querySelector('[data-titles]');
    const aiNote = section.querySelector('[data-ai-note]');
    const cap = section.querySelector('[data-capability]');
    if (!track || !titles) return;

    track.innerHTML = '';
    titles.innerHTML = '';

    chapter.items.forEach((item, i) => {
      const card = document.createElement('article');
      card.className = `work-card${i === 0 ? ' is-active' : ''}`;
      card.dataset.index = String(i);
      card.dataset.title = item.title;
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.setAttribute('aria-label', `View ${item.title}`);
      card.innerHTML = `
        <div class="work-card__media">${mediaMarkup(item)}</div>
        <div class="work-card__meta">
          <h3>${item.title}</h3>
          <p>${item.tagline}</p>
        </div>
      `;
      const open = () => {
        if (item.type === 'video' && item.src) openLightbox(item.src, 'video');
        else if (item.src) openLightbox(item.src, 'image');
      };
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
      track.appendChild(card);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `chapter__title-btn${i === 0 ? ' is-active' : ''}`;
      btn.dataset.index = String(i);
      btn.textContent = item.title;
      titles.appendChild(btn);
    });

    if (cap && chapter.items[0]) cap.textContent = chapter.items[0].title;

    if (aiNote && chapter.ai) {
      aiNote.innerHTML = `<span class="chapter__ai-label">${chapter.ai.label}</span>${chapter.ai.text}`;
    }
  });
}

function renderPipeline() {
  const graphic = document.getElementById('pipeline-graphic');
  if (!graphic) return;
  graphic.innerHTML = '';
  growthPipeline.forEach((step) => {
    const li = document.createElement('li');
    li.className = 'pipeline-step reveal';
    li.innerHTML = `
      <span class="pipeline-step__num">${step.step}</span>
      <h4>${step.label}</h4>
      <p>${step.tagline}</p>
    `;
    graphic.appendChild(li);
  });
}

function renderArchive() {
  const filtersEl = document.getElementById('archive-filters');
  const grid = document.getElementById('archive-grid');
  if (!filtersEl || !grid) return;

  filtersEl.innerHTML = '';
  grid.innerHTML = '';

  archiveFilters.forEach((name, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `archive__filter${i === 0 ? ' is-active' : ''}`;
    btn.textContent = name;
    btn.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
    btn.addEventListener('click', () => {
      filtersEl.querySelectorAll('.archive__filter').forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-pressed', 'true');
      applyArchiveFilter(name);
    });
    filtersEl.appendChild(btn);
  });

  archiveItems.forEach((item) => {
    const el = document.createElement('article');
    el.className = 'archive__item reveal';
    el.dataset.category = item.category;
    el.setAttribute('role', 'button');
    el.setAttribute('tabindex', '0');
    el.setAttribute('aria-label', `${item.name}, ${item.category}`);
    el.innerHTML = `
      <img src="${item.image}" alt="${item.name}" loading="lazy" />
      <div class="archive__item-meta">
        <span class="archive__item-category">${item.category}</span>
        <span class="archive__item-name">${item.name}</span>
      </div>
    `;
    const open = () => openLightbox(item.image, 'image');
    el.addEventListener('click', open);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
    grid.appendChild(el);
  });
}

function applyArchiveFilter(filter) {
  const grid = document.getElementById('archive-grid');
  const items = grid.querySelectorAll('.archive__item');
  let visible = 0;
  items.forEach((item) => {
    const show = filter === 'All' || item.dataset.category === filter;
    item.classList.toggle('is-hidden', !show);
    if (show) {
      visible += 1;
      item.classList.add('is-inview');
    }
  });

  let empty = grid.querySelector('.archive__empty');
  if (visible === 0) {
    if (!empty) {
      empty = document.createElement('p');
      empty.className = 'archive__empty';
      grid.appendChild(empty);
    }
    empty.textContent = 'No work in this category yet.';
    empty.hidden = false;
  } else if (empty) {
    empty.hidden = true;
  }
}

function openLightbox(src, type) {
  const lb = document.getElementById('lightbox');
  const content = document.getElementById('lightbox-content');
  content.innerHTML = '';
  if (type === 'video') {
    const v = document.createElement('video');
    v.src = src;
    v.controls = true;
    v.autoplay = !prefersReducedMotion;
    content.appendChild(v);
  } else {
    const img = document.createElement('img');
    img.src = src;
    img.alt = 'Portfolio work';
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
document.getElementById('lightbox').addEventListener('click', (e) => {
  if (e.target.id === 'lightbox') closeLightbox();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeLightbox();
});

function init() {
  renderChapters();
  renderPipeline();
  renderArchive();

  document.querySelectorAll('.closing__headline, .closing__sub, .closing__actions, .archive__header, .pipeline__header').forEach((el) => {
    el.classList.add('reveal');
  });

  initAllAnimations({ lenis, prefersReducedMotion });
  ScrollTrigger.refresh();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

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
