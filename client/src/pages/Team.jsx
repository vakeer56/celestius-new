import React, { useState, useEffect, useRef } from 'react';
import { 
  Github, 
  Linkedin, 
  Search,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { teamData } from '../data/teamData';
import logoImg from '../assets/logo.png';

// Dynamic Bi-directional Scroll Reveal Component
function ScrollReveal({
  children,
  animation = 'fade-up',
  delay = 0,
  duration = 600,
  threshold = 0.05,
  className = '',
  style = {},
  introCompleted = true
}) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (!introCompleted) {
      setIsVisible(false);
      return;
    }

    // Check immediately if element is already within viewport on page reload or navigation
    const checkImmediate = () => {
      const rect = el.getBoundingClientRect();
      const windowHeight = window.innerHeight || document.documentElement.clientHeight;
      if (rect.top <= windowHeight + 100 && rect.bottom >= -100) {
        setTimeout(() => {
          setIsVisible(true);
        }, 60);
      }
    };

    checkImmediate();

    if (typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      {
        threshold: 0.01,
        rootMargin: '100px 0px 100px 0px'
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [introCompleted]);

  const getHiddenTransform = () => {
    switch (animation) {
      case 'fade-up':
        return 'translate3d(0, 28px, 0) scale(0.97)';
      case 'fade-down':
        return 'translate3d(0, -28px, 0) scale(0.97)';
      case 'zoom-in':
        return 'scale(0.94)';
      case 'fade':
      default:
        return 'none';
    }
  };

  const animStyle = {
    opacity: isVisible ? 1 : 0,
    transform: isVisible ? 'translate3d(0, 0, 0) scale(1)' : getHiddenTransform(),
    filter: isVisible ? 'blur(0px)' : 'blur(3px)',
    transition: `opacity ${duration}ms cubic-bezier(0.16, 1, 0.3, 1), transform ${duration}ms cubic-bezier(0.16, 1, 0.3, 1), filter ${duration}ms cubic-bezier(0.16, 1, 0.3, 1)`,
    transitionDelay: isVisible ? `${delay}ms` : '0ms',
    willChange: 'transform, opacity, filter',
    ...style
  };

  return (
    <div ref={ref} className={className} style={animStyle}>
      {typeof children === 'function' ? children({ isVisible }) : children}
    </div>
  );
}

// 4 Category Themes aligned with Celestius Brand Gold/Amber (#FFCC00)
const CATEGORY_CONFIG = {
  leadership: {
    label: "LEADERSHIP",
    accent: "#D97706", // Rich amber for high contrast text on white
    bannerAccent: "#FFCC00",
    bannerBg: "linear-gradient(135deg, #FFCC00 0%, #F59E0B 45%, #D97706 100%)",
    glow: "hover:shadow-[0_20px_50px_rgba(255,204,0,0.32)]"
  },
  technical: {
    label: "TECHNICAL",
    accent: "#D97706",
    bannerAccent: "#FFCC00",
    bannerBg: "linear-gradient(135deg, #FFCC00 0%, #F59E0B 45%, #D97706 100%)",
    glow: "hover:shadow-[0_20px_50px_rgba(255,204,0,0.32)]"
  },
  events: {
    label: "EVENTS",
    accent: "#D97706",
    bannerAccent: "#FFCC00",
    bannerBg: "linear-gradient(135deg, #FFCC00 0%, #F59E0B 45%, #D97706 100%)",
    glow: "hover:shadow-[0_20px_50px_rgba(255,204,0,0.32)]"
  },
  creative: {
    label: "CREATIVE & COMMS",
    accent: "#D97706",
    bannerAccent: "#FFCC00",
    bannerBg: "linear-gradient(135deg, #FFCC00 0%, #F59E0B 45%, #D97706 100%)",
    glow: "hover:shadow-[0_20px_50px_rgba(255,204,0,0.32)]"
  }
};

export default function Team({ introCompleted = true, setActivePage }) {
  const [searchQuery, setSearchQuery] = useState('');

  // Handle auto-scroll to community section if hash or state demands it
  useEffect(() => {
    if (window.location.hash === '#community' || window.location.hash === '#community-section') {
      const timer = setTimeout(() => {
        const el = document.getElementById('community-section');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 150);
      return () => clearTimeout(timer);
    }
  }, []);

  // Extract initials helper
  const getInitials = (name) => {
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  // Split name into first and remaining words for two-tone typography
  const splitName = (name) => {
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return { first: parts[0], last: '' };
    return { first: parts[0], last: parts.slice(1).join(' ') };
  };

  // Helper to check if a valid personal GitHub profile was provided
  const isValidGithubUrl = (url) => {
    if (!url || typeof url !== 'string') return false;
    const clean = url.trim().replace(/\/+$/, '').toLowerCase();
    return (
      clean.length > 0 &&
      clean !== 'https://github.com' &&
      clean !== 'http://github.com' &&
      clean !== 'https://www.github.com' &&
      clean !== 'http://www.github.com' &&
      clean !== '#'
    );
  };

  // Helper to check if a valid personal LinkedIn profile was provided
  const isValidLinkedinUrl = (url) => {
    if (!url || typeof url !== 'string') return false;
    const clean = url.trim().replace(/\/+$/, '').toLowerCase();
    return (
      clean.length > 0 &&
      clean !== 'https://linkedin.com' &&
      clean !== 'http://linkedin.com' &&
      clean !== 'https://www.linkedin.com' &&
      clean !== 'http://www.linkedin.com' &&
      clean !== 'https://linkedin.com/in' &&
      clean !== 'https://www.linkedin.com/in' &&
      clean !== '#'
    );
  };

  const filteredMembers = teamData.filter((member) => {
    return searchQuery === '' || 
      member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.role.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-28 sm:pt-36 pb-28 text-left space-y-10 sm:space-y-12 select-none">
      
      {/* Page Header: Centered "KNOW ABOUT US" Title */}
      <section className="relative text-center pt-2">
        <ScrollReveal animation="fade-up" delay={0} introCompleted={introCompleted}>
          <h1 
            className="font-ndot text-4xl sm:text-6xl lg:text-7xl text-white tracking-wider uppercase leading-none"
            style={{ fontFamily: "'VT323', monospace" }}
          >
            KNOW ABOUT <span className="text-[#FFCC00]">US</span>
          </h1>
        </ScrollReveal>

        {/* Horizontal Line Divider tightly framed under header */}
        <div className="w-full border-b border-white/10 mt-5 sm:mt-7" />
      </section>

      {/* 1. CREW DIRECTORY & ACCESS BADGES */}
      <section id="community-section" className="relative pt-2 sm:pt-4 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <ScrollReveal animation="fade-up" delay={50} introCompleted={introCompleted}>
            <div className="space-y-2">
              <h2 
                className="font-ndot text-4xl sm:text-5xl lg:text-6xl text-white tracking-wider uppercase leading-none"
                style={{ fontFamily: "'VT323', monospace" }}
              >
                OUR TECH <span className="text-[#FFCC00]">COMMUNITY</span>
              </h2>
            </div>
          </ScrollReveal>

          {/* Sizable, High-End Futuristic Search Bar */}
          <ScrollReveal animation="fade-up" delay={100} className="w-full md:w-auto" introCompleted={introCompleted}>
            <div className="relative w-full md:w-80 lg:w-96 group">
              <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#FFCC00]/20 via-sky-400/20 to-transparent opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-300 blur-sm pointer-events-none" />
              <div className="relative flex items-center bg-[#0e121d]/85 backdrop-blur-md border border-white/15 group-hover:border-[#FFCC00]/40 group-focus-within:border-[#FFCC00] rounded-xl transition-all duration-300 shadow-inner">
                <Search className="w-4 h-4 ml-4 text-zinc-400 group-focus-within:text-[#FFCC00] transition-colors shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search crew by name or role..."
                  className="w-full px-3.5 py-3 bg-transparent text-sm font-mono text-white placeholder-zinc-500 focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="mr-3 p-1 rounded-md text-zinc-500 hover:text-white hover:bg-white/10 transition-colors text-xs font-mono"
                    title="Clear search"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 3. Authentic ID Cards Grid (Faithfully Inspired by Reference Image) */}
      <section className="relative">
        {filteredMembers.length === 0 ? (
          <div className="py-20 text-center space-y-3 font-mono">
            <p className="text-zinc-500 text-sm">NO CREW MEMBERS FOUND MATCHING "{searchQuery.toUpperCase()}"</p>
            <button
              onClick={() => setSearchQuery('')}
              className="text-xs text-[#FFCC00] underline uppercase hover:text-white transition-colors"
            >
              CLEAR SEARCH
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredMembers.map((member, index) => {
              const config = CATEGORY_CONFIG[member.category] || CATEGORY_CONFIG.technical;
              const initials = getInitials(member.name);
              const { first, last } = splitName(member.name);

              return (
                <ScrollReveal
                  key={member.id}
                  animation="fade-up"
                  delay={(index % 4) * 60}
                  className="h-full"
                  introCompleted={introCompleted}
                >
                  {/* Outer Translucent Acrylic Badge Pouch Holder */}
                  <div
                    className="group relative rounded-[32px] p-2.5 sm:p-3 bg-[#E2E8F0] border border-white/80 shadow-[0_20px_50px_rgba(0,0,0,0.5)] transition-all duration-200 ease-out hover:-translate-y-2 hover:shadow-[0_25px_55px_rgba(0,0,0,0.55),0_0_35px_rgba(255,204,0,0.25)] flex flex-col justify-between h-full select-none will-change-transform"
                  >
                    {/* Top Lanyard Clip Bar with 3 Punch Holes */}
                    <div className="pt-1 pb-3 flex items-center justify-center gap-3 pointer-events-none">
                      {/* Left Circular Punch Hole */}
                      <div className="w-3 h-3 rounded-full bg-zinc-800/80 border border-zinc-600/40 shadow-inner" />
                      
                      {/* Center Wide Oval Lanyard Slot */}
                      <div className="w-14 h-3.5 rounded-full bg-zinc-800/80 border border-zinc-600/40 shadow-inner flex items-center justify-center">
                        <div className="w-7 h-1 rounded-full bg-zinc-600/40" />
                      </div>

                      {/* Right Circular Punch Hole */}
                      <div className="w-3 h-3 rounded-full bg-zinc-800/80 border border-zinc-600/40 shadow-inner" />
                    </div>

                    {/* Inner Physical ID Card */}
                    <div className="relative rounded-[22px] overflow-hidden bg-white shadow-md flex flex-col justify-between flex-1">
                      
                      {/* TOP SECTION: Celestius Brand Gold/Amber Header with Logo & Brand Name */}
                      <div 
                        className="relative overflow-hidden pt-4 pb-14 px-4 text-center"
                        style={{ background: config.bannerBg }}
                      >
                        {/* Refined Club Logo & Tech Community Subtitle */}
                        <div className="relative z-10 flex flex-col items-center justify-center pt-0.5 pb-1">
                          <img 
                            src={logoImg} 
                            alt="Celestius Logo" 
                            className="h-8 sm:h-9 w-auto object-contain drop-shadow-sm" 
                          />
                          <span className="font-mono text-[9px] font-black text-black tracking-[0.22em] uppercase mt-1 select-none">
                            TECH COMMUNITY
                          </span>
                        </div>

                        {/* Smooth Organic Layered Wave Dividing Header and Body */}
                        <svg 
                          viewBox="0 0 300 65" 
                          preserveAspectRatio="none" 
                          className="absolute -bottom-0.5 inset-x-0 w-full h-12 pointer-events-none z-10"
                        >
                          {/* Soft Amber Shadow Wave */}
                          <path 
                            d="M 0,15 C 80,45 150,15 220,35 C 260,45 285,30 300,20 L 300,65 L 0,65 Z" 
                            fill="#FEF3C7" 
                          />
                          {/* Main White Cut Wave */}
                          <path 
                            d="M 0,25 C 70,50 140,25 210,40 C 255,50 280,35 300,25 L 300,65 L 0,65 Z" 
                            fill="#FFFFFF" 
                          />
                        </svg>
                      </div>

                      {/* CENTER CIRCULAR PORTRAIT AVATAR (Overlapping the Wave Boundary) */}
                      <div className="relative -mt-12 z-20 flex flex-col items-center pointer-events-none">
                        <div className="w-24 h-24 rounded-full p-1 bg-white shadow-[0_8px_20px_rgba(0,0,0,0.15)] flex items-center justify-center">
                          <div 
                            className="w-full h-full rounded-full overflow-hidden flex items-center justify-center shadow-inner"
                            style={{ background: config.bannerBg }}
                          >
                            {member.image ? (
                              <img
                                src={member.image}
                                alt={`${member.name}, ${member.role}`}
                                className="w-full h-full object-cover object-top"
                                loading="lazy"
                              />
                            ) : (
                              <span
                                className="font-ndot text-3xl sm:text-4xl text-black font-bold tracking-wider leading-none select-none"
                                style={{ fontFamily: "'VT323', monospace" }}
                              >
                                {initials}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* LOWER SECTION: Name & Role Designation (No truncation, complete full name) */}
                      <div className="px-3 pt-3 pb-2 text-center space-y-1 relative z-20 min-h-[72px] flex flex-col justify-center">
                        {/* Member Full Name */}
                        <h3 
                          className="text-base sm:text-[17px] font-bold uppercase tracking-tight text-zinc-900 leading-snug flex flex-wrap items-center justify-center gap-x-1.5"
                          title={member.name}
                        >
                          <span>{first}</span>
                          {last && <span style={{ color: config.accent }}>{last}</span>}
                        </h3>

                        {/* Designation / Role */}
                        <p className="text-xs sm:text-[13px] font-semibold tracking-wide text-zinc-600 uppercase leading-snug">
                          {member.role}
                        </p>
                      </div>

                      {/* HANDLES: ONLY GitHub & LinkedIn Links */}
                      {(() => {
                        const hasGithub = isValidGithubUrl(member.github);
                        const hasLinkedin = isValidLinkedinUrl(member.linkedin);

                        return (
                          <div className="px-4 pt-2 pb-3 flex items-center justify-center gap-2 relative z-20">
                            {/* GitHub Handle */}
                            {hasGithub ? (
                              <a
                                href={member.github}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-full bg-zinc-100 hover:bg-zinc-200 border border-zinc-200 text-zinc-800 hover:text-black font-mono text-[10px] font-bold uppercase tracking-wider transition-colors duration-150 active:scale-95 shadow-sm cursor-pointer"
                                title={`${member.name}'s GitHub`}
                              >
                                <Github className="w-3.5 h-3.5 text-zinc-700" />
                                <span>GITHUB</span>
                              </a>
                            ) : (
                              <span
                                className="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-full bg-zinc-100/60 border border-zinc-200/50 text-zinc-400 font-mono text-[10px] font-bold uppercase tracking-wider opacity-45 cursor-not-allowed select-none shadow-none"
                                title={`${member.name}'s GitHub not provided`}
                              >
                                <Github className="w-3.5 h-3.5 text-zinc-400" />
                                <span>GITHUB</span>
                              </span>
                            )}

                            {/* LinkedIn Handle */}
                            {hasLinkedin ? (
                              <a
                                href={member.linkedin}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-full bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 hover:text-black font-mono text-[10px] font-bold uppercase tracking-wider transition-colors duration-150 active:scale-95 shadow-sm cursor-pointer"
                                title={`${member.name}'s LinkedIn`}
                              >
                                <Linkedin className="w-3.5 h-3.5 text-[#D97706]" />
                                <span>LINKEDIN</span>
                              </a>
                            ) : (
                              <span
                                className="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-full bg-zinc-100/60 border border-zinc-200/50 text-zinc-400 font-mono text-[10px] font-bold uppercase tracking-wider opacity-45 cursor-not-allowed select-none shadow-none"
                                title={`${member.name}'s LinkedIn not provided`}
                              >
                                <Linkedin className="w-3.5 h-3.5 text-zinc-400" />
                                <span>LINKEDIN</span>
                              </span>
                            )}
                          </div>
                        );
                      })()}

                      {/* AUTHENTIC BARCODE STRIP (Faithful to Reference Image) */}
                      <div className="pt-1 pb-2 flex flex-col items-center justify-center pointer-events-none">
                        <div className="h-6 flex items-end justify-center gap-[2px] opacity-75 select-none">
                          <span className="w-0.5 h-6 bg-zinc-900" />
                          <span className="w-1.5 h-6 bg-zinc-900" />
                          <span className="w-0.5 h-6 bg-zinc-900" />
                          <span className="w-0.5 h-6 bg-zinc-900" />
                          <span className="w-1 h-6 bg-zinc-900" />
                          <span className="w-0.5 h-6 bg-zinc-900" />
                          <span className="w-1.5 h-6 bg-zinc-900" />
                          <span className="w-0.5 h-6 bg-zinc-900" />
                          <span className="w-1 h-6 bg-zinc-900" />
                          <span className="w-0.5 h-6 bg-zinc-900" />
                          <span className="w-2 h-6 bg-zinc-900" />
                          <span className="w-0.5 h-6 bg-zinc-900" />
                          <span className="w-1 h-6 bg-zinc-900" />
                          <span className="w-0.5 h-6 bg-zinc-900" />
                          <span className="w-1.5 h-6 bg-zinc-900" />
                          <span className="w-0.5 h-6 bg-zinc-900" />
                          <span className="w-0.5 h-6 bg-zinc-900" />
                          <span className="w-1 h-6 bg-zinc-900" />
                        </div>
                      </div>

                      {/* BOTTOM ACCENT SMILE CURVE STRIP */}
                      <div 
                        className="h-2 w-full pointer-events-none"
                        style={{ backgroundColor: config.bannerAccent || config.accent }}
                      />

                    </div>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. Join Our Community CTA Banner */}
      <ScrollReveal animation="fade-up" delay={150} introCompleted={introCompleted}>
        <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-white/10 bg-gradient-to-b from-[#121624]/90 to-[#0a0d16]/95 backdrop-blur-xl p-6 sm:p-10 text-center space-y-5 shadow-2xl">
          {/* Subtle Ambient Radial Glow */}
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#FFCC00]/10 rounded-full blur-3xl pointer-events-none" />

          {/* Small Top Tag */}

          {/* Main Hook */}
          <div className="space-y-2 max-w-2xl mx-auto">
            <h3 
              className="font-ndot text-3xl sm:text-4xl lg:text-5xl text-white uppercase tracking-wider leading-tight"
              style={{ fontFamily: "'VT323', monospace" }}
            >
              WANT TO BE A PART OF OUR <span className="text-[#FFCC00]">COMMUNITY</span>?
            </h3>
            <p className="font-sans text-sm sm:text-base text-zinc-400 font-light leading-relaxed">
              Start early, build real-world products, and collaborate with passionate builders across development, AI, design, and events.
            </p>
          </div>

          {/* CTA Action Button */}
          <div className="pt-2 flex justify-center">
            <button
              onClick={() => {
                if (typeof setActivePage === 'function') {
                  setActivePage('recruitment');
                } else {
                  window.location.href = '/recruitment';
                }
              }}
              className="group relative inline-flex items-center gap-3 px-6 sm:px-8 py-3.5 rounded-full bg-[#FFCC00] text-black font-mono text-xs sm:text-sm font-bold uppercase tracking-wider hover:bg-white transition-all duration-300 shadow-[0_0_25px_rgba(255,204,0,0.3)] hover:shadow-[0_0_30px_rgba(255,255,255,0.4)] hover:scale-105 active:scale-95 cursor-pointer"
            >
              <span>Explore Recruitments</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </section>
      </ScrollReveal>

    </div>
  );
}
