import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initAllAnimations({ lenis, prefersReducedMotion }) {
  // Optimize ScrollTrigger global performance
  ScrollTrigger.config({ limitCallbacks: true, syncInterval: 100 });

  if (prefersReducedMotion) {
    document.querySelectorAll('.reveal, .showcase__item, .journey-step-card, .pipeline-card, .ai-showcase-card, .featured-project-card, .video-slide-item').forEach((el) => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
    return;
  }

  // 1. Off-Screen Video Culling & Memory Management
  initVideoViewportCulling();

  // 2. MUST be initialized in strict DOM top-to-bottom order to prevent trigger position offset drift
  initScrollProgress();
  initHeroAnimations();
  initJourneyStepsAnimation(lenis);            // 1. #journey
  initSingleManifestoCard('manifesto-card-1'); // 2. #manifesto-card-1
  initStartupsStacking(lenis);                  // 3. #stage-startups
  initSingleManifestoCard('manifesto-card-2'); // 4. #manifesto-card-2
  initStageRevealAnimations();                  // 5. #stage-growing content cards
  initVideoReelSlideAnimation();                // 6. #video-reel-slide-stage
  initSingleManifestoCard('manifesto-card-3'); // 7. #manifesto-card-3
  initPipelineReveal();                         // 8. #growth-pipeline
  initSpotlightAnimation();                     // 9. #spotlight-section
  initSingleManifestoCard('manifesto-card-4'); // 10. #manifesto-card-4
  initAiSectionAnimations();                    // 11. #ai-section
  initClosingAnimations();                      // 12. #closing
  initShowcaseItemReveals();
  initParallaxLayers();
  tintPinSpacers();
  ScrollTrigger.addEventListener('refresh', tintPinSpacers);
}

// ─── Off-Screen Video & Animation Culling (60-120fps Optimization) ───
function initVideoViewportCulling() {
  if (!('IntersectionObserver' in window)) return;

  const videoObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const video = entry.target;
        if (entry.isIntersecting && entry.intersectionRatio > 0.05) {
          // Play only if visible in viewport and is active or autoplay
          const isHero = video.classList.contains('hero-video');
          const isSlideActive = video.closest('.video-slide-item.is-active');
          const isReelActive = video.closest('.cinematic-reel__media-item.is-active');
          const isAutoplay = video.hasAttribute('autoplay');

          if (isHero || isSlideActive || isReelActive || isAutoplay) {
            video.play().catch(() => {});
          }
        } else {
          // Immediately pause video offscreen to release GPU video decode pipeline
          video.pause();
        }
      });
    },
    { threshold: [0, 0.08, 0.5], rootMargin: '100px 0px 100px 0px' }
  );

  document.querySelectorAll('video').forEach((vid) => {
    videoObserver.observe(vid);
  });

  // Tab Visibility Culling: Pause all videos when tab is hidden, resume when active
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      document.querySelectorAll('video').forEach((v) => v.pause());
      gsap.ticker.sleep();
    } else {
      gsap.ticker.wake();
      document.querySelectorAll('video').forEach((v) => {
        const rect = v.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          if (v.hasAttribute('autoplay') || v.closest('.is-active')) {
            v.play().catch(() => {});
          }
        }
      });
    }
  });
}

function initScrollProgress() {
  const bar = document.querySelector('.scroll-progress__bar');
  if (!bar) return;
  ScrollTrigger.create({
    trigger: 'main', start: 'top top', end: 'bottom bottom',
    onUpdate: (self) => { bar.style.transform = `scaleX(${self.progress})`; },
  });
}

function initHeroAnimations() {
  const hero = document.getElementById('hero');
  if (!hero) return;

  // 1. Text Entrance Drama: Word-by-word reveal + Subtitle + Glass Bar
  const words = hero.querySelectorAll('.hero-word');
  const eyebrow = hero.querySelector('.hero-eyebrow-wrap');
  const subheadline = hero.querySelector('.hero-subheadline');
  const glassBar = hero.querySelector('.hero-glass-bar');
  const brands = hero.querySelector('.hero-brands-section');

  const heroTl = gsap.timeline({ delay: 0.25 });

  if (eyebrow) {
    heroTl.fromTo(
      eyebrow,
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.75, ease: 'power3.out' }
    );
  }

  if (words.length) {
    words.forEach((w) => { w.style.willChange = 'transform, opacity'; });
    heroTl.fromTo(
      words,
      { yPercent: 115, opacity: 0 },
      {
        yPercent: 0,
        opacity: 1,
        stagger: 0.08,
        duration: 0.95,
        ease: 'power3.out',
        onComplete: () => {
          words.forEach((w) => { w.style.willChange = 'auto'; });
        },
      },
      '-=0.4'
    );
  }

  if (subheadline) {
    heroTl.fromTo(
      subheadline,
      { y: 25, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.85, ease: 'power3.out' },
      '-=0.5'
    );
  }

  if (glassBar) {
    heroTl.fromTo(
      glassBar,
      { y: 30, opacity: 0, scale: 0.96 },
      { y: 0, opacity: 1, scale: 1, duration: 0.85, ease: 'back.out(1.4)' },
      '-=0.5'
    );
  }

  if (brands) {
    heroTl.fromTo(
      brands,
      { y: 25, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.8, ease: 'power2.out' },
      '-=0.4'
    );
  }

  // 2. Cinematic Parallax video inside hero on scroll (Strict GPU transforms)
  gsap.to('.hero-video', {
    yPercent: 18,
    scale: 1.1,
    ease: 'none',
    scrollTrigger: {
      trigger: hero,
      start: 'top top',
      end: 'bottom top',
      scrub: true,
    },
  });

  // 3. Fade out hero centered content on scroll
  gsap.to('.hero-centered-content, .hero-brands-section', {
    y: -40,
    opacity: 0.1,
    ease: 'none',
    scrollTrigger: {
      trigger: hero,
      start: 'top top',
      end: '60% top',
      scrub: true,
    },
  });
}

function initJourneyStepsAnimation(lenis) {
  const section = document.getElementById('journey');
  const nodes = gsap.utils.toArray('.journey-node');
  const fill = document.getElementById('journey-stepper-fill');
  const total = nodes.length;
  if (!section || !nodes.length) return;

  // Header entrance
  gsap.fromTo('.journey-intro__header > *', {
    y: 35, opacity: 0, immediateRender: false,
  }, {
    y: 0, opacity: 1, stagger: 0.08, duration: 0.85, ease: 'power3.out',
    scrollTrigger: { trigger: section, start: 'top 85%', toggleActions: 'play none none reverse' },
  });

  let currentStepIdx = 0;

  function updateJourneyProgress(progress) {
    if (fill) fill.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;

    let targetIdx = 0;
    if (progress >= 0.66) targetIdx = 2;
    else if (progress >= 0.33) targetIdx = 1;
    else targetIdx = 0;

    if (targetIdx !== currentStepIdx) {
      currentStepIdx = targetIdx;
      const steps = document.querySelectorAll('.journey-open-step');
      steps.forEach((s, idx) => s.classList.toggle('is-active', idx === targetIdx));
      nodes.forEach((n, idx) => {
        n.classList.toggle('is-active', idx === targetIdx);
        n.classList.toggle('is-completed', idx < targetIdx);
      });
    }
  }

  ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: () => `+=${window.innerHeight * 2}`,
    pin: true,
    scrub: 0.6,
    anticipatePin: 1,
    onUpdate: (self) => {
      updateJourneyProgress(self.progress);
    },
  });

  nodes.forEach((node) => {
    node.addEventListener('click', () => {
      const idx = parseInt(node.dataset.index, 10);
      const targetScroll = section.offsetTop + (idx / (total - 1)) * (window.innerHeight * 2);
      if (lenis) lenis.scrollTo(targetScroll, { duration: 1 });
      else window.scrollTo({ top: targetScroll, behavior: 'smooth' });
    });
  });
}

function initSingleManifestoCard(cardId) {
  const card = document.getElementById(cardId);
  if (!card) return;

  const text = card.querySelector('.manifesto-card__text');
  const step = card.querySelector('.manifesto-card__step');
  const quote = card.querySelector('.manifesto-card__quote');
  const sub = card.querySelector('.manifesto-card__sub');
  if (!text) return;

  gsap.set([step, quote, sub].filter(Boolean), { y: 50, opacity: 0 });

  gsap.timeline({
    scrollTrigger: {
      trigger: card,
      start: 'top top',
      end: '+=70%',
      pin: true,
      scrub: 0.6,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
  })
    .fromTo([step, quote, sub].filter(Boolean), {
      y: 50, opacity: 0,
    }, {
      y: 0, opacity: 1, stagger: 0.1, ease: 'power3.out', duration: 0.45,
    }, 0)
    .to(text, {
      y: -40, opacity: 0, ease: 'power2.in', duration: 0.35,
    }, 0.65);
}

// ─── Stage 01: Filter.im Style Sticky Card Stacking ──────────
function initStartupsStacking(lenis) {
  const stage = document.getElementById('stage-startups');
  const cards = gsap.utils.toArray('#stage-startups .featured-project-card');
  if (!stage || !cards.length) return;

  const totalCards = cards.length;

  // Set initial stacking positions
  cards.forEach((card, i) => {
    if (i === 0) {
      gsap.set(card, { yPercent: 0, zIndex: 1, opacity: 1, scale: 1 });
    } else {
      gsap.set(card, { yPercent: 100, zIndex: i + 1, opacity: 1, scale: 1 });
    }
  });

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: stage,
      start: 'top top',
      end: () => `+=${(totalCards - 1) * window.innerHeight * 1.4}`,
      pin: true,
      scrub: 0.7,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
  });

  cards.forEach((card, i) => {
    if (i === 0) return;

    const inner = card.querySelector('.featured-project-card-inner');
    const prevInner = cards[i - 1].querySelector('.featured-project-card-inner');

    // Incoming card slides up smoothly
    tl.to(card, {
      yPercent: 0,
      ease: 'none',
      duration: 1,
    });

    // Previous card inner scales down slightly and darkens
    if (prevInner) {
      tl.to(prevInner, {
        scale: 0.94,
        ease: 'none',
        duration: 1,
        onUpdate: function() {
          const p = this.progress();
          prevInner.style.setProperty('--after-opacity', (p * 0.45).toFixed(2));
        }
      }, '<');
    }

    // Stagger internal elements of incoming card
    const title = card.querySelector('.featured-project-card-title');
    const tagline = card.querySelector('.featured-project-card-tagline');
    const desc = card.querySelector('.featured-project-card-description');
    const img = card.querySelector('.featured-project-card-img');

    if (title || tagline || desc || img) {
      tl.fromTo([title, tagline, desc, img].filter(Boolean), {
        y: 35, opacity: 0,
      }, {
        y: 0, opacity: 1, stagger: 0.08, duration: 0.6, ease: 'power2.out',
      }, '<+=0.2');
    }
  });
}

// ─── Stage 02: Pinned Horizontal Video Reel Slide-In (4 Videos) ─
function initVideoReelSlideAnimation() {
  const stage = document.getElementById('video-reel-slide-stage');
  const slides = gsap.utils.toArray('#video-reel-slide-stage .video-slide-item');
  if (!stage || !slides.length) return;

  const totalSlides = slides.length;

  // Set initial positions: slide 0 visible, slides 1..N at xPercent 100
  slides.forEach((slide, i) => {
    if (i === 0) {
      gsap.set(slide, { xPercent: 0, zIndex: 1 });
      const v = slide.querySelector('video');
      v?.play().catch(() => {});
    } else {
      gsap.set(slide, { xPercent: 100, zIndex: i + 1 });
    }
  });

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: stage,
      start: 'top top',
      end: () => `+=${(totalSlides - 1) * window.innerHeight * 1.3}`,
      pin: true,
      scrub: 0.8,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
  });

  slides.forEach((slide, i) => {
    if (i === 0) return;

    const prevSlide = slides[i - 1];
    const prevInner = prevSlide.querySelector('.video-slide-item-inner');
    const curVideo = slide.querySelector('video');

    // Current slide slides in smoothly from the right
    tl.to(slide, {
      xPercent: 0,
      ease: 'none',
      duration: 1,
      onStart: () => {
        curVideo?.play().catch(() => {});
      },
      onReverseComplete: () => {
        curVideo?.pause();
      },
    });

    // Previous slide scales down and dims slightly
    if (prevInner) {
      tl.to(prevInner, {
        scale: 0.94,
        opacity: 0.35,
        ease: 'none',
        duration: 1,
      }, '<');
    }

    // Stagger overlay meta text
    const meta = slide.querySelectorAll('.video-slide-meta > *, .video-slide-counter');
    if (meta.length) {
      tl.fromTo(meta, {
        y: 30, opacity: 0,
      }, {
        y: 0, opacity: 1, stagger: 0.08, duration: 0.5, ease: 'power2.out',
      }, '<+=0.2');
    }
  });
}

// ─── Cinematic Reel Showcase (Full-Bleed Sticky Scroll & Crossfades) ───
function initSpotlightAnimation() {
  const section = document.getElementById('spotlight-section');
  if (!section) return;

  const mediaItems = gsap.utils.toArray('.cinematic-reel__media-item');
  const titleItems = gsap.utils.toArray('.cinematic-reel__title-item');
  const total = titleItems.length;
  if (!total || !mediaItems.length) return;

  let activeIndex = -1;

  function setActiveReel(idx) {
    if (idx === activeIndex) return;
    activeIndex = idx;

    // 1. Update Project Titles & Subtitle Tag
    titleItems.forEach((btn, i) => {
      btn.classList.toggle('is-active', i === idx);
    });

    // 2. Crossfade & Depth Scale Animation for Media Elements
    mediaItems.forEach((item, i) => {
      const vid = item.querySelector('video');
      if (i === idx) {
        item.classList.add('is-active');
        gsap.killTweensOf(item);
        // Seamless crossfade in + subtle scale down from 1.06 to 1.0 (0.8s depth feel)
        gsap.fromTo(
          item,
          { opacity: 0, scale: 1.06 },
          { opacity: 1, scale: 1, duration: 0.8, ease: 'power2.out', overwrite: 'auto' }
        );
        if (vid) vid.play().catch(() => {});
      } else {
        item.classList.remove('is-active');
        gsap.killTweensOf(item);
        gsap.to(item, {
          opacity: 0,
          scale: 1,
          duration: 0.6,
          ease: 'power2.inOut',
          overwrite: 'auto',
          onComplete: () => {
            if (vid) vid.pause();
          },
        });
      }
    });
  }

  // Pin section and track scroll progress to update active project
  const pinTrigger = ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: () => `+=${window.innerHeight * (total - 1) * 0.9}`,
    pin: true,
    scrub: true,
    anticipatePin: 1,
    invalidateOnRefresh: true,
    onUpdate: (self) => {
      const p = self.progress;
      const step = 1 / total;
      const targetIdx = Math.min(total - 1, Math.max(0, Math.floor(p / step)));
      setActiveReel(targetIdx);
    },
  });

  // Initial State: First project active
  setActiveReel(0);

  // Click on Project Title smoothly scrolls directly to that project
  titleItems.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      const targetP = (idx + 0.15) / total;
      const targetY = pinTrigger.start + targetP * (pinTrigger.end - pinTrigger.start);
      if (window.lenis) window.lenis.scrollTo(targetY);
      else window.scrollTo({ top: targetY, behavior: 'smooth' });
    });
  });
}

function initStageRevealAnimations() {
  gsap.utils.toArray('.stage-intro').forEach((intro) => {
    gsap.from(intro.children, {
      y: 50, opacity: 0, stagger: 0.12, duration: 0.9, ease: 'power3.out',
      scrollTrigger: { trigger: intro, start: 'top 85%', toggleActions: 'play none none reverse' },
    });
  });

  // Stage 02: Growing — Content Creation & Marketing Cards
  gsap.utils.toArray('.growing-card').forEach((card) => {
    const textEls = card.querySelectorAll('.growing-card__eyebrow, .growing-card__title, .growing-card__tagline, .growing-card__desc, .growing-card__tags');
    const mediaStage = card.querySelector('.growing-card__media-stage');
    const layer1 = card.querySelector('.growing-card__parallax-layer--1');
    const layer2 = card.querySelector('.growing-card__parallax-layer--2');
    const layer3 = card.querySelector('.growing-card__parallax-layer--3');

    // 1. Text Entrance Animation (Line-by-line stagger)
    if (textEls.length) {
      textEls.forEach((el) => { el.style.willChange = 'transform, opacity'; });
      gsap.fromTo(
        textEls,
        { y: 35, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.1,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: card,
            start: 'top 82%',
            toggleActions: 'play none none reverse',
          },
          onComplete: () => {
            textEls.forEach((el) => { el.style.willChange = 'auto'; });
          },
        }
      );
    }

    // 2. Media Entrance Animation
    if (mediaStage) {
      mediaStage.style.willChange = 'transform, opacity';
      gsap.fromTo(
        mediaStage,
        { scale: 0.94, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: card,
            start: 'top 82%',
            toggleActions: 'play none none reverse',
          },
          onComplete: () => {
            mediaStage.style.willChange = 'auto';
          },
        }
      );
    }

    // 3. Scroll-Linked Overlapping Parallax (multi-speed 2D depth)
    const parallaxTl = gsap.timeline({
      scrollTrigger: {
        trigger: card,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0.8,
      },
    });

    if (layer1) {
      parallaxTl.fromTo(layer1, { y: 25 }, { y: -35, ease: 'none' }, 0);
    }
    if (layer2) {
      parallaxTl.fromTo(layer2, { y: -30 }, { y: 42, ease: 'none' }, 0);
    }
    if (layer3) {
      parallaxTl.fromTo(layer3, { y: 20 }, { y: -22, ease: 'none' }, 0);
    }
  });
}

function initPipelineReveal() {
  const section = document.getElementById('growth-pipeline');
  if (!section) return;

  gsap.from('.growth-pipeline__header > *', {
    y: 50, opacity: 0, stagger: 0.1, duration: 0.9, ease: 'power3.out',
    scrollTrigger: { trigger: section, start: 'top 85%', toggleActions: 'play none none reverse' },
  });
}

function initAiSectionAnimations() {
  const section = document.getElementById('ai-section');
  if (!section) return;

  // 1. Text Reveal: Stagger heading, description & nav pills
  gsap.from(['.ai-eyebrow', '.ai-title', '.ai-desc', '.ai-pills-nav'], {
    y: 35,
    opacity: 0,
    stagger: 0.1,
    duration: 0.85,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: section,
      start: 'top 78%',
      toggleActions: 'play none none none',
    },
  });

  // Helper: Hardware-accelerated smooth number counter animation
  function animateCounter(counterEl) {
    if (counterEl.dataset.animated === 'true') return;
    counterEl.dataset.animated = 'true';
    const target = parseFloat(counterEl.dataset.target || '0');
    const decimals = parseInt(counterEl.dataset.decimals || '0', 10);
    const obj = { val: 0 };
    gsap.to(obj, {
      val: target,
      duration: 1.2,
      ease: 'power2.out',
      onUpdate: () => {
        counterEl.textContent = decimals > 0 ? obj.val.toFixed(decimals) : Math.round(obj.val).toString();
      },
    });
  }

  // Active Pill & Card Glow Sync
  const pills = document.querySelectorAll('.ai-nav-pill');
  const cards = document.querySelectorAll('.ai-card');

  function setActiveAiIndex(index) {
    pills.forEach((p, i) => p.classList.toggle('is-active', i === index));
    cards.forEach((c, i) => c.classList.toggle('is-active', i === index));
  }

  cards.forEach((card, index) => {
    // 2. Card Reveal: Scale up from 0.95 to 1 and fade in as it enters from bottom
    gsap.fromTo(
      card,
      { opacity: 0, scale: 0.95, y: 35 },
      {
        opacity: 1,
        scale: 1,
        y: 0,
        duration: 0.75,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: card,
          start: 'top 88%',
          toggleActions: 'play none none reverse',
        },
      }
    );

    // 3. Metric Counter Trigger
    ScrollTrigger.create({
      trigger: card,
      start: 'top 80%',
      onEnter: () => {
        const counter = card.querySelector('.ai-card__counter');
        if (counter) animateCounter(counter);
      },
    });

    // 4. Center-of-viewport detection for Active Pill and subtle purple glow
    ScrollTrigger.create({
      trigger: card,
      start: 'top 52%',
      end: 'bottom 48%',
      onEnter: () => setActiveAiIndex(index),
      onEnterBack: () => setActiveAiIndex(index),
    });
  });
}

function tintPinSpacers() {
  const bgById = {
    'journey': 'linear-gradient(180deg, #faf9f7 0%, #f4f0ff 50%, #ede7fc 100%)',
    'manifesto-card-1': 'linear-gradient(135deg, #6220d9 0%, #7c3aed 50%, #965cfd 100%)',
    'stage-startups': '#faf9f7',
    'manifesto-card-2': 'linear-gradient(135deg, #6220d9 0%, #7c3aed 50%, #965cfd 100%)',
    'video-reel-slide-stage': '#faf9f7',
    'manifesto-card-3': 'linear-gradient(135deg, #6220d9 0%, #7c3aed 50%, #965cfd 100%)',
    'spotlight-section': '#faf9f7',
    'manifesto-card-4': 'linear-gradient(135deg, #6220d9 0%, #7c3aed 50%, #965cfd 100%)',
  };

  document.querySelectorAll('.pin-spacer').forEach((spacer) => {
    const pinned = spacer.firstElementChild;
    if (!pinned) return;
    const id = pinned.id;
    if (bgById[id]) {
      spacer.style.background = bgById[id];
      return;
    }
    if (pinned.classList.contains('manifesto-card')) {
      spacer.style.background = 'linear-gradient(135deg, #6220d9 0%, #7c3aed 50%, #965cfd 100%)';
    }
  });
}

function initClosingAnimations() {
  const closingReveals = document.querySelectorAll('.closing .reveal');
  if (closingReveals.length) {
    gsap.fromTo(
      closingReveals,
      { y: 40, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        stagger: 0.12,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '#closing',
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
      }
    );
  }

  const wordmark = document.querySelector('.closing__wordmark');
  if (wordmark) {
    gsap.fromTo(
      wordmark,
      { y: 80, opacity: 0, scale: 0.92 },
      {
        y: 0,
        opacity: 1,
        scale: 1,
        duration: 1.2,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: wordmark,
          start: 'top 95%',
          toggleActions: 'play none none none',
        },
      }
    );
  }
}



function initShowcaseItemReveals() {
  gsap.utils.toArray('.showcase__item').forEach((item) => {
    item.addEventListener('mouseenter', () => gsap.to(item, { y: -10, scale: 1.04, duration: 0.35, ease: 'power2.out' }));
    item.addEventListener('mouseleave', () => gsap.to(item, { y: 0, scale: 1, duration: 0.4, ease: 'power2.out' }));
  });
}

function initParallaxLayers() {
  gsap.utils.toArray('[data-parallax]').forEach((el) => {
    const speed = parseFloat(el.dataset.parallax) || 0.3;
    gsap.to(el, {
      y: () => -window.innerHeight * speed, ease: 'none',
      scrollTrigger: { trigger: el.closest('section') || el, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });
}
