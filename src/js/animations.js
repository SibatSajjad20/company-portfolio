import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const HEADER_OFFSET = () => {
  const header = document.getElementById('site-header');
  return (header ? header.offsetHeight : 56) + 3;
};

/**
 * Pixel scroll target. Uses pin start when the destination is a pinned chapter
 * so hash/jump lands at the beginning of the work, not mid-scrub.
 */
export function getExactScrollTop(target) {
  if (typeof target === 'number') return target;
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  if (!el) return 0;

  const allST = ScrollTrigger.getAll();
  const pinRoot = el.classList?.contains('chapter') ? el.querySelector('.chapter__pin') : el;
  const pinnedST = allST.find(
    (st) => st.pin && (st.trigger === pinRoot || st.pin === pinRoot || st.trigger === el || st.pin === el)
  );
  if (pinnedST && typeof pinnedST.start === 'number') {
    return pinnedST.start;
  }

  const spacer = el.closest?.('.pin-spacer');
  if (spacer) {
    const spacerST = allST.find((st) => st.spacer === spacer);
    if (spacerST && typeof spacerST.start === 'number') return spacerST.start;
  }

  const rect = el.getBoundingClientRect();
  return rect.top + (window.pageYOffset || document.documentElement.scrollTop || 0) - HEADER_OFFSET();
}

export function navigateSmooth(target, lenisInstance, options = {}) {
  const targetY = Math.max(0, getExactScrollTop(target));
  const l = lenisInstance || window.lenis;
  const duration = options.duration !== undefined ? options.duration : 0.6;

  if (l) {
    l.scrollTo(targetY, {
      duration: options.immediate ? 0 : duration,
      immediate: Boolean(options.immediate),
      lock: false,
      force: true,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });
  } else {
    window.scrollTo({ top: targetY, behavior: options.immediate ? 'auto' : 'smooth' });
  }
}

export function initAllAnimations({ lenis, prefersReducedMotion }) {
  ScrollTrigger.config({ limitCallbacks: true, syncInterval: 100 });

  initNav(lenis);
  initPresenceReveals();
  initScrollProgress(prefersReducedMotion);
  initVideoViewportCulling(prefersReducedMotion);
  bindTitleClicks();
  initMobileStripSync();

  if (prefersReducedMotion) {
    document.querySelectorAll('.reveal, .work-card, .chapter__title-btn, .pipeline-step, .archive__item').forEach((el) => {
      el.classList.add('is-inview');
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
    document.querySelectorAll('video').forEach((v) => {
      v.pause();
      v.removeAttribute('autoplay');
      v.preload = 'none';
    });
    jumpToHash(lenis, true);
    return;
  }

  initHeroEntrance();
  initChapterPins();
  jumpToHash(lenis, false);

  ScrollTrigger.addEventListener('refresh', () => {
    showRevealsAlreadyInView();
  });
  window.addEventListener('load', () => ScrollTrigger.refresh());
}

function jumpToHash(lenis, immediate) {
  if (!window.location.hash) return;
  const target = document.querySelector(window.location.hash);
  if (!target) return;
  requestAnimationFrame(() => {
    ScrollTrigger.refresh();
    navigateSmooth(target, lenis, { immediate: true, duration: immediate ? 0 : 0.01 });
    showRevealsAlreadyInView();
  });
}

function initNav(lenis) {
  document.querySelectorAll('[data-scroll-to]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('data-scroll-to') || link.getAttribute('href');
      if (!href || !href.startsWith('#')) return;
      e.preventDefault();
      navigateSmooth(href, lenis, { duration: 0.6 });
    });
  });

  const wordmark = document.querySelector('.site-wordmark');
  wordmark?.addEventListener('click', (e) => {
    e.preventDefault();
    navigateSmooth('#hero', lenis, { duration: 0.55 });
  });
}

function showRevealsAlreadyInView() {
  document.querySelectorAll('.reveal').forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      el.classList.add('is-inview');
    }
  });
}

function initPresenceReveals() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;

  showRevealsAlreadyInView();

  if (!('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-inview'));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add('is-inview');
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -4% 0px' }
  );

  els.forEach((el) => io.observe(el));
}

function initScrollProgress(prefersReducedMotion) {
  const bar = document.querySelector('.scroll-progress__bar');
  if (!bar) return;

  if (prefersReducedMotion) {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 0;
      bar.style.transform = `scaleX(${p})`;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return;
  }

  ScrollTrigger.create({
    trigger: '#main',
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => {
      bar.style.transform = `scaleX(${self.progress})`;
    },
  });
}

function initHeroEntrance() {
  const parts = document.querySelectorAll('.hero-headline, .hero-actions, .hero-chips');
  if (!parts.length) return;
  gsap.fromTo(
    parts,
    { y: 22, opacity: 0 },
    { y: 0, opacity: 1, stagger: 0.1, duration: 0.7, ease: 'power3.out', delay: 0.08 }
  );
}

function setActiveWork(chapter, idx) {
  const cards = chapter.querySelectorAll('.work-card');
  const titles = chapter.querySelectorAll('.chapter__title-btn');
  const cap = chapter.querySelector('[data-capability]');
  cards.forEach((card, i) => {
    const active = i === idx;
    card.classList.toggle('is-active', active);
    const video = card.querySelector('video');
    if (!video) return;
    if (active) video.play().catch(() => {});
    else video.pause();
  });
  titles.forEach((btn, i) => btn.classList.toggle('is-active', i === idx));
  if (cap && cards[idx]) cap.textContent = cards[idx].dataset.title || '';
}

function initChapterPins() {
  const mm = gsap.matchMedia();

  mm.add('(min-width: 900px)', () => {
    document.querySelectorAll('.chapter').forEach((chapter) => {
      const pin = chapter.querySelector('.chapter__pin');
      const track = chapter.querySelector('[data-track]');
      const strip = chapter.querySelector('.chapter__strip');
      const cards = chapter.querySelectorAll('.work-card');
      if (!pin || !track || !strip || !cards.length) return;

      setActiveWork(chapter, 0);

      const getX = () => {
        const max = track.scrollWidth - strip.clientWidth;
        return max > 0 ? -max : 0;
      };

      const pinViewports = cards.length <= 2 ? 1.2 : 1.45;

      gsap.to(track, {
        x: getX,
        ease: 'none',
        scrollTrigger: {
          trigger: pin,
          start: () => `top top+=${HEADER_OFFSET()}`,
          end: () => `+=${Math.round(window.innerHeight * pinViewports)}`,
          pin: true,
          scrub: 0.5,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const idx = Math.min(
              cards.length - 1,
              Math.max(0, Math.round(self.progress * (cards.length - 1)))
            );
            setActiveWork(chapter, idx);
          },
        },
      });
    });
  });
}

function bindTitleClicks() {
  document.querySelectorAll('.chapter').forEach((chapter) => {
    const titles = chapter.querySelectorAll('.chapter__title-btn');
    const cards = chapter.querySelectorAll('.work-card');
    const strip = chapter.querySelector('.chapter__strip');
    const pin = chapter.querySelector('.chapter__pin');

    titles.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.index);
        const desktopPin = ScrollTrigger.getAll().find(
          (st) => st.pin && (st.pin === pin || st.trigger === pin)
        );

        if (desktopPin && window.matchMedia('(min-width: 900px)').matches) {
          const denom = Math.max(1, cards.length - 1);
          const targetY = desktopPin.start + (idx / denom) * (desktopPin.end - desktopPin.start);
          navigateSmooth(targetY, window.lenis, { duration: 0.55 });
          return;
        }

        const card = cards[idx];
        if (card && strip) {
          strip.scrollTo({ left: card.offsetLeft, behavior: 'smooth' });
        }
        setActiveWork(chapter, idx);
      });
    });
  });
}

function initMobileStripSync() {
  if (!('IntersectionObserver' in window)) return;

  document.querySelectorAll('.chapter__strip').forEach((strip) => {
    const chapter = strip.closest('.chapter');
    const cards = strip.querySelectorAll('.work-card');
    const io = new IntersectionObserver(
      (entries) => {
        if (window.matchMedia('(min-width: 900px)').matches) return;
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
            setActiveWork(chapter, Number(entry.target.dataset.index));
          }
        });
      },
      { root: strip, threshold: 0.5 }
    );
    cards.forEach((card) => io.observe(card));
  });
}

function initVideoViewportCulling(prefersReducedMotion) {
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    document.querySelectorAll('video').forEach((v) => v.pause());
    return;
  }

  const videoObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const video = entry.target;
        if (entry.isIntersecting && entry.intersectionRatio > 0.08) {
          const card = video.closest('.work-card');
          if (card && !card.classList.contains('is-active')) return;
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      });
    },
    { threshold: [0, 0.08, 0.5], rootMargin: '80px 0px' }
  );

  document.querySelectorAll('video').forEach((vid) => {
    videoObserver.observe(vid);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      document.querySelectorAll('video').forEach((v) => v.pause());
      gsap.ticker.sleep();
    } else {
      gsap.ticker.wake();
    }
  });
}
