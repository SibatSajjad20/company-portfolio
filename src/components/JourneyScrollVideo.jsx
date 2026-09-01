'use client';

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { motion, useScroll, useTransform, useMotionValueEvent } from 'framer-motion';

// ============================================================================
// 1. CONFIGURATION & FRAME PATH RESOLVER
// ============================================================================
const TOTAL_FRAMES = 300;

/**
 * Generates the zero-padded file path for each frame.
 * In Next.js, place the `frames` folder inside your `/public` directory:
 * e.g., /public/frames/ezgif-frame-001.jpg -> /public/frames/ezgif-frame-300.jpg
 * 
 * Accessible in the browser via: '/frames/ezgif-frame-XXX.jpg'
 */
const defaultGetFrameUrl = (index) => {
  const paddedIndex = String(index + 1).padStart(3, '0');
  // ---> DEFINE YOUR FRAME PATH HERE <---
  return `/frames/ezgif-frame-${paddedIndex}.jpg`;
};

/**
 * High-Performance Scroll-Linked Video Frame Scrubbing Component
 * 
 * @param {Object} props
 * @param {string} [props.className] - Optional custom Tailwind classes
 * @param {Function} [props.getFramePath] - Optional custom frame path generator function (index) => url
 * @param {number} [props.totalFrames=300] - Total frame count (default: 300)
 */
export default function JourneyScrollVideo({
  className = '',
  getFramePath = defaultGetFrameUrl,
  totalFrames = TOTAL_FRAMES,
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const imagesRef = useRef([]); // Preloaded HTMLImageElement cache
  const activeFrameRef = useRef(0);
  const rafIdRef = useRef(null);
  const isRenderingRef = useRef(false);

  const [isLoading, setIsLoading] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0);

  // ============================================================================
  // 2. SCROLL PROGRESS BINDING (Framer Motion)
  // ============================================================================
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  // ============================================================================
  // 3. TEXT OVERLAY CHOREOGRAPHY (Direct MotionValues — ZERO React Re-renders)
  // ============================================================================

  // Initial Question: Visible at 0%, holds on screen, smoothly fades out (0% -> 30%)
  const introOpacity = useTransform(scrollYProgress, [0, 0.24, 0.30], [1, 1, 0]);
  const introY = useTransform(scrollYProgress, [0, 0.24, 0.30], [0, 0, -35]);
  const introScale = useTransform(scrollYProgress, [0, 0.24, 0.30], [1, 1, 0.96]);

  // Phase 1: STARTUPS — Define & Build (Scroll 37% - 56%)
  const phase1Opacity = useTransform(scrollYProgress, [0.35, 0.41, 0.50, 0.56], [0, 1, 1, 0]);
  const phase1Y = useTransform(scrollYProgress, [0.35, 0.41, 0.50, 0.56], [40, 0, 0, -40]);
  const phase1Scale = useTransform(scrollYProgress, [0.35, 0.41, 0.50, 0.56], [0.95, 1, 1, 0.95]);

  // Phase 2: GROWING BUSINESSES — Grow (Scroll 61% - 78%)
  const phase2Opacity = useTransform(scrollYProgress, [0.59, 0.65, 0.73, 0.79], [0, 1, 1, 0]);
  const phase2Y = useTransform(scrollYProgress, [0.59, 0.65, 0.73, 0.79], [40, 0, 0, -40]);
  const phase2Scale = useTransform(scrollYProgress, [0.59, 0.65, 0.73, 0.79], [0.95, 1, 1, 0.95]);

  // Phase 3: ESTABLISHED & LARGE BUSINESSES — Scale (Scroll 83% - 96%)
  const phase3Opacity = useTransform(scrollYProgress, [0.81, 0.87, 0.93, 0.97], [0, 1, 1, 0]);
  const phase3Y = useTransform(scrollYProgress, [0.81, 0.87, 0.93, 0.97], [40, 0, 0, -40]);
  const phase3Scale = useTransform(scrollYProgress, [0.81, 0.87, 0.93, 0.97], [0.95, 1, 1, 0.95]);

  // Bottom scrub indicator line
  const scrubBarScaleX = useTransform(scrollYProgress, [0, 1], [0, 1]);

  // ============================================================================
  // 4. CANVAS RENDERING ENGINE (Aspect-Ratio 'Cover' & Hi-DPI Support)
  // ============================================================================
  const renderFrame = useCallback((frameIndex) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const img = imagesRef.current[frameIndex];
    // Fallback to first loaded frame if target frame is still downloading
    const imageToDraw = (img && img.complete && img.naturalWidth > 0)
      ? img
      : imagesRef.current[0];

    if (!imageToDraw || !imageToDraw.complete || imageToDraw.naturalWidth === 0) return;

    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;
    const imgWidth = imageToDraw.naturalWidth;
    const imgHeight = imageToDraw.naturalHeight;

    // Center-crop / object-fit: cover math to preserve perfect aspect ratio
    const scale = Math.max(canvasWidth / imgWidth, canvasHeight / imgHeight);
    const drawWidth = imgWidth * scale;
    const drawHeight = imgHeight * scale;
    const drawX = (canvasWidth - drawWidth) / 2;
    const drawY = (canvasHeight - drawHeight) / 2;

    ctx.drawImage(imageToDraw, drawX, drawY, drawWidth, drawHeight);
  }, []);

  // Request Animation Frame Scheduler to avoid redundant paint cycles
  const scheduleRender = useCallback((frameIndex) => {
    activeFrameRef.current = frameIndex;
    if (!isRenderingRef.current) {
      isRenderingRef.current = true;
      rafIdRef.current = requestAnimationFrame(() => {
        renderFrame(activeFrameRef.current);
        isRenderingRef.current = false;
      });
    }
  }, [renderFrame]);

  // Handle dynamic resize & Retina display scaling
  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2); // Cap at 2x for memory efficiency
      const rect = canvas.getBoundingClientRect();

      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);

      // Re-draw active frame at new canvas resolution
      renderFrame(activeFrameRef.current);
    };

    handleResize();
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, [renderFrame]);

  // ============================================================================
  // 5. ASYNCHRONOUS HIGH-PRIORITY PRELOADER
  // ============================================================================
  useEffect(() => {
    let isCancelled = false;
    let loadedCount = 0;
    const imageElements = [];

    for (let i = 0; i < totalFrames; i++) {
      const img = new Image();
      img.src = getFramePath(i);

      img.onload = () => {
        if (isCancelled) return;
        loadedCount++;
        setLoadProgress(Math.round((loadedCount / totalFrames) * 100));

        // Render first frame immediately to prevent blank white/black canvas
        if (i === 0 || loadedCount === 1) {
          renderFrame(0);
        }

        // Allow interaction as soon as initial critical batch (10%) is loaded
        if (loadedCount >= Math.min(30, totalFrames)) {
          setIsLoading(false);
        }
      };

      img.onerror = () => {
        if (isCancelled) return;
        loadedCount++;
        setLoadProgress(Math.round((loadedCount / totalFrames) * 100));
        if (loadedCount >= Math.min(30, totalFrames)) {
          setIsLoading(false);
        }
      };

      imageElements.push(img);
    }

    imagesRef.current = imageElements;

    return () => {
      isCancelled = true;
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
    };
  }, [getFramePath, totalFrames, renderFrame]);

  // ============================================================================
  // 6. SCROLL PROGRESS -> FRAME INDEX MAPPER
  // ============================================================================
  useMotionValueEvent(scrollYProgress, 'change', (progress) => {
    // Map progress [0, 1] to frame index [0, totalFrames - 1]
    const clampedProgress = Math.max(0, Math.min(1, progress));
    const targetFrame = Math.min(
      totalFrames - 1,
      Math.floor(clampedProgress * totalFrames)
    );

    if (targetFrame !== activeFrameRef.current) {
      scheduleRender(targetFrame);
    }
  });

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-[400vh] bg-[#0c0814] ${className}`}
      id="journey-scroll-section"
      style={{ willChange: 'transform' }}
    >
      {/* Sticky Viewport Container */}
      <div className="sticky top-0 h-screen w-full flex items-center justify-center overflow-hidden select-none">
        
        {/* HTML5 Canvas Background (Hardware-Accelerated Frame Scrubbing) */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full object-cover z-0 pointer-events-none transform-gpu"
          style={{ willChange: 'contents' }}
          aria-hidden="true"
        />

        {/* Ambient Dark Gradient Vignette for Text Legibility */}
        <div 
          className="absolute inset-0 z-[1] pointer-events-none bg-radial-vignette"
          style={{
            background: 'radial-gradient(circle at center, rgba(12, 8, 20, 0.2) 0%, rgba(12, 8, 20, 0.68) 65%, rgba(12, 8, 20, 0.95) 100%)',
          }}
          aria-hidden="true" 
        />

        {/* Subtle Top & Bottom Fade Overlays */}
        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-[#0c0814] to-transparent z-[2] pointer-events-none" aria-hidden="true" />
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#0c0814] to-transparent z-[2] pointer-events-none" aria-hidden="true" />

        {/* ==================================================================== */}
        {/* TEXT OVERLAYS (Centered Intro & Left-Side Connected Phases) */}
        {/* ==================================================================== */}
        <div className="relative z-10 w-full h-full inset-0 pointer-events-none">

          {/* INTRO QUESTION: "Where are you in the journey?" (0% -> 8% Scroll - Centered 2 Lines) */}
          <motion.div
            style={{
              opacity: introOpacity,
              y: introY,
              scale: introScale,
            }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center text-center w-full max-w-3xl px-6 transform-gpu"
          >
            <h2 className="text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight text-white leading-[1.08] font-['Syne',sans-serif] drop-shadow-[0_4px_40px_rgba(0,0,0,0.9)]">
              Where are you in the<br />
              <span className="text-[#a855f7] italic font-extrabold">
                journey
              </span>{' '}
              ?
            </h2>
          </motion.div>

          {/* PHASE 1: STARTUPS — Define & Build (10% -> 30% Scroll - Connected to Left) */}
          <motion.div
            style={{
              opacity: phase1Opacity,
              y: phase1Y,
              scale: phase1Scale,
            }}
            className="absolute top-16 sm:top-24 left-6 sm:left-14 max-w-md flex flex-col items-start text-left transform-gpu pointer-events-auto"
          >
            <span className="text-[10px] font-bold tracking-[0.16em] uppercase text-[#c084fc] bg-[#9333ea]/25 border border-[#a855f7]/45 px-2.5 py-0.5 rounded-full mb-2.5">
              STAGE 01
            </span>

            <h3 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-[1.12] font-['Syne',sans-serif] drop-shadow-[0_4px_24px_rgba(0,0,0,0.95)]">
              STARTUPS
              <span className="inline-block text-xl sm:text-2xl font-semibold text-[#a855f7] ml-2 font-['Poppins',sans-serif]">
                — Define &amp; Build
              </span>
            </h3>

            <p className="mt-2 text-xs sm:text-sm text-white/85 font-light leading-relaxed font-['Poppins',sans-serif] max-w-sm drop-shadow-[0_2px_14px_rgba(0,0,0,0.95)]">
              Turning an unshaped idea into a high-impact business people can see, understand, and trust.
            </p>
          </motion.div>

          {/* PHASE 2: GROWING BUSINESSES — Grow (40% -> 60% Scroll - Connected to Left) */}
          <motion.div
            style={{
              opacity: phase2Opacity,
              y: phase2Y,
              scale: phase2Scale,
            }}
            className="absolute top-16 sm:top-24 left-6 sm:left-14 max-w-md flex flex-col items-start text-left transform-gpu pointer-events-auto"
          >
            <span className="text-[10px] font-bold tracking-[0.16em] uppercase text-[#c084fc] bg-[#9333ea]/25 border border-[#a855f7]/45 px-2.5 py-0.5 rounded-full mb-2.5">
              STAGE 02
            </span>

            <h3 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-[1.12] font-['Syne',sans-serif] drop-shadow-[0_4px_24px_rgba(0,0,0,0.95)]">
              GROWING BUSINESSES
              <span className="inline-block text-xl sm:text-2xl font-semibold text-[#a855f7] ml-2 font-['Poppins',sans-serif]">
                — Grow
              </span>
            </h3>

            <p className="mt-2 text-xs sm:text-sm text-white/85 font-light leading-relaxed font-['Poppins',sans-serif] max-w-sm drop-shadow-[0_2px_14px_rgba(0,0,0,0.95)]">
              From being visible in the market to becoming the clear category leader that customers choose.
            </p>
          </motion.div>

          {/* PHASE 3: ESTABLISHED & LARGE BUSINESSES — Scale (70% -> 90% Scroll - Connected to Left) */}
          <motion.div
            style={{
              opacity: phase3Opacity,
              y: phase3Y,
              scale: phase3Scale,
            }}
            className="absolute top-16 sm:top-24 left-6 sm:left-14 max-w-md flex flex-col items-start text-left transform-gpu pointer-events-auto"
          >
            <span className="text-[10px] font-bold tracking-[0.16em] uppercase text-[#c084fc] bg-[#9333ea]/25 border border-[#a855f7]/45 px-2.5 py-0.5 rounded-full mb-2.5">
              STAGE 03
            </span>

            <h3 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-[1.12] font-['Syne',sans-serif] drop-shadow-[0_4px_24px_rgba(0,0,0,0.95)]">
              ESTABLISHED &amp; LARGE
              <span className="inline-block text-xl sm:text-2xl font-semibold text-[#a855f7] ml-2 font-['Poppins',sans-serif]">
                — Scale
              </span>
            </h3>

            <p className="mt-2 text-xs sm:text-sm text-white/85 font-light leading-relaxed font-['Poppins',sans-serif] max-w-sm drop-shadow-[0_2px_14px_rgba(0,0,0,0.95)]">
              Engineering custom AI systems, automation layers, and enterprise scale to compound long-term velocity.
            </p>
          </motion.div>

        </div>

        {/* Dynamic Frame Progress Bar at Bottom of Sticky Frame */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-48 sm:w-64 h-1 bg-white/10 rounded-full overflow-hidden z-20 backdrop-blur-sm">
          <motion.div
            style={{ scaleX: scrubBarScaleX }}
            className="w-full h-full bg-gradient-to-r from-[#b0b1ff] via-[#965cfd] to-[#6220d9] origin-left"
          />
        </div>

        {/* Loading Indicator Spinner & Percentage */}
        {isLoading && (
          <div className="absolute bottom-12 right-6 z-30 flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-white/80 text-xs font-mono transition-opacity duration-500 pointer-events-none">
            <svg className="animate-spin h-3.5 w-3.5 text-[#965cfd]" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
            <span>Preloading frames: {loadProgress}%</span>
          </div>
        )}

      </div>
    </div>
  );
}
