# Reamarc AI — Cinematic Portfolio Website

A cinematic, high-performance portfolio website for Reamarc AI. Built with ultra-fluid, hardware-accelerated animations, glassmorphism aesthetics, responsive layouts, and interactive video stages.

---

## ? Tech Stack & Architecture

- **Vanilla JavaScript (ES Modules)** + **Vite**
- **GSAP (GreenSock Animation Platform)** with **ScrollTrigger**
- **Lenis Smooth Scroll**
- **Tailwind-inspired Glassmorphism & PostCSS**
- **GPU-Accelerated 2D Transforms & Zero Layout Thrashing**

---

## ?? Key Features

1. **Cinematic Hero Section**
   - HTML5 looping video background with dynamic radial vignette overlay.
   - Word-by-word text entrance reveal.
   - Frosted glassmorphic action bar with interactive micro-interactions.
   - Infinite looping client brand marquee.

2. **The Evolution Pathway (Horizontal Progress Stepper)**
   - GPU-accelerated `scaleX` timeline progress indicator.
   - Dynamic stage cards and interactive milestone navigation.

3. **Stage 01: Startups — Define & Build**
   - Interactive project cards and brand capability showcase.

4. **Stage 02: Expansion — Content Creation & Marketing**
   - Editorial glassmorphic cards with reversed layouts.
   - 3-layer overlapping image stack with multi-speed scroll-linked 2D parallax.
   - Interactive "fan out" hover state choreography.

5. **Commercials, Brand Films & Social Video Slide Stage**
   - Full-screen horizontal pinned video slide sequence.

6. **The Growth Journey Pipeline**
   - Horizontal pipeline narrative scroller with drag-to-scroll & wheel control.

7. **Cinematic Reel Showcase**
   - Edge-to-edge full-bleed video showcase.
   - Tightly stacked project titles with active tag reveals.
   - Smooth video crossfade and depth scaling (`1.06 ? 1.0`).

8. **AI Throughout the Journey**
   - 40/60 sticky scroll layout with sticky category pills and scrollable glassmorphic feed.
   - Live number-counting metric animations.

9. **Grand Finale Closing Section**
   - Bold typography statement with brand accent styling.

---

## ??? Getting Started

### Prerequisites
- Node.js (v18+)
- npm or yarn

### Installation
```bash
# Clone the repository
git clone https://github.com/SibatSajjad20/company-portfolio.git
cd company-portfolio

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

---

## ??? Performance Optimizations

- **Universal Off-Screen Video Culling**: Automatic `IntersectionObserver` that pauses `<video>` elements when outside the viewport to maximize frame rates (60–120fps).
- **GPU Compositing Layer Lifecycle**: Dynamically applies `will-change: transform, opacity` during active animations and cleans it up on completion.
- **Tab Inactivity Optimization**: Pauses all tickers and video decoders when the tab is hidden.
- **Zero Reflows**: All animations are constrained strictly to `transform` (`translate3d`, `scale`, `rotate`) and `opacity`.

---

## ?? License
MIT
