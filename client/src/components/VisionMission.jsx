import React, { useState, useEffect, useRef } from 'react';

/* ============================================================
   CELESTIUS VISION & MISSION SHOWPIECE ANIMATIONS
   Shared between the Home (main) page and the We / Team page.
   ============================================================ */

/* --- SPARKLE CLUSTER COMPONENT (Inspired by Reference Graphic) ---
   Twinkling 4-dot rounded starburst in signature Cyan/Gold accents.
*/
function SparkleCluster({ x, y, color = "#38BDF8", size = 1, delay = false }) {
  return (
    <g 
      transform={`translate(${x}, ${y}) scale(${size})`} 
      className={`${delay ? 'animate-sparkle-twinkle-delay' : 'animate-sparkle-twinkle'} origin-center`}
    >
      <rect x="-2.5" y="-11" width="5" height="9" rx="2.5" fill={color} />
      <rect x="-2.5" y="2" width="5" height="9" rx="2.5" fill={color} />
      <rect x="-11" y="-2.5" width="9" height="5" rx="2.5" fill={color} />
      <rect x="2" y="-2.5" width="9" height="5" rx="2.5" fill={color} />
    </g>
  );
}

/* --- 1. VISION ANIMATION COMPONENT (Dark-Themed Celestial Astrolabe / Compass) ---
   Symbolizes: Vision, discovering direction, finding strengths.
   Design: Deep obsidian badge disc, 8-point navigational compass star, calibrated reticle rings,
   signature Celestius Gold and Cyan glowing accents, and twinkling sparkles.
*/
export function VisionAnimation({ inView = true }) {
  return (
    <div className="relative w-full max-w-[280px] sm:max-w-[320px] aspect-square flex items-center justify-center select-none">
      {/* Soft Gold Atmospheric Glow */}
      <div 
        className={`absolute inset-4 rounded-full bg-[#FFCC00]/10 blur-2xl pointer-events-none transition-opacity duration-1000 ${
          inView ? 'opacity-100' : 'opacity-0'
        }`} 
      />

      <svg 
        viewBox="0 0 320 320" 
        className={`w-full h-full relative z-10 overflow-visible drop-shadow-[0_16px_36px_rgba(0,0,0,0.65)] transition-all duration-1000 ${
          inView ? 'opacity-100 scale-100 filter-none' : 'opacity-0 scale-90 blur-sm'
        }`}
        fill="none"
      >
        <defs>
          <radialGradient id="vision-dark-disc" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#141926" />
            <stop offset="70%" stopColor="#0B0E17" />
            <stop offset="100%" stopColor="#07090F" />
          </radialGradient>

          <linearGradient id="vision-needle-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFCC00" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>

          <filter id="vision-dark-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* 1. Dark Themed Base Disc */}
        <circle 
          cx="160" 
          cy="160" 
          r="145" 
          fill="url(#vision-dark-disc)" 
          stroke="rgba(255, 204, 0, 0.28)" 
          strokeWidth="1.5" 
        />

        {/* Outer Calibrated Degree Ring */}
        <circle 
          cx="160" 
          cy="160" 
          r="128" 
          stroke="rgba(255, 255, 255, 0.12)" 
          strokeWidth="1" 
          strokeDasharray="3 6" 
        />

        {/* 2. Celestial Compass / Astrolabe Aperture */}
        <g className="animate-reticle-breath origin-center">
          {/* Outer Bold Dark Reticle Ring */}
          <circle 
            cx="160" 
            cy="160" 
            r="105" 
            stroke="#1E2638" 
            strokeWidth="7" 
            fill="none" 
          />

          {/* 4 Cardinal Crosshair Tick Marks (N, S, E, W - including the top line pointed out by user) */}
          {/* North (Top) Line */}
          <line x1="160" y1="48" x2="160" y2="76" stroke="rgba(255,255,255,0.45)" strokeWidth="3" strokeLinecap="round" />
          {/* South (Bottom) Line */}
          <line x1="160" y1="244" x2="160" y2="272" stroke="rgba(255,255,255,0.45)" strokeWidth="3" strokeLinecap="round" />
          {/* West (Left) Line */}
          <line x1="48" y1="160" x2="76" y2="160" stroke="rgba(255,255,255,0.45)" strokeWidth="3" strokeLinecap="round" />
          {/* East (Right) Line */}
          <line x1="244" y1="160" x2="272" y2="160" stroke="rgba(255,255,255,0.45)" strokeWidth="3" strokeLinecap="round" />

          {/* Middle Concentric Ring */}
          <circle 
            cx="160" 
            cy="160" 
            r="76" 
            stroke="rgba(56, 189, 248, 0.4)" 
            strokeWidth="3" 
            fill="none" 
            strokeDasharray="16 8" 
          />

          {/* Inner Glowing Cyan Reticle Ring */}
          <circle 
            cx="160" 
            cy="160" 
            r="48" 
            stroke="#38BDF8" 
            strokeWidth="5" 
            fill="none" 
            filter="url(#vision-dark-glow)" 
          />

          {/* Slow Rotating Navigational Compass Star (Finding Direction) */}
          <g className="origin-center animate-radar-slow">
            {/* 8-Point Compass Star Rays */}
            <polygon points="160,118 165,155 160,160 155,155" fill="url(#vision-needle-grad)" />
            <polygon points="160,202 165,165 160,160 155,165" fill="#38BDF8" />
            <polygon points="118,160 155,165 160,160 155,155" fill="rgba(255,255,255,0.4)" />
            <polygon points="202,160 165,165 160,160 165,155" fill="rgba(255,255,255,0.4)" />

            {/* Corner Star Diamonds */}
            <polygon points="132,132 155,157 157,155" fill="rgba(255,204,0,0.5)" />
            <polygon points="188,132 165,157 163,155" fill="rgba(255,204,0,0.5)" />
            <polygon points="132,188 155,163 157,165" fill="rgba(56,189,248,0.5)" />
            <polygon points="188,188 165,163 163,165" fill="rgba(56,189,248,0.5)" />

            {/* Center Gold Core */}
            <circle cx="160" cy="160" r="14" fill="#0B0E17" stroke="#FFCC00" strokeWidth="2.5" />
            <circle cx="160" cy="160" r="5" fill="#FFCC00" />
          </g>
        </g>

        {/* 3. Dark Themed Twinkling Sparkle Clusters */}
        <SparkleCluster x={248} y={72} color="#FFCC00" size={1.05} />
        <SparkleCluster x={72} y={248} color="#38BDF8" size={0.9} delay={true} />
      </svg>
    </div>
  );
}

/* --- 2. MISSION ANIMATION COMPONENT (Dark-Themed Target Bullseye & Action Dart) ---
   Symbolizes: Mission, hitting the target, building real projects, practical execution.
   Design: Deep obsidian badge disc, concentric target rings, pulsing gold/cyan bullseye,
   and a dynamic flight dart piercing dead-center with quick impact twang and shockwave ripples.
*/
export function MissionAnimation({ introCompleted = true }) {
  const [isInView, setIsInView] = useState(false);
  const [hasTriggered, setHasTriggered] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    if (!introCompleted) {
      setIsInView(false);
      setHasTriggered(false);
      return;
    }

    if (typeof IntersectionObserver === 'undefined') {
      setIsInView(true);
      setHasTriggered(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          // Trigger arrow strike with punchy kinetic delay after target enters view
          const timer = setTimeout(() => {
            setHasTriggered(true);
          }, 150);
          return () => clearTimeout(timer);
        } else {
          // Reset cleanly when scrolled out so scrolling back re-plays the strike
          setIsInView(false);
          setHasTriggered(false);
        }
      },
      {
        threshold: 0.25,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [introCompleted]);

  return (
    <div ref={containerRef} className="relative w-full max-w-[280px] sm:max-w-[320px] aspect-square flex items-center justify-center select-none">
      {/* Soft Cyan/Gold Atmospheric Glow */}
      <div 
        className={`absolute inset-4 rounded-full bg-[#38BDF8]/10 blur-2xl pointer-events-none transition-opacity duration-700 ${
          isInView ? 'opacity-100' : 'opacity-0'
        }`} 
      />

      <svg 
        viewBox="0 0 320 320" 
        className={`w-full h-full relative z-10 overflow-visible drop-shadow-[0_16px_36px_rgba(0,0,0,0.65)] transition-all duration-700 ${
          isInView ? 'opacity-100 scale-100 filter-none' : 'opacity-0 scale-95 blur-sm'
        }`}
        fill="none"
      >
        <defs>
          <radialGradient id="mission-dark-disc" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#141926" />
            <stop offset="70%" stopColor="#0B0E17" />
            <stop offset="100%" stopColor="#07090F" />
          </radialGradient>

          <filter id="mission-dark-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* 1. Dark Themed Base Disc */}
        <circle 
          cx="160" 
          cy="160" 
          r="145" 
          fill="url(#mission-dark-disc)" 
          stroke="rgba(56, 189, 248, 0.28)" 
          strokeWidth="1.5" 
        />

        {/* 2. Dynamic Bullseye Target with Rings */}
        <g className="animate-reticle-breath origin-center">
          {/* Outer Target Track */}
          <circle 
            cx="160" 
            cy="160" 
            r="108" 
            stroke="#1E2638" 
            strokeWidth="7" 
            fill="none" 
          />

          {/* Middle Target Ring in Celestius Gold */}
          <circle 
            cx="160" 
            cy="160" 
            r="78" 
            stroke="rgba(255, 204, 0, 0.45)" 
            strokeWidth="4" 
            fill="none" 
          />

          {/* Inner Accent Ring in Electric Cyan */}
          <circle 
            cx="160" 
            cy="160" 
            r="50" 
            stroke="#38BDF8" 
            strokeWidth="5" 
            fill="none" 
            filter="url(#mission-dark-glow)" 
          />

          {/* Scroll-Triggered Impact Shockwave Rings (Expanding outward on arrow impact) */}
          {hasTriggered && (
            <>
              <circle cx="160" cy="160" r="48" fill="none" stroke="#FFCC00" className="animate-impact-shockwave-1" />
              <circle cx="160" cy="160" r="48" fill="none" stroke="#38BDF8" className="animate-impact-shockwave-2" />
            </>
          )}

          {/* Concentric Bullseye Core (Pulsing Energy Target) */}
          <g className={`origin-center ${hasTriggered ? 'animate-bullseye-pulse' : ''}`}>
            <circle cx="160" cy="160" r="24" fill="#FFCC00" filter="url(#mission-dark-glow)" />
            <circle cx="160" cy="160" r="14" fill="#0B0E17" />
            <circle cx="160" cy="160" r="6" fill="#38BDF8" />
          </g>

          {/* Dynamic Action Arrow Striking Dead-Center on Scroll */}
          <g transform="translate(160, 160) rotate(-45)">
            <g className={hasTriggered ? 'animate-arrow-flight' : 'opacity-0'}>
              <g className={hasTriggered ? 'animate-arrow-twang' : ''}>
                {/* Bold Solid Arrow Shaft - High Contrast Dual-Layer */}
                <line x1="0" y1="-2" x2="0" y2="-100" stroke="#FFCC00" strokeWidth="5.5" strokeLinecap="round" />
                <line x1="0" y1="-2" x2="0" y2="-100" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />

                {/* Aerodynamic Arrow Head (embedded dead-center in bullseye) */}
                <polygon points="0,2 -9,-20 0,-15 9,-20" fill="#FFFFFF" filter="url(#mission-dark-glow)" />
                <polygon points="0,-2 -6,-18 0,-14 6,-18" fill="#FFCC00" />

                {/* Arrow Fletching / Fins (Clean Aerodynamic Feathers) */}
                <polygon points="0,-72 -14,-86 0,-82" fill="#FFCC00" />
                <polygon points="0,-72 14,-86 0,-82" fill="#FFCC00" />
                <polygon points="0,-82 -14,-96 0,-92" fill="#38BDF8" />
                <polygon points="0,-82 14,-96 0,-92" fill="#38BDF8" />

                {/* Arrow Nock Cap */}
                <circle cx="0" cy="-98" r="3.5" fill="#FFFFFF" />
              </g>
            </g>
          </g>

          {/* Scroll Impact Burst Sparks */}
          {hasTriggered && (
            <g key={hasTriggered ? 'sparks-active' : 'sparks-idle'}>
              <circle r="2.2" fill="#FFFFFF">
                <animate attributeName="cx" values="160; 136" begin="0.22s" dur="0.6s" fill="freeze" />
                <animate attributeName="cy" values="160; 140" begin="0.22s" dur="0.6s" fill="freeze" />
                <animate attributeName="opacity" values="0; 1; 0" keyTimes="0; 0.25; 1" begin="0.22s" dur="0.6s" fill="freeze" />
                <animate attributeName="r" values="1; 2.5; 0.5" keyTimes="0; 0.3; 1" begin="0.22s" dur="0.6s" fill="freeze" />
              </circle>
              <circle r="2.5" fill="#FFCC00">
                <animate attributeName="cx" values="160; 184" begin="0.22s" dur="0.6s" fill="freeze" />
                <animate attributeName="cy" values="160; 138" begin="0.22s" dur="0.6s" fill="freeze" />
                <animate attributeName="opacity" values="0; 1; 0" keyTimes="0; 0.25; 1" begin="0.22s" dur="0.6s" fill="freeze" />
                <animate attributeName="r" values="1; 3; 0.5" keyTimes="0; 0.3; 1" begin="0.22s" dur="0.6s" fill="freeze" />
              </circle>
              <circle r="2.2" fill="#38BDF8">
                <animate attributeName="cx" values="160; 180" begin="0.22s" dur="0.65s" fill="freeze" />
                <animate attributeName="cy" values="160; 180" begin="0.22s" dur="0.65s" fill="freeze" />
                <animate attributeName="opacity" values="0; 1; 0" keyTimes="0; 0.25; 1" begin="0.22s" dur="0.65s" fill="freeze" />
                <animate attributeName="r" values="1; 2.5; 0.5" keyTimes="0; 0.3; 1" begin="0.22s" dur="0.65s" fill="freeze" />
              </circle>
              <circle r="2" fill="#FFCC00">
                <animate attributeName="cx" values="160; 138" begin="0.22s" dur="0.6s" fill="freeze" />
                <animate attributeName="cy" values="160; 182" begin="0.22s" dur="0.6s" fill="freeze" />
                <animate attributeName="opacity" values="0; 1; 0" keyTimes="0; 0.25; 1" begin="0.22s" dur="0.6s" fill="freeze" />
              </circle>
              <circle r="1.8" fill="#FFFFFF">
                <animate attributeName="cx" values="160; 160" begin="0.24s" dur="0.55s" fill="freeze" />
                <animate attributeName="cy" values="160; 130" begin="0.24s" dur="0.55s" fill="freeze" />
                <animate attributeName="opacity" values="0; 1; 0" keyTimes="0; 0.25; 1" begin="0.24s" dur="0.55s" fill="freeze" />
              </circle>
              <circle r="2" fill="#38BDF8">
                <animate attributeName="cx" values="160; 188" begin="0.24s" dur="0.55s" fill="freeze" />
                <animate attributeName="cy" values="160; 160" begin="0.24s" dur="0.55s" fill="freeze" />
                <animate attributeName="opacity" values="0; 1; 0" keyTimes="0; 0.25; 1" begin="0.24s" dur="0.55s" fill="freeze" />
              </circle>
            </g>
          )}

          {/* Circular Target Tick Marks at Quadrants */}
          <circle cx="160" cy="52" r="3.5" fill="#38BDF8" />
          <circle cx="160" cy="268" r="3.5" fill="#38BDF8" />
          <circle cx="52" cy="160" r="3.5" fill="#FFCC00" />
          <circle cx="268" cy="160" r="3.5" fill="#FFCC00" />
        </g>

        {/* 3. Dark Themed Twinkling Sparkles (Opposite Corners) */}
        <SparkleCluster x={68} y={76} color="#38BDF8" size={1.05} />
        <SparkleCluster x={252} y={244} color="#FFCC00" size={0.9} delay={true} />
      </svg>
    </div>
  );
}
