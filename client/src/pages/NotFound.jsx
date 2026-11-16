import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ArrowLeft,
  Calendar,
  Users,
  UserPlus,
  Mail,
  CornerDownLeft,
  MousePointer2
} from 'lucide-react';

/* ============================================================
   CELESTIUS 404 — "SIGNAL LOST" DOT-MATRIX CONSOLE
   A Nothing-OS inspired interactive glyph matrix: the 404 is
   punched into a live dot grid that reacts to the cursor, gets
   swept by a scanning beam, ripples on tap, and glitches on a
   loop. Paired with a terminal trace of the route that failed.
   ============================================================ */

// 5x7 dot-matrix glyph bitmaps (terminal slashed zero for flavour)
const GLYPHS = {
  '4': ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'],
  '0': ['.###.', '#..##', '#.#.#', '#.#.#', '#.#.#', '##..#', '.###.']
};

const GLYPH_W = 5;
const GLYPH_H = 7;
const GOLD = [255, 204, 0];
const CYAN = [56, 189, 248];

function DotMatrix404({ reducedMotion = false }) {
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const pointerRef = useRef({ x: -9999, y: -9999, active: false });
  const ripplesRef = useRef([]);
  const rafRef = useRef(null);

  const spawnRipple = useCallback((clientX, clientY) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    ripplesRef.current.push({
      x: clientX - rect.left,
      y: clientY - rect.top,
      born: performance.now()
    });
    if (ripplesRef.current.length > 6) ripplesRef.current.shift();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let spacing = 16;
    let cols = 0;
    let rows = 0;
    let offsetX = 0;
    let offsetY = 0;
    let glyphCol = 0;
    let glyphRow = 0;
    let glyphMask = new Set();

    const buildGlyphMask = () => {
      glyphMask = new Set();
      const word = '404';
      const totalW = word.length * GLYPH_W + (word.length - 1);
      glyphCol = Math.floor((cols - totalW) / 2);
      glyphRow = Math.floor((rows - GLYPH_H) / 2);
      word.split('').forEach((char, index) => {
        const bitmap = GLYPHS[char];
        if (!bitmap) return;
        const baseCol = glyphCol + index * (GLYPH_W + 1);
        bitmap.forEach((line, r) => {
          line.split('').forEach((cell, c) => {
            if (cell === '#') glyphMask.add(`${baseCol + c}:${glyphRow + r}`);
          });
        });
      });
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = wrap.clientWidth;
      height = wrap.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Spacing chosen so the 17x7 glyph block always breathes inside the stage
      spacing = Math.max(7, Math.min(22, Math.min(width / 23, height / 11)));
      cols = Math.max(GLYPH_W * 3 + 2, Math.floor(width / spacing));
      rows = Math.max(GLYPH_H + 2, Math.floor(height / spacing));
      offsetX = (width - (cols - 1) * spacing) / 2;
      offsetY = (height - (rows - 1) * spacing) / 2;
      buildGlyphMask();
    };

    resize();

    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    if (observer) observer.observe(wrap);
    else window.addEventListener('resize', resize);

    const rgba = (channels, alpha) =>
      `rgba(${channels[0]}, ${channels[1]}, ${channels[2]}, ${alpha})`;

    let glitchUntil = 0;
    let glitchColumn = -1;
    let nextGlitch = performance.now() + 1800;

    const draw = (now) => {
      ctx.clearRect(0, 0, width, height);

      const pointer = pointerRef.current;
      const pointerRadius = spacing * 7;

      // Scanning beam travels left to right on a slow loop
      const sweepPeriod = 5200;
      const sweepX = reducedMotion
        ? -9999
        : ((now % sweepPeriod) / sweepPeriod) * (width + spacing * 12) - spacing * 6;
      const sweepWidth = spacing * 2.6;

      // Periodic glyph glitch: one matrix column shears sideways briefly
      if (!reducedMotion && now > nextGlitch) {
        glitchUntil = now + 150;
        glitchColumn = glyphCol + Math.floor(Math.random() * (GLYPH_W * 3 + 2));
        nextGlitch = now + 1600 + Math.random() * 2400;
      }
      const glitching = now < glitchUntil;

      // Retire finished ripples
      ripplesRef.current = ripplesRef.current.filter((r) => now - r.born < 1100);

      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows; r++) {
          const isGlyph = glyphMask.has(`${c}:${r}`);
          let x = offsetX + c * spacing;
          let y = offsetY + r * spacing;

          let energy = 0;

          // Cursor proximity field
          if (pointer.active) {
            const dx = x - pointer.x;
            const dy = y - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist < pointerRadius) {
              energy = Math.max(energy, 1 - dist / pointerRadius);
            }
          }

          // Scan beam field
          const beamDist = Math.abs(x - sweepX);
          if (beamDist < sweepWidth) {
            energy = Math.max(energy, (1 - beamDist / sweepWidth) * 0.75);
          }

          // Tap ripple rings
          for (const ripple of ripplesRef.current) {
            const age = (now - ripple.born) / 1100;
            const ringRadius = age * Math.max(width, height) * 0.75;
            const dist = Math.hypot(x - ripple.x, y - ripple.y);
            const band = Math.abs(dist - ringRadius);
            if (band < spacing * 1.6) {
              energy = Math.max(
                energy,
                (1 - band / (spacing * 1.6)) * (1 - age)
              );
            }
          }

          let channels = GOLD;

          if (glitching && isGlyph && c === glitchColumn) {
            x += spacing * 0.45;
            channels = CYAN;
            energy = Math.max(energy, 0.85);
          }

          if (isGlyph) {
            const pulse = reducedMotion
              ? 0
              : Math.sin(now / 620 + (c + r) * 0.35) * 0.12;
            const radius = spacing * 0.3 + energy * spacing * 0.2 + pulse;
            ctx.beginPath();
            ctx.arc(x, y, Math.max(1, radius), 0, Math.PI * 2);
            ctx.fillStyle = rgba(channels, 0.82 + energy * 0.18);
            ctx.shadowColor = rgba(channels, 0.55 + energy * 0.4);
            ctx.shadowBlur = 8 + energy * 14;
            ctx.fill();
            ctx.shadowBlur = 0;

            if (energy > 0.45) {
              ctx.beginPath();
              ctx.arc(x, y, Math.max(0.8, radius * 0.4), 0, Math.PI * 2);
              ctx.fillStyle = `rgba(255, 255, 255, ${(energy - 0.45) * 1.6})`;
              ctx.fill();
            }
          } else {
            const radius = spacing * 0.075 + energy * spacing * 0.16;
            ctx.beginPath();
            ctx.arc(x, y, Math.max(0.6, radius), 0, Math.PI * 2);
            ctx.fillStyle =
              energy > 0.04
                ? rgba(GOLD, 0.06 + energy * 0.72)
                : 'rgba(255, 255, 255, 0.055)';
            ctx.fill();
          }
        }
      }

      rafRef.current = requestAnimationFrame(draw);
    };

    rafRef.current = requestAnimationFrame(draw);

    const handleMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      pointerRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        active: true
      };
    };
    const handleLeave = () => {
      pointerRef.current = { x: -9999, y: -9999, active: false };
    };
    const handleTouch = (e) => {
      const touch = e.touches && e.touches[0];
      if (!touch) return;
      const rect = canvas.getBoundingClientRect();
      pointerRef.current = {
        x: touch.clientX - rect.left,
        y: touch.clientY - rect.top,
        active: true
      };
    };

    canvas.addEventListener('mousemove', handleMove);
    canvas.addEventListener('mouseleave', handleLeave);
    canvas.addEventListener('touchmove', handleTouch, { passive: true });
    canvas.addEventListener('touchend', handleLeave);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (observer) observer.disconnect();
      else window.removeEventListener('resize', resize);
      canvas.removeEventListener('mousemove', handleMove);
      canvas.removeEventListener('mouseleave', handleLeave);
      canvas.removeEventListener('touchmove', handleTouch);
      canvas.removeEventListener('touchend', handleLeave);
    };
  }, [reducedMotion]);

  return (
    <div
      ref={wrapRef}
      onClick={(e) => spawnRipple(e.clientX, e.clientY)}
      onTouchStart={(e) => {
        const touch = e.touches && e.touches[0];
        if (touch) spawnRipple(touch.clientX, touch.clientY);
      }}
      className="relative w-full h-[220px] sm:h-[300px] lg:h-[340px] cursor-crosshair"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
}

/* --- Terminal trace readout: types out the failed route lookup --- */
function TraceConsole({ path, reducedMotion = false }) {
  const lines = [
    `$ celestius --locate "${path}"`,
    '> scanning route manifest .......... 0 matches',
    '! signal lost // the page drifted out of orbit',
    '> nearest reachable nodes resolved below'
  ];

  const full = lines.join('\n');
  const [typed, setTyped] = useState(reducedMotion ? full : '');

  useEffect(() => {
    if (reducedMotion) {
      setTyped(full);
      return;
    }
    setTyped('');
    let index = 0;
    const timer = setInterval(() => {
      index += 1;
      setTyped(full.slice(0, index));
      if (index >= full.length) clearInterval(timer);
    }, 18);
    return () => clearInterval(timer);
  }, [full, reducedMotion]);

  const renderedLines = typed.split('\n');

  return (
    <div className="w-full rounded-2xl border border-white/10 bg-black/50 backdrop-blur-sm overflow-hidden text-left">
      {/* Console title bar */}
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/10 bg-white/[0.02]">
        <span className="w-2 h-2 rounded-full bg-[#FFCC00]/80" />
        <span className="w-2 h-2 rounded-full bg-white/20" />
        <span className="w-2 h-2 rounded-full bg-white/20" />
        <span className="ml-2 font-mono text-[10px] sm:text-[11px] tracking-[0.2em] text-zinc-500 uppercase">
          route-trace.log
        </span>
      </div>

      {/* Log body */}
      <div className="px-4 py-3.5 font-mono text-[11px] sm:text-xs leading-relaxed space-y-1 min-h-[104px]">
        {renderedLines.map((line, i) => (
          <div
            key={i}
            className={
              line.startsWith('!')
                ? 'text-[#FFCC00] break-all'
                : line.startsWith('$')
                ? 'text-zinc-200 break-all'
                : 'text-zinc-500 break-all'
            }
          >
            {line}
            {i === renderedLines.length - 1 && (
              <span className="inline-block w-[7px] h-[13px] translate-y-[2px] ml-1 bg-[#FFCC00] animate-pulse" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function NotFound({ setActivePage }) {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(query.matches);
    const onChange = (e) => setReducedMotion(e.matches);
    query.addEventListener?.('change', onChange);
    return () => query.removeEventListener?.('change', onChange);
  }, []);

  const navigate = (page) => {
    if (typeof setActivePage === 'function') {
      setActivePage(page);
    } else {
      window.location.href = page === 'home' ? '/' : `/${page}`;
    }
    window.scrollTo(0, 0);
  };

  // Keyboard escape hatch: press H (or Enter) to launch back home
  useEffect(() => {
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target && e.target.tagName) || '';
      // Never hijack typing or an already-focused control (buttons, links, inputs)
      if (['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'A'].includes(tag)) return;
      if (e.target && e.target.isContentEditable) return;
      if (e.key === 'h' || e.key === 'H' || e.key === 'Enter') {
        navigate('home');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Sanitised copy of the route the visitor actually asked for
  const requestedPath = (() => {
    const raw =
      typeof window !== 'undefined'
        ? `${window.location.pathname}${window.location.search}`
        : '/unknown';
    const clean = raw.replace(/[\u0000-\u001F<>"'`]/g, '').trim() || '/';
    return clean.length > 46 ? `${clean.slice(0, 46)}…` : clean;
  })();

  const destinations = [
    { id: 'events', label: 'EVENTS', hint: 'Hackathons & showcases', icon: Calendar },
    { id: 'team', label: 'WE', hint: 'Vision, mission & crew', icon: Users },
    { id: 'recruitment', label: 'RECRUITMENT', hint: 'Roles & intake tracks', icon: UserPlus },
    { id: 'contact', label: 'CONTACT', hint: 'Reach the core team', icon: Mail }
  ];

  return (
    <div className="relative min-h-[78vh] flex items-center justify-center px-4 sm:px-6 py-16 sm:py-20 select-none overflow-hidden">
      {/* Ambient gold bloom consistent with Home / Team staging */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[32rem] h-[32rem] bg-[#FFCC00]/[0.055] rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 w-full max-w-5xl mx-auto">

        {/* Status chip */}
        <div className="flex justify-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.03] border border-white/10 font-mono text-[10px] sm:text-xs text-zinc-400">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FFCC00] opacity-75" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#FFCC00]" />
            </span>
            <span className="tracking-[0.22em]">STATUS // 404 — NO ROUTE</span>
          </div>
        </div>

        {/* Interactive dot-matrix 404 stage */}
        <DotMatrix404 reducedMotion={reducedMotion} />

        {/* Headline */}
        <div className="text-center space-y-3 -mt-2">
          <h1
            className="font-ndot text-4xl sm:text-6xl lg:text-7xl text-white uppercase tracking-wider leading-none"
            style={{ fontFamily: "'VT323', monospace" }}
          >
            SIGNAL <span className="text-[#FFCC00]">LOST</span>
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 leading-relaxed font-sans max-w-xl mx-auto">
            This page is not on any Celestius orbit. It may have been moved,
            renamed, or never forged at all — but everything else is still
            running.
          </p>
          <p className="font-mono text-[10px] sm:text-[11px] text-zinc-600 tracking-[0.2em] uppercase inline-flex items-center gap-2">
            <MousePointer2 className="w-3 h-3" />
            Move or tap the matrix to disturb the grid
          </p>
        </div>

        {/* Trace console + recovery routes */}
        <div className="mt-9 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">

          {/* Left: terminal trace */}
          <div className="lg:col-span-6">
            <TraceConsole path={requestedPath} reducedMotion={reducedMotion} />
          </div>

          {/* Right: suggested destinations */}
          <div className="lg:col-span-6 space-y-3">
            <p className="font-mono text-[10px] sm:text-[11px] text-zinc-500 tracking-[0.22em] uppercase">
              // REACHABLE NODES
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {destinations.map(({ id, label, hint, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => navigate(id)}
                  className="group flex items-center gap-3 px-4 py-3 rounded-xl bg-white/[0.03] border border-white/10 text-left hover:border-[#FFCC00]/50 hover:bg-[#FFCC00]/[0.06] active:scale-[0.98] transition-all duration-300 cursor-pointer"
                >
                  <span className="shrink-0 w-8 h-8 rounded-lg bg-black/50 border border-white/10 flex items-center justify-center text-zinc-400 group-hover:text-[#FFCC00] group-hover:border-[#FFCC00]/40 transition-colors">
                    <Icon className="w-3.5 h-3.5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-mono text-[11px] font-bold tracking-wider text-zinc-200 group-hover:text-white transition-colors">
                      {label}
                    </span>
                    <span className="block text-[10px] sm:text-[11px] text-zinc-500 truncate">
                      {hint}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Primary recovery action */}
        <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={() => navigate('home')}
            className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#FFCC00] text-black font-mono text-xs sm:text-sm font-bold tracking-wide hover:bg-white active:scale-95 transition-all duration-300 shadow-[0_0_24px_rgba(255,204,0,0.22)] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>BACK TO HOME</span>
          </button>

          <span className="font-mono text-[10px] sm:text-[11px] text-zinc-600 inline-flex items-center gap-1.5 tracking-wider">
            <CornerDownLeft className="w-3 h-3" />
            or press
            <kbd className="px-1.5 py-0.5 rounded border border-white/15 bg-white/[0.04] text-zinc-400">H</kbd>
          </span>
        </div>

      </div>
    </div>
  );
}
