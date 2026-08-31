import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initAllAnimations({ lenis, prefersReducedMotion }) {
  // Optimize ScrollTrigger global performance
  ScrollTrigger.config({ limitCallbacks: true, syncInterval: 100 });

  if (prefersReducedMotion) {
    document.querySelectorAll('.reveal, .showcase__item, .journey-step-card, .pipeline-card, .pipeline-slide-item, .ai-showcase-card, .featured-project-card, .video-slide-item, .expandable-card, .marketing-card, .scale-card, .hero-scene, .hero-stage-card').forEach((el) => {
      el.style.opacity = '1';
      el.style.transform = 'none';
      el.style.pointerEvents = 'auto';
    });
    return;
  }

  // 1. Off-Screen Video Culling & Memory Management
  initVideoViewportCulling();

  // 2. MUST be initialized in strict DOM top-to-bottom order to prevent trigger position offset drift
  initScrollProgress();
  initHeroAnimations(lenis);                          // 1. Hero smooth heading transition
  initSingleManifestoCard('manifesto-card-1');       // 2. STEP 1 — DEFINE & BUILD
  initStartupsStacking(lenis);                        // 3. Startups stacking cards
  initSingleManifestoCard('manifesto-card-2');       // 4. STEP 2 — GROW & ENGAGE
  initContentCreationAnimation();                    // 5. Content Creation & Expandable cards
  initVideoReelSlideAnimation();                      // 6. Commercials · Brand Films · Social Videos
  initSpotlightAnimation();                           // 7. Featured Production Reel
  initMarketingSectionAnimation();                   // 8. Digital & Traditional Marketing Cards
  initSingleManifestoCard('manifesto-card-3');       // 9. STEP 3 — SCALE
  initPipelineSlideAnimation(lenis);                  // 10. The Growth Journey Pipeline
  initSingleManifestoCard('manifesto-card-4');       // 11. AUTOMATE & SCALE
  initScaleSectionAnimation();                       // 12. Automation & AI Engineering Cards
  initAiSectionAnimations();                          // 13. AI Throughout the Journey
  initClosingAnimations();                           // 14. Closing CTA
  initShowcaseItemReveals();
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

function initHeroAnimations(lenis) {
  const hero = document.getElementById('hero');
  if (!hero) return;

  const sceneIntro = hero.querySelector('#hero-scene-intro');
  const sceneJourney = hero.querySelector('#hero-scene-journey');
  const headlineIntro = sceneIntro?.querySelector('.hero-headline--intro');
  const glassBar = sceneIntro?.querySelector('.hero-glass-bar');
  const journeyHeadline = sceneJourney?.querySelector('.hero-headline--journey');
  const stageCards = sceneJourney?.querySelectorAll('.hero-stage-card');
  const heroVideo = hero.querySelector('.hero-video');

  // Entrance animation for initial intro scene
  const entranceTl = gsap.timeline({ delay: 0.15 });
  if (headlineIntro) {
    entranceTl.fromTo(
      headlineIntro,
      { y: 35, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.95, ease: 'power3.out' }
    );
  }
  if (glassBar) {
    entranceTl.fromTo(
      glassBar,
      { y: 25, opacity: 0, scale: 0.94 },
      { y: 0, opacity: 1, scale: 1, duration: 0.85, ease: 'back.out(1.3)' },
      '-=0.45'
    );
  }

  // Initial state for Journey Scene
  if (sceneJourney) {
    gsap.set(sceneJourney, { opacity: 0, pointerEvents: 'none' });
    if (journeyHeadline) gsap.set(journeyHeadline, { y: 40, opacity: 0 });
    if (stageCards && stageCards.length) gsap.set(stageCards, { y: 30, opacity: 0, scale: 0.92 });
  }

  // Pinned scroll timeline for smooth transition to "Where are you in the journey?" + 3 Stages
  const heroScrollTl = gsap.timeline({
    scrollTrigger: {
      trigger: hero,
      start: 'top top',
      end: '+=140%',
      pin: true,
      scrub: 0.6,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
  });

  // 1. Scene 1 fades and slides up smoothly
  if (sceneIntro) {
    heroScrollTl.to(sceneIntro, {
      opacity: 0,
      y: -35,
      duration: 0.35,
      ease: 'power2.inOut',
    }, 0.05);
  }

  // 2. Video depth shift
  if (heroVideo) {
    heroScrollTl.to(heroVideo, {
      scale: 1.1,
      opacity: 0.35,
      duration: 1,
      ease: 'none',
    }, 0);
  }

  // 3. Scene 2 transitions in
  if (sceneJourney) {
    heroScrollTl.to(sceneJourney, {
      opacity: 1,
      duration: 0.25,
      onStart: () => { sceneJourney.style.pointerEvents = 'auto'; },
      onReverseComplete: () => { sceneJourney.style.pointerEvents = 'none'; },
    }, 0.32);

    if (journeyHeadline) {
      heroScrollTl.to(journeyHeadline, {
        y: 0,
        opacity: 1,
        duration: 0.38,
        ease: 'power3.out',
      }, 0.32);
    }

    if (stageCards && stageCards.length) {
      heroScrollTl.to(stageCards, {
        y: 0,
        opacity: 1,
        scale: 1,
        stagger: 0.08,
        duration: 0.36,
        ease: 'back.out(1.35)',
      }, 0.48);
    }
  }

  // Smooth scroll handler on "EXPLORE THE JOURNEY" button
  const exploreBtn = hero.querySelector('#hero-explore-btn');
  if (exploreBtn) {
    exploreBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const targetY = hero.offsetTop + window.innerHeight * 0.9;
      if (lenis) {
        lenis.scrollTo(targetY, { duration: 1.2 });
      } else {
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
    });
  }

  // Smooth scroll handler on 3 Stage Cards
  if (stageCards) {
    stageCards.forEach((card) => {
      card.addEventListener('click', (e) => {
        const href = card.getAttribute('href');
        if (href && href.startsWith('#')) {
          const target = document.querySelector(href);
          if (target) {
            e.preventDefault();
            if (lenis) lenis.scrollTo(target, { duration: 1.4 });
            else target.scrollIntoView({ behavior: 'smooth' });
          }
        }
      });
    });
  }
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
    .to([text, step].filter(Boolean), {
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
    const img = card.querySelector('.featured-project-card-img');

    if (title || tagline || img) {
      tl.fromTo([title, tagline, img].filter(Boolean), {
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

  // Pin section and track scroll progress to update active project (faster scroll speed)
  const pinTrigger = ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: () => `+=${window.innerHeight * (total - 1) * 0.5}`,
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

  // Click & Touch on Project Title smoothly scrolls & updates visual immediately
  titleItems.forEach((btn, idx) => {
    const handleSelect = () => {
      setActiveReel(idx);
      const targetP = (idx + 0.15) / total;
      const targetY = pinTrigger.start + targetP * (pinTrigger.end - pinTrigger.start);
      if (window.lenis) window.lenis.scrollTo(targetY);
      else window.scrollTo({ top: targetY, behavior: 'smooth' });
    };

    btn.addEventListener('click', handleSelect);
    btn.addEventListener('touchstart', handleSelect, { passive: true });
  });

  // Touch Swipe Support on the Cinematic Reel Media Stage
  const mediaStage = section.querySelector('.cinematic-reel__inner');
  if (mediaStage) {
    let touchStartX = 0;
    let touchStartY = 0;
    mediaStage.addEventListener('touchstart', (e) => {
      if (e.touches && e.touches[0]) {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      }
    }, { passive: true });

    mediaStage.addEventListener('touchend', (e) => {
      if (e.changedTouches && e.changedTouches[0]) {
        const diffX = e.changedTouches[0].clientX - touchStartX;
        const diffY = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(diffX) > 35 || Math.abs(diffY) > 40) {
          if ((diffX < -35 || diffY < -40) && activeIndex < total - 1) {
            const nextIdx = activeIndex + 1;
            setActiveReel(nextIdx);
            const targetP = (nextIdx + 0.15) / total;
            const targetY = pinTrigger.start + targetP * (pinTrigger.end - pinTrigger.start);
            if (window.lenis) window.lenis.scrollTo(targetY);
            else window.scrollTo({ top: targetY, behavior: 'smooth' });
          } else if ((diffX > 35 || diffY > 40) && activeIndex > 0) {
            const prevIdx = activeIndex - 1;
            setActiveReel(prevIdx);
            const targetP = (prevIdx + 0.15) / total;
            const targetY = pinTrigger.start + targetP * (pinTrigger.end - pinTrigger.start);
            if (window.lenis) window.lenis.scrollTo(targetY);
            else window.scrollTo({ top: targetY, behavior: 'smooth' });
          }
        }
      }
    }, { passive: true });
  }
}

function initContentCreationAnimation() {
  const section = document.getElementById('stage-growing');
  if (!section) return;

  const intro = section.querySelector('.stage-intro');
  const ccHeader = section.querySelector('.content-creation-header');
  const cards = section.querySelectorAll('.expandable-card');

  if (intro) {
    gsap.from(intro.children, {
      y: 40,
      opacity: 0,
      stagger: 0.1,
      duration: 0.85,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: intro,
        start: 'top 85%',
        toggleActions: 'play none none reverse',
      },
    });
  }

  if (ccHeader) {
    gsap.from(ccHeader.children, {
      y: 30,
      opacity: 0,
      stagger: 0.1,
      duration: 0.8,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: ccHeader,
        start: 'top 85%',
        toggleActions: 'play none none reverse',
      },
    });
  }

  if (cards.length) {
    gsap.from(cards, {
      y: 50,
      opacity: 0,
      scale: 0.94,
      stagger: 0.12,
      duration: 0.9,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '#expandable-cards-container',
        start: 'top 82%',
        toggleActions: 'play none none reverse',
      },
    });
  }
}



function initMarketingSectionAnimation() {
  const section = document.getElementById('stage-marketing');
  if (!section) return;

  const cards = section.querySelectorAll('.marketing-card');
  if (!cards.length) return;

  gsap.from(cards, {
    y: 50,
    opacity: 0,
    stagger: 0.15,
    duration: 0.9,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: section,
      start: 'top 80%',
      toggleActions: 'play none none reverse',
    },
  });
}

function initScaleSectionAnimation() {
  const section = document.getElementById('stage-scale');
  if (!section) return;

  const header = section.querySelector('.scale-section-header');
  if (header) {
    gsap.fromTo(
      header.children,
      { y: 30, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        stagger: 0.1,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: header,
          start: 'top 85%',
          toggleActions: 'play none none reverse',
        },
      }
    );
  }

  const cards = section.querySelectorAll('.scale-card');
  cards.forEach((card) => {
    const text = card.querySelector('.scale-card__text');
    const visual = card.querySelector('.scale-card__media, .scale-card__visual');

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: card,
        start: 'top 82%',
        toggleActions: 'play none none reverse',
      },
    });

    tl.fromTo(card, {
      y: 40,
      opacity: 0,
    }, {
      y: 0,
      opacity: 1,
      duration: 0.85,
      ease: 'power3.out',
    });

    if (text) {
      tl.fromTo(text.children, {
        y: 20,
        opacity: 0,
      }, {
        y: 0,
        opacity: 1,
        stagger: 0.06,
        duration: 0.6,
        ease: 'power2.out',
      }, '-=0.5');
    }

    if (visual) {
      tl.fromTo(visual, {
        scale: 0.95,
        opacity: 0,
      }, {
        scale: 1,
        opacity: 1,
        duration: 0.75,
        ease: 'power2.out',
      }, '-=0.4');
    }
  });
}



// ─── Growth Pipeline: Pinned Horizontal Slide-In (5 Steps) ───────
function initPipelineSlideAnimation(lenis) {
  const stage = document.getElementById('growth-pipeline');
  const slides = gsap.utils.toArray('#growth-pipeline .pipeline-slide-item');
  const dots = document.querySelectorAll('#growth-pipeline .pipeline-progress__dot');
  if (!stage || !slides.length) return;

  const totalSlides = slides.length;

  // Set initial positions: slide 0 visible, slides 1..N at xPercent 100
  slides.forEach((slide, i) => {
    if (i === 0) {
      gsap.set(slide, { xPercent: 0, zIndex: 1 });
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
      onUpdate: (self) => {
        const p = self.progress;
        const activeIdx = Math.min(totalSlides - 1, Math.max(0, Math.round(p * (totalSlides - 1))));
        dots.forEach((dot, idx) => {
          dot.classList.toggle('is-active', idx === activeIdx);
          dot.classList.toggle('is-complete', idx < activeIdx);
        });
      },
    },
  });

  slides.forEach((slide, i) => {
    if (i === 0) return;

    const prevSlide = slides[i - 1];
    const prevCard = prevSlide.querySelector('.pipeline-card');

    // Current slide slides in smoothly from the right
    tl.to(slide, {
      xPercent: 0,
      ease: 'none',
      duration: 1,
    });

    // Previous slide scales down and dims slightly
    if (prevCard) {
      tl.to(prevCard, {
        scale: 0.94,
        opacity: 0.35,
        ease: 'none',
        duration: 1,
      }, '<');
    }

    // Stagger inner elements of incoming card
    const elementsToStagger = slide.querySelectorAll(
      '.pipeline-card__roadmap, .pipeline-card__heading-group, .pipeline-card__desc, .pipeline-card__focus-area, .pipeline-card__milestone-bar, .pipeline-card__image'
    );

    if (elementsToStagger.length) {
      tl.fromTo(elementsToStagger, {
        y: 25, opacity: 0,
      }, {
        y: 0, opacity: 1, stagger: 0.07, duration: 0.55, ease: 'power2.out',
      }, '<+=0.18');
    }
  });

  // Clicking dots smoothly scrolls directly to that step
  dots.forEach((dot, idx) => {
    dot.addEventListener('click', () => {
      const pinTrigger = tl.scrollTrigger;
      if (!pinTrigger) return;
      const targetP = idx / (totalSlides - 1);
      const targetY = pinTrigger.start + targetP * (pinTrigger.end - pinTrigger.start);
      if (lenis) lenis.scrollTo(targetY, { duration: 1.2 });
      else window.scrollTo({ top: targetY, behavior: 'smooth' });
    });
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
    'hero': '#07040d',
    'manifesto-card-1': 'linear-gradient(135deg, #6220d9 0%, #7c3aed 50%, #965cfd 100%)',
    'stage-startups': '#faf9f7',
    'manifesto-card-2': 'linear-gradient(135deg, #6220d9 0%, #7c3aed 50%, #965cfd 100%)',
    'video-reel-slide-stage': '#faf9f7',
    'spotlight-section': '#faf9f7',
    'manifesto-card-3': 'linear-gradient(135deg, #6220d9 0%, #7c3aed 50%, #965cfd 100%)',
    'growth-pipeline': '#faf9f7',
    'manifesto-card-4': 'linear-gradient(135deg, #430fa8 0%, #5e1fd3 50%, #834bf5 100%)',
    'stage-scale': 'linear-gradient(180deg, #f5f0fe 0%, #ece3fb 50%, #f4edfd 100%)',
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
