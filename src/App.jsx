import React, { useState, useEffect, useRef } from 'react';

export default function App() {
  // ── States ───────────────────────────────────────────────────
  const [hasEntered, setHasEntered] = useState(false);
  const [transitionActive, setTransitionActive] = useState(false);
  const [isMuted, setIsMuted] = useState(() => {
    return localStorage.getItem('cu10-muted') === 'true';
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [faqOpenIndex, setFaqOpenIndex] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');
  const [countdown, setCountdown] = useState({ days: '00', hours: '00', mins: '00', secs: '00' });

  // ── Refs for mouse tracking / parallax ────────────────────────
  const mouseRef = useRef({ x: 0, y: 0, outerX: 0, outerY: 0 });
  const isTouchDevice = useRef(false);
  
  // Parallax elements
  const cityFarRef = useRef(null);
  const cityMidRef = useRef(null);
  const cityNearRef = useRef(null);

  const heroStarsRef = useRef(null);
  const heroCityFarRef = useRef(null);
  const heroCityMidRef = useRef(null);
  const spidermanRef = useRef(null);

  // Cursor elements
  const cursorOuterRef = useRef(null);
  const cursorInnerRef = useRef(null);
  const hoverClassRef = useRef(false);

  // Audio Context
  const audioCtxRef = useRef(null);
  const bgMusicRef = useRef(null);

  // ── Konami Code ──────────────────────────────────────────────
  const konamiIndex = useRef(0);
  const konamiCode = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

  // ── Init & Event Listeners ──────────────────────────────────
  useEffect(() => {
    isTouchDevice.current = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    if (isTouchDevice.current) {
      document.body.classList.add('touch');
    }

    // Scroll listener for navbar scroll effect
    const handleScroll = () => {
      setScrolled(window.scrollY > 55);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    // Keyboard listener for Escape & Konami Code
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }

      // Konami Code matching
      if (e.key === konamiCode[konamiIndex.current]) {
        konamiIndex.current++;
        if (konamiIndex.current === konamiCode.length) {
          konamiIndex.current = 0;
          triggerEasterEgg();
        }
      } else {
        konamiIndex.current = 0;
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    // Mousemove for Custom Cursor & Parallax
    const handleMouseMove = (e) => {
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;

      if (!isTouchDevice.current && cursorInnerRef.current) {
        cursorInnerRef.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`;
      }

      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      const dx = (e.clientX - cx) / cx;
      const dy = (e.clientY - cy) / cy;

      if (!hasEntered) {
        if (cityFarRef.current) cityFarRef.current.style.transform = `translate(${dx * 12}px, ${dy * 8}px)`;
        if (cityMidRef.current) cityMidRef.current.style.transform = `translate(${dx * 22}px, ${dy * 14}px)`;
        if (cityNearRef.current) cityNearRef.current.style.transform = `translate(${dx * 38}px, ${dy * 22}px)`;
      } else {
        if (heroStarsRef.current) heroStarsRef.current.style.transform = `translate(${dx * 6}px, ${dy * 4}px)`;
        if (heroCityFarRef.current) heroCityFarRef.current.style.transform = `translate(${dx * 14}px, ${dy * 9}px)`;
        if (heroCityMidRef.current) heroCityMidRef.current.style.transform = `translate(${dx * 24}px, ${dy * 15}px)`;
        if (spidermanRef.current) {
          spidermanRef.current.style.transform = `translateY(-50%) translate(${dx * -18}px, ${dy * 12}px)`;
        }
      }
    };
    window.addEventListener('mousemove', handleMouseMove);

    // Smooth loop for custom cursor Outer
    let animId;
    const updateCursorOuter = () => {
      if (!isTouchDevice.current && cursorOuterRef.current) {
        const m = mouseRef.current;
        m.outerX += (m.x - m.outerX) * 0.14;
        m.outerY += (m.y - m.outerY) * 0.14;
        cursorOuterRef.current.style.transform = `translate(${m.outerX}px, ${m.outerY}px) translate(-50%, -50%)`;
      }
      animId = requestAnimationFrame(updateCursorOuter);
    };
    updateCursorOuter();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animId);
    };
  }, [hasEntered]);

  // ── Intersection Observer for Scroll Reveals & Active Section ──
  useEffect(() => {
    if (!hasEntered) return;

    // Reveal Panels
    const panels = document.querySelectorAll('.reveal-panel');
    panels.forEach(panel => {
      const rot = panel.dataset.rotate || '0';
      panel.style.setProperty('--r', `${rot}deg`);
    });

    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    panels.forEach(p => revealObserver.observe(p));

    // Active Section Tracking
    const sections = document.querySelectorAll('section[id]');
    const activeObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
      });
    }, { threshold: 0.45 });

    sections.forEach(s => activeObserver.observe(s));

    return () => {
      panels.forEach(p => revealObserver.unobserve(p));
      sections.forEach(s => activeObserver.unobserve(s));
    };
  }, [hasEntered]);

  // ── Countdown Timer Setup ──────────────────────────────────
  useEffect(() => {
    if (!hasEntered) return;
    const eventDate = new Date('2026-09-15T09:00:00');

    const tick = () => {
      const diff = eventDate - new Date();
      if (diff <= 0) {
        setCountdown({ days: '00', hours: '00', mins: '00', secs: '00' });
        return;
      }
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);

      const pad = (n) => String(n).padStart(2, '0');
      setCountdown({ days: pad(d), hours: pad(h), mins: pad(m), secs: pad(s) });
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [hasEntered]);

  // ── Web Audio Synth Engine ──────────────────────────────────
  const getAudioCtx = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    return audioCtxRef.current;
  };

  const playThwip = () => {
    if (isMuted) return;
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(800, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.12);

      osc.type = 'sine';
      osc.frequency.setValueAtTime(300, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.14);

      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);

      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.2);
    } catch (e) {}
  };

  const playSwingTransitionSFX = () => {
    if (isMuted) return;
    const ctx = getAudioCtx();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;

      // --- 1. THWIP (WEB SHOOT) ---
      const thwipOsc = ctx.createOscillator();
      const thwipGain = ctx.createGain();
      thwipOsc.connect(thwipGain);
      thwipGain.connect(ctx.destination);

      thwipOsc.type = 'triangle';
      thwipOsc.frequency.setValueAtTime(1200, now);
      thwipOsc.frequency.exponentialRampToValueAtTime(300, now + 0.35);

      thwipGain.gain.setValueAtTime(0.25, now);
      thwipGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

      thwipOsc.start(now);
      thwipOsc.stop(now + 0.4);

      // --- 2. WHOOSH (SWING WHOOSH) ---
      const bufferSize = ctx.sampleRate * 1.2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noiseNode = ctx.createBufferSource();
      noiseNode.buffer = noiseBuffer;

      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = 'lowpass';
      noiseFilter.frequency.setValueAtTime(100, now);
      noiseFilter.frequency.exponentialRampToValueAtTime(900, now + 0.4);
      noiseFilter.frequency.exponentialRampToValueAtTime(150, now + 1.1);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0, now);
      noiseGain.gain.linearRampToValueAtTime(0.18, now + 0.4);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 1.1);

      noiseNode.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(ctx.destination);

      noiseNode.start(now + 0.1);
      noiseNode.stop(now + 1.2);

      // --- 3. SHATTER EXPLOSION ---
      setTimeout(() => {
        if (isMuted) return;
        try {
          const crashNow = ctx.currentTime;
          const crashBuffer = ctx.createBuffer(1, ctx.sampleRate * 1.5, ctx.sampleRate);
          const crashData = crashBuffer.getChannelData(0);
          let lastOut = 0.0;
          for (let i = 0; i < crashBuffer.length; i++) {
            const white = Math.random() * 2 - 1;
            crashData[i] = (lastOut + (0.04 * white)) / 1.04;
            lastOut = crashData[i];
            crashData[i] *= 4.5;
          }

          const crashNode = ctx.createBufferSource();
          crashNode.buffer = crashBuffer;

          const crashFilter = ctx.createBiquadFilter();
          crashFilter.type = 'bandpass';
          crashFilter.frequency.setValueAtTime(1000, crashNow);
          crashFilter.frequency.exponentialRampToValueAtTime(80, crashNow + 1.2);

          const crashGain = ctx.createGain();
          crashGain.gain.setValueAtTime(0.6, crashNow);
          crashGain.gain.exponentialRampToValueAtTime(0.001, crashNow + 1.4);

          crashNode.connect(crashFilter);
          crashFilter.connect(crashGain);
          crashGain.connect(ctx.destination);

          const subOsc = ctx.createOscillator();
          const subGain = ctx.createGain();
          subOsc.type = 'sawtooth';
          subOsc.frequency.setValueAtTime(110, crashNow);
          subOsc.frequency.linearRampToValueAtTime(30, crashNow + 0.65);
          subGain.gain.setValueAtTime(0.35, crashNow);
          subGain.gain.exponentialRampToValueAtTime(0.001, crashNow + 0.7);

          subOsc.connect(subGain);
          subGain.connect(ctx.destination);

          crashNode.start(crashNow);
          subOsc.start(crashNow);
          crashNode.stop(crashNow + 1.5);
          subOsc.stop(crashNow + 0.8);
        } catch (e) {}
      }, 1200);

    } catch (e) {}
  };

  // Hover Audio Throttle
  const lastThwipTime = useRef(0);
  const handleElementHover = () => {
    const now = Date.now();
    if (now - lastThwipTime.current > 300) {
      lastThwipTime.current = now;
      playThwip();
    }
  };

  // ── Actions ─────────────────────────────────────────────────
  const handleMuteToggle = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    localStorage.setItem('cu10-muted', String(nextMuted));
    if (bgMusicRef.current) {
      bgMusicRef.current.muted = nextMuted;
    }
  };

  const handleSwingIn = () => {
    if (hasEntered) return;
    
    // Play sound FX sequence
    playSwingTransitionSFX();

    // Start background music (user interaction context)
    if (bgMusicRef.current) {
      bgMusicRef.current.volume = 0.22;
      bgMusicRef.current.muted = isMuted;
      bgMusicRef.current.play().catch(() => {});
    }

    // Trigger transition overlay
    setTransitionActive(true);

    // Hide splash gate slightly before shatter
    setTimeout(() => {
      setHasEntered(true);
    }, 1200);

    // Lock page scroll and clean overlay after transition
    document.body.style.overflow = 'hidden';
    setTimeout(() => {
      document.body.style.overflow = 'auto';
    }, 1250);

    setTimeout(() => {
      setTransitionActive(false);
    }, 3000);
  };

  // ── Easter Egg Function ─────────────────────────────────────
  const triggerEasterEgg = () => {
    const msg = document.createElement('div');
    msg.textContent = '🕷️ YOU FOUND THE SECRET WEB! 🕷️';
    msg.style.cssText = `
      position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
      font-family: var(--font-display); font-size: 2.2rem; letter-spacing: 4px;
      color: var(--gold); background: rgba(0,0,0,0.9);
      border: 4px solid var(--red); box-shadow: 8px 8px 0 #000;
      padding: 24px 48px; z-index: 9990; text-align: center;
      animation: msgPop .4s cubic-bezier(0.34,1.56,0.64,1);
    `;
    document.body.appendChild(msg);

    const style = document.createElement('style');
    style.textContent = `
      @keyframes msgPop { 0%{transform:translate(-50%,-50%) scale(0)} 100%{transform:translate(-50%,-50%) scale(1)} }
    `;
    document.head.appendChild(style);

    setTimeout(() => {
      msg.style.transition = 'opacity .5s';
      msg.style.opacity = '0';
      setTimeout(() => msg.remove(), 500);
    }, 3000);

    document.documentElement.style.animation = 'hueRotate 3s linear';
    const hueStyle = document.createElement('style');
    hueStyle.textContent = `@keyframes hueRotate { 0%{filter:none} 50%{filter:hue-rotate(180deg)} 100%{filter:none} }`;
    document.head.appendChild(hueStyle);
    setTimeout(() => {
      document.documentElement.style.animation = '';
    }, 3000);
  };

  // ── Comic Panel 3D Tilt Effect ──────────────────────────────
  const handleCardMouseMove = (e, baseRot = 0) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) / (rect.width / 2);
    const dy = (e.clientY - cy) / (rect.height / 2);
    card.style.transform = `perspective(600px) rotateX(${dy * -3}deg) rotateY(${dx * 3}deg) translateZ(4px) rotate(${baseRot}deg)`;
    card.style.transition = 'transform .05s';
  };

  const handleCardMouseLeave = (e, baseRot = 0) => {
    const card = e.currentTarget;
    card.style.transform = `rotate(${baseRot}deg)`;
    card.style.transition = 'transform .45s ease';
  };

  // ── Smooth Anchor Scroll Helper ────────────────────────────
  const scrollToAnchor = (e, id) => {
    e.preventDefault();
    const target = document.getElementById(id);
    if (target) {
      setMobileMenuOpen(false);
      const navH = scrolled ? 68 : 68; // Adjust standard header height
      const top = target.getBoundingClientRect().top + window.scrollY - navH;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  return (
    <>
      {/* ── CUSTOM CURSOR ── */}
      {!isTouchDevice.current && (
        <>
          <div ref={cursorOuterRef} className="cursor-outer" id="cursorOuter">
            <div className="cursor-crosshair-h"></div>
            <div className="cursor-crosshair-v"></div>
          </div>
          <div ref={cursorInnerRef} className="cursor-inner" id="cursorInner"></div>
        </>
      )}

      {/* ── BACKGROUND MUSIC AUDIO CONTEXT ── */}
      <audio ref={bgMusicRef} id="bgMusic" loop preload="none">
        <source src="https://www.bensound.com/bensound-music/bensound-goinghigher.mp3" type="audio/mpeg" />
      </audio>

      {/* ── SPLASH GATE (ENTRANCE) ── */}
      {!hasEntered && (
        <div className="splash-gate" id="splashGate">
          <div className="city-sky"></div>
          <div className="city-parallax" id="cityParallax">
            <div className="city-layer city-stars"></div>
            <div ref={cityFarRef} className="city-layer city-far"></div>
            <div ref={cityMidRef} className="city-layer city-mid"></div>
            <div ref={cityNearRef} className="city-layer city-near"></div>
            <div className="city-layer city-glow"></div>
          </div>

          <svg className="corner-web-svg top-left-web" viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <g stroke="#E23636" strokeWidth="1.2" fill="none" opacity="0.5">
              <line x1="0" y1="0" x2="300" y2="150" /><line x1="0" y1="0" x2="250" y2="300" />
              <line x1="0" y1="0" x2="150" y2="300" /><line x1="0" y1="0" x2="0" y2="300" />
              <line x1="0" y1="0" x2="300" y2="0" />
              <path d="M0,60 Q60,55 120,90 Q180,125 240,110 Q290,95 300,60" />
              <path d="M0,120 Q80,105 150,145 Q220,185 300,120" />
              <path d="M0,180 Q90,155 160,200 Q230,245 300,180" />
              <path d="M0,240 Q100,205 170,260 Q240,315 300,240" />
              <path d="M60,0 Q55,60 90,120 Q125,180 110,240 Q95,300 60,300" />
              <path d="M120,0 Q105,80 145,150 Q185,220 120,300" />
              <path d="M180,0 Q155,90 200,160 Q245,230 180,300" />
              <path d="M240,0 Q205,100 250,170 Q295,240 240,300" />
            </g>
          </svg>
          <svg className="corner-web-svg bottom-right-web" viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <g stroke="#E23636" strokeWidth="1.2" fill="none" opacity="0.4">
              <line x1="300" y1="300" x2="0" y2="150" /><line x1="300" y1="300" x2="50" y2="0" />
              <line x1="300" y1="300" x2="150" y2="0" /><line x1="300" y1="300" x2="300" y2="0" />
              <line x1="300" y1="300" x2="0" y2="300" />
              <path d="M300,240 Q240,245 180,210 Q120,175 60,190 Q10,205 0,240" />
              <path d="M300,180 Q220,195 150,155 Q80,115 0,180" />
              <path d="M300,120 Q210,145 140,100 Q70,55 0,120" />
              <path d="M240,300 Q245,240 210,180 Q175,120 190,60 Q205,0 240,0" />
              <path d="M180,300 Q195,220 155,150 Q115,80 180,0" />
            </g>
          </svg>

          <div className="splash-content">
            <div className="splash-web-logo" id="splashLogo">
              <svg className="web-spin-icon" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <circle cx="60" cy="60" r="57" stroke="#E23636" strokeWidth="2" fill="none" />
                <circle cx="60" cy="60" r="38" stroke="#E23636" strokeWidth="1.5" fill="none" opacity="0.7" />
                <circle cx="60" cy="60" r="19" stroke="#E23636" strokeWidth="1" fill="none" opacity="0.5" />
                <line x1="60" y1="3" x2="60" y2="117" stroke="#E23636" strokeWidth="1.5" />
                <line x1="3" y1="60" x2="117" y2="60" stroke="#E23636" strokeWidth="1.5" />
                <line x1="18" y1="18" x2="102" y2="102" stroke="#E23636" strokeWidth="1" />
                <line x1="102" y1="18" x2="18" y2="102" stroke="#E23636" strokeWidth="1" />
                <line x1="3" y1="37" x2="117" y2="83" stroke="#E23636" strokeWidth="0.8" opacity="0.6" />
                <line x1="3" y1="83" x2="117" y2="37" stroke="#E23636" strokeWidth="0.8" opacity="0.6" />
                <circle cx="60" cy="60" r="6" fill="#E23636" />
              </svg>
            </div>

            <span className="splash-org">TURING CLUB OF PROGRAMMERS &nbsp;&middot;&nbsp; NIT RAIPUR</span>
            <h1 className="splash-title" id="splashTitle">
              <span className="st-white">CODE</span><span className="st-red">UTSAVA</span>
            </h1>
            <div className="splash-edition-badge">
              <span className="edition-ten">10.0</span>
              <span className="edition-label">A DECADE OF INNOVATION</span>
            </div>

            <button
              className="swing-btn"
              id="swingInBtn"
              onClick={handleSwingIn}
              onMouseEnter={handleElementHover}
              aria-label="Enter the site and start audio"
            >
              <span className="swing-btn-text">SWING IN</span>
              <span className="swing-btn-icon" aria-hidden="true">&#x1F577;&#xFE0F;</span>
              <div className="swing-btn-shine"></div>
            </button>
            <p className="splash-audio-hint">Click to enter &nbsp;&bull;&nbsp; Audio will start</p>
          </div>

          <svg className="splash-top-webs" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0,0 Q360,70 720,35 Q1080,0 1440,55 L1440,0 Z" fill="rgba(226,54,54,0.06)" />
            <path d="M0,0 Q360,70 720,35 Q1080,0 1440,55" stroke="rgba(226,54,54,0.28)" strokeWidth="1.5" fill="none" />
            <path d="M0,18 Q400,80 800,28 Q1100,8 1440,65" stroke="rgba(226,54,54,0.18)" strokeWidth="1" fill="none" />
          </svg>
        </div>
      )}

      {/* ── SPIDER-MAN CINEMATIC SWING TRANSITION OVERLAY ── */}
      <div className={`swing-transition ${transitionActive ? 'active' : ''}`} id="swingTransition" aria-hidden="true">
        <svg className="web-strand-svg" id="webStrand" viewBox="0 0 100 1200" preserveAspectRatio="xMidYMin meet">
          <line x1="50" y1="0" x2="50" y2="1200" stroke="#ccc" strokeWidth="2" strokeDasharray="8 4" opacity="0.6" />
          <line x1="50" y1="0" x2="50" y2="1200" stroke="#fff" strokeWidth="1" />
        </svg>

        <div className="swing-spidey" id="swingSpidey">
          <svg viewBox="0 0 220 340" xmlns="http://www.w3.org/2000/svg" className="swing-spidey-svg">
            <line x1="110" y1="0" x2="110" y2="60" stroke="#ddd" strokeWidth="2" opacity="0.6" />
            <circle cx="110" cy="90" r="30" fill="#E23636" />
            <ellipse cx="97" cy="82" rx="12" ry="16" fill="#fff" stroke="#000" strokeWidth="1.5" />
            <ellipse cx="123" cy="82" rx="12" ry="16" fill="#fff" stroke="#000" strokeWidth="1.5" />
            <path d="M80,90 Q110,60 140,90" stroke="#000" strokeWidth="1" fill="none" opacity="0.4" />
            <path d="M80,90 Q110,120 140,90" stroke="#000" strokeWidth="1" fill="none" opacity="0.4" />
            <line x1="110" y1="60" x2="110" y2="120" stroke="#000" strokeWidth="0.8" opacity="0.3" />
            <path d="M85,120 L75,200 L95,210 L110,195 L125,210 L145,200 L135,120 Z" fill="#E23636" stroke="#000" strokeWidth="1.5" />
            <path d="M102,150 L100,142 L96,138 L100,145 L103,148 Z" fill="#000" />
            <path d="M118,150 L120,142 L124,138 L120,145 L117,148 Z" fill="#000" />
            <path d="M102,155 L98,168 L95,175 L100,165 L103,155 Z" fill="#000" />
            <path d="M118,155 L122,168 L125,175 L120,165 L117,155 Z" fill="#000" />
            <ellipse cx="110" cy="152" rx="5" ry="6" fill="#000" />
            <path d="M85,130 L45,105 L25,85" stroke="#E23636" strokeWidth="14" strokeLinecap="round" fill="none" />
            <path d="M85,130 L45,105 L25,85" stroke="#000" strokeWidth="16" strokeLinecap="round" fill="none" opacity="0.15" />
            <line x1="25" y1="85" x2="0" y2="30" stroke="#ddd" strokeWidth="1.5" strokeDasharray="4 3" opacity="0.5" />
            <path d="M135,130 L175,105 L195,85" stroke="#E23636" strokeWidth="14" strokeLinecap="round" fill="none" />
            <path d="M135,130 L175,105 L195,85" stroke="#000" strokeWidth="16" strokeLinecap="round" fill="none" opacity="0.15" />
            <line x1="195" y1="85" x2="220" y2="30" stroke="#ddd" strokeWidth="1.5" strokeDasharray="4 3" opacity="0.5" />
            <path d="M95,205 L80,270 L75,310" stroke="#1a3a8a" strokeWidth="13" strokeLinecap="round" fill="none" />
            <path d="M95,205 L80,270 L75,310" stroke="#000" strokeWidth="15" strokeLinecap="round" fill="none" opacity="0.12" />
            <path d="M125,205 L140,270 L145,310" stroke="#1a3a8a" strokeWidth="13" strokeLinecap="round" fill="none" />
            <path d="M125,205 L140,270 L145,310" stroke="#000" strokeWidth="15" strokeLinecap="round" fill="none" opacity="0.12" />
            <circle cx="110" cy="150" r="60" fill="none" stroke="rgba(226,54,54,0.3)" strokeWidth="2">
              <animate attributeName="r" values="55;65;55" dur="2s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.3;0.6;0.3" dur="2s" repeatCount="indefinite" />
            </circle>
          </svg>
        </div>

        <div className="impact-flash" id="impactFlash"></div>

        <div className="shatter-fragment frag-tl" id="fragTL"></div>
        <div className="shatter-fragment frag-tr" id="fragTR"></div>
        <div className="shatter-fragment frag-bl" id="fragBL"></div>
        <div className="shatter-fragment frag-br" id="fragBR"></div>
        <div className="shatter-fragment frag-center" id="fragCenter"></div>

        <div className="speed-lines" id="speedLines">
          <div className="speed-line sl1"></div>
          <div className="speed-line sl2"></div>
          <div className="speed-line sl3"></div>
          <div className="speed-line sl4"></div>
          <div className="speed-line sl5"></div>
          <div className="speed-line sl6"></div>
          <div className="speed-line sl7"></div>
          <div className="speed-line sl8"></div>
        </div>

        <div className="comic-sfx" id="comicSfx">THWIP!</div>
      </div>

      {/* ── MAIN LANDING PAGE CONTENT ── */}
      <div className={`main-content ${hasEntered ? 'show' : ''}`} id="mainContent">
        
        {/* Global Audio Toggle */}
        <button
          className="audio-toggle"
          id="audioToggle"
          onClick={handleMuteToggle}
          onMouseEnter={handleElementHover}
          title="Toggle Audio"
          aria-label="Toggle audio"
        >
          <i className={`fas ${isMuted ? 'fa-volume-mute' : 'fa-volume-up'}`} id="audioIcon"></i>
        </button>

        {/* NAVIGATION NAVBAR */}
        <nav className={`navbar ${scrolled ? 'scrolled' : ''}`} id="navbar" role="navigation" aria-label="Main navigation">
          <a href="#hero" onClick={(e) => scrollToAnchor(e, 'hero')} className="nav-logo" aria-label="CodeUtsava 10.0 Home">
            <span className="nav-logo-text">CODE<span className="red">UTSAVA</span></span>
            <span className="nav-logo-version">10.0</span>
          </a>
          <div className="nav-center" id="navLinks">
            <a href="#about" onClick={(e) => scrollToAnchor(e, 'about')} className={`nav-link ${activeSection === 'about' ? 'active' : ''}`} onMouseEnter={handleElementHover}>About</a>
            <a href="#tracks" onClick={(e) => scrollToAnchor(e, 'tracks')} className={`nav-link ${activeSection === 'tracks' ? 'active' : ''}`} onMouseEnter={handleElementHover}>Tracks</a>
            <a href="#timeline" onClick={(e) => scrollToAnchor(e, 'timeline')} className={`nav-link ${activeSection === 'timeline' ? 'active' : ''}`} onMouseEnter={handleElementHover}>Timeline</a>
            <a href="#prizes" onClick={(e) => scrollToAnchor(e, 'prizes')} className={`nav-link ${activeSection === 'prizes' ? 'active' : ''}`} onMouseEnter={handleElementHover}>Prizes</a>
            <a href="#sponsors" onClick={(e) => scrollToAnchor(e, 'sponsors')} className={`nav-link ${activeSection === 'sponsors' ? 'active' : ''}`} onMouseEnter={handleElementHover}>Sponsors</a>
            <a href="#faq" onClick={(e) => scrollToAnchor(e, 'faq')} className={`nav-link ${activeSection === 'faq' ? 'active' : ''}`} onMouseEnter={handleElementHover}>FAQ</a>
            <a href="#team" onClick={(e) => scrollToAnchor(e, 'team')} className={`nav-link ${activeSection === 'team' ? 'active' : ''}`} onMouseEnter={handleElementHover}>Team</a>
          </div>
          <div className="nav-right">
            <a href="#register" onClick={(e) => scrollToAnchor(e, 'register')} className="nav-register-btn" id="navRegBtn" onMouseEnter={handleElementHover}>Register Now</a>
            <button
              className={`hamburger ${mobileMenuOpen ? 'open' : ''}`}
              id="hamburger"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Open menu"
              aria-expanded={mobileMenuOpen}
            >
              <span></span><span></span><span></span>
            </button>
          </div>
        </nav>

        {/* Mobile Menu */}
        <div className={`mobile-menu ${mobileMenuOpen ? 'open' : ''}`} id="mobileMenu" aria-hidden={!mobileMenuOpen}>
          <a href="#about" onClick={(e) => scrollToAnchor(e, 'about')} className="mob-link">About</a>
          <a href="#tracks" onClick={(e) => scrollToAnchor(e, 'tracks')} className="mob-link">Tracks</a>
          <a href="#timeline" onClick={(e) => scrollToAnchor(e, 'timeline')} className="mob-link">Timeline</a>
          <a href="#prizes" onClick={(e) => scrollToAnchor(e, 'prizes')} className="mob-link">Prizes</a>
          <a href="#sponsors" onClick={(e) => scrollToAnchor(e, 'sponsors')} className="mob-link">Sponsors</a>
          <a href="#faq" onClick={(e) => scrollToAnchor(e, 'faq')} className="mob-link">FAQ</a>
          <a href="#team" onClick={(e) => scrollToAnchor(e, 'team')} className="mob-link">Team</a>
          <a href="#register" onClick={(e) => scrollToAnchor(e, 'register')} className="mob-link mob-register">Register Now</a>
        </div>

        {/* HERO SECTION */}
        <section className="hero-section" id="hero" aria-label="Hero">
          <div ref={heroStarsRef} className="hero-bg-layer hero-stars" aria-hidden="true"></div>
          <div ref={heroCityFarRef} className="hero-bg-layer hero-city-far" aria-hidden="true"></div>
          <div ref={heroCityMidRef} className="hero-bg-layer hero-city-mid" aria-hidden="true"></div>
          <div className="hero-halftone" aria-hidden="true"></div>
          <div className="hero-red-glow" aria-hidden="true"></div>

          {/* Bobbing Spider-Man */}
          <div ref={spidermanRef} className="spiderman-wrap" id="spiderman" aria-hidden="true">
            <svg className="spiderman-svg" viewBox="0 0 200 340" xmlns="http://www.w3.org/2000/svg">
              <line x1="100" y1="0" x2="100" y2="55" stroke="rgba(255,255,255,0.75)" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="100" y1="20" x2="72" y2="28" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
              <line x1="100" y1="38" x2="128" y2="47" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
              <ellipse cx="100" cy="90" rx="30" ry="34" fill="#E23636" stroke="#000" strokeWidth="3" />
              <ellipse cx="87" cy="84" rx="11" ry="7.5" fill="white" stroke="#000" strokeWidth="2" transform="rotate(-12 87 84)" />
              <ellipse cx="113" cy="84" rx="11" ry="7.5" fill="white" stroke="#000" strokeWidth="2" transform="rotate(12 113 84)" />
              <ellipse cx="87" cy="84" rx="6" ry="4.5" fill="#ccc" transform="rotate(-12 87 84)" />
              <ellipse cx="113" cy="84" rx="6" ry="4.5" fill="#ccc" transform="rotate(12 113 84)" />
              <rect x="89" y="120" width="22" height="12" fill="#E23636" stroke="#000" strokeWidth="2" />
              <path d="M68,130 Q100,142 132,130 L128,215 Q100,228 72,215 Z" fill="#E23636" stroke="#000" strokeWidth="3" />
              <path d="M68,130 Q58,160 62,195 Q64,210 72,215 L78,215 Q72,195 68,165 Q65,145 70,130 Z" fill="#1E3A8A" stroke="#000" strokeWidth="1.5" />
              <path d="M132,130 Q142,160 138,195 Q136,210 128,215 L122,215 Q128,195 132,165 Q135,145 130,130 Z" fill="#1E3A8A" stroke="#000" strokeWidth="1.5" />
              <path d="M100,145 L96,165 L100,170 L104,165 Z M85,155 Q93,162 100,160 Q107,162 115,155 M88,148 Q94,156 100,155 Q106,156 112,148" stroke="#000" strokeWidth="1.8" fill="none" opacity="0.55" />
              <path d="M70,135 Q42,155 22,195 Q16,210 26,214" stroke="#000" strokeWidth="23" fill="none" strokeLinecap="round" />
              <path d="M70,135 Q42,155 22,195 Q16,210 26,214" stroke="#E23636" strokeWidth="19" fill="none" strokeLinecap="round" />
              <path d="M130,135 Q158,155 178,195 Q184,210 174,214" stroke="#000" strokeWidth="23" fill="none" strokeLinecap="round" />
              <path d="M130,135 Q158,155 178,195 Q184,210 174,214" stroke="#E23636" strokeWidth="19" fill="none" strokeLinecap="round" />
              <circle cx="24" cy="215" r="9" fill="#E23636" stroke="#000" strokeWidth="2" />
              <circle cx="176" cy="215" r="9" fill="#E23636" stroke="#000" strokeWidth="2" />
              <path d="M24,215 Q10,210 0,200" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5" fill="none" strokeDasharray="3,2" />
              <path d="M176,215 Q190,210 200,200" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5" fill="none" strokeDasharray="3,2" />
              <path d="M80,215 Q72,262 68,310 Q66,326 78,330" stroke="#000" strokeWidth="23" fill="none" strokeLinecap="round" />
              <path d="M80,215 Q72,262 68,310 Q66,326 78,330" stroke="#1E3A8A" strokeWidth="19" fill="none" strokeLinecap="round" />
              <path d="M120,215 Q128,262 132,310 Q134,326 122,330" stroke="#000" stroke-width="23" fill="none" strokeLinecap="round" />
              <path d="M120,215 Q128,262 132,310 Q134,326 122,330" stroke="#1E3A8A" strokeWidth="19" fill="none" strokeLinecap="round" />
              <ellipse cx="76" cy="332" rx="14" ry="8" fill="#E23636" stroke="#000" strokeWidth="2" />
              <ellipse cx="124" cy="332" rx="14" ry="8" fill="#E23636" stroke="#000" strokeWidth="2" />
              <ellipse cx="100" cy="200" rx="80" ry="110" fill="none" stroke="rgba(226,54,54,0.1)" strokeWidth="20" />
            </svg>
          </div>

          <div className="hero-content" id="heroContent">
            <div className="hero-eyebrow" id="heroEyebrow">
              <span className="eyebrow-dot" aria-hidden="true"></span>
              CENTRAL INDIA'S LARGEST HACKATHON
              <span className="eyebrow-dot" aria-hidden="true"></span>
            </div>
            <h1 className="hero-heading" id="heroHeading">
              <span className="hh-line hh-white" data-text="CODE">CODE</span>
              <span className="hh-line hh-red" data-text="UTSAVA">UTSAVA</span>
              <span className="hh-edition">10.0</span>
            </h1>
            <p className="hero-tagline" id="heroTagline">A Decade of Innovation &nbsp;&middot;&nbsp; One Ultimate Verse</p>
            
            <div className="hero-meta-row">
              <div className="hero-meta-chip">
                <i className="fas fa-calendar-alt" aria-hidden="true"></i>
                <span>September 2026</span>
              </div>
              <div className="hero-meta-chip">
                <i className="fas fa-map-marker-alt" aria-hidden="true"></i>
                <span>NIT Raipur, CG</span>
              </div>
              <div className="hero-meta-chip">
                <i className="fas fa-clock" aria-hidden="true"></i>
                <span>36 Hours</span>
              </div>
            </div>

            <div className="hero-actions">
              <a href="#register" onClick={(e) => scrollToAnchor(e, 'register')} className="btn-primary" onMouseEnter={handleElementHover}>
                <span>Register Now</span>
                <i className="fas fa-arrow-right" aria-hidden="true"></i>
              </a>
              <a href="#about" onClick={(e) => scrollToAnchor(e, 'about')} className="btn-ghost" onMouseEnter={handleElementHover}>
                <span>Explore</span>
                <i className="fas fa-chevron-down" aria-hidden="true"></i>
              </a>
            </div>
          </div>

          {/* Countdown Clock */}
          <div className="hero-countdown" id="heroCountdown">
            <div className="countdown-label">EVENT BEGINS IN</div>
            <div className="countdown-row">
              <div className="cd-unit"><span className="cd-num" id="cdDays">{countdown.days}</span><span class="cd-lbl">Days</span></div>
              <span className="cd-sep" aria-hidden="true">:</span>
              <div className="cd-unit"><span class="cd-num" id="cdHours">{countdown.hours}</span><span class="cd-lbl">Hours</span></div>
              <span className="cd-sep" aria-hidden="true">:</span>
              <div className="cd-unit"><span class="cd-num" id="cdMins">{countdown.mins}</span><span class="cd-lbl">Mins</span></div>
              <span className="cd-sep" aria-hidden="true">:</span>
              <div className="cd-unit"><span class="cd-num" id="cdSecs">{countdown.secs}</span><span class="cd-lbl">Secs</span></div>
            </div>
          </div>

          <div className="scroll-cue" aria-hidden="true">
            <div className="sc-strand"></div>
            <div className="sc-node"></div>
          </div>

          <div className="hero-divider-web" aria-hidden="true">
            <svg viewBox="0 0 1440 60" preserveAspectRatio="none">
              <path d="M0,30 Q180,0 360,30 Q540,60 720,30 Q900,0 1080,30 Q1260,60 1440,30 L1440,60 L0,60 Z" fill="#071520" />
              <path d="M0,30 Q180,0 360,30 Q540,60 720,30 Q900,0 1080,30 Q1260,60 1440,30" stroke="rgba(226,54,54,0.2)" strokeWidth="1.5" fill="none" />
            </svg>
          </div>
        </section>

        {/* ABOUT SECTION */}
        <section className="cu-section about-section" id="about" aria-label="About CodeUtsava">
          <div className="section-head">
            <span className="section-eyebrow">ORIGIN STORY</span>
            <h2 className="section-title">ABOUT <span className="red">CODEUTSAVA</span></h2>
          </div>
          
          <div className="comic-grid about-grid">
            <div
              className="comic-panel p-tall reveal-panel"
              data-rotate="-1.5"
              data-delay="0"
              onMouseMove={(e) => handleCardMouseMove(e, -1.5)}
              onMouseLeave={(e) => handleCardMouseLeave(e, -1.5)}
            >
              <div className="panel-notch"></div>
              <span className="panel-caption-top">CHAPTER I: THE BEGINNING</span>
              <div className="panel-body">
                <p>Born from the passion of coders at <strong>NIT Raipur</strong>, CodeUtsava has grown from a campus gathering to Central India's most celebrated annual hackathon.</p>
                <br />
                <p>Now in its <strong className="red">10th edition</strong>, we mark a decade of innovation — a legacy of brilliant minds, bold ideas, and breakthroughs that changed careers.</p>
              </div>
              <span className="panel-caption-bot">WHERE HEROES ARE MADE</span>
            </div>

            <div
              className="comic-panel p-stat reveal-panel"
              data-rotate="2"
              data-delay="1"
              onMouseMove={(e) => handleCardMouseMove(e, 2)}
              onMouseLeave={(e) => handleCardMouseLeave(e, 2)}
            >
              <div className="panel-notch"></div>
              <span className="panel-caption-top">THE MARATHON</span>
              <div className="stat-center">
                <div className="big-num">36<span>HRS</span></div>
                <p>Non-stop hacking</p>
              </div>
            </div>

            <div
              className="comic-panel p-stat reveal-panel"
              data-rotate="-1"
              data-delay="2"
              onMouseMove={(e) => handleCardMouseMove(e, -1)}
              onMouseLeave={(e) => handleCardMouseLeave(e, -1)}
            >
              <div className="panel-notch"></div>
              <div className="stat-center">
                <div className="big-num red-num">2K+<span>CODERS</span></div>
                <p>Annually from across India</p>
              </div>
            </div>

            <div
              className="comic-panel p-stat reveal-panel"
              data-rotate="1.5"
              data-delay="3"
              onMouseMove={(e) => handleCardMouseMove(e, 1.5)}
              onMouseLeave={(e) => handleCardMouseLeave(e, 1.5)}
            >
              <div className="panel-notch"></div>
              <div className="stat-center">
                <div className="big-num">100+<span>COLLEGES</span></div>
                <p>Represented every year</p>
              </div>
            </div>

            <div
              className="comic-panel p-stat reveal-panel"
              data-rotate="-2"
              data-delay="4"
              onMouseMove={(e) => handleCardMouseMove(e, -2)}
              onMouseLeave={(e) => handleCardMouseLeave(e, -2)}
            >
              <div className="panel-notch"></div>
              <div className="stat-center">
                <div className="big-num red-num">&#x20B9;10L+<span>PRIZES</span></div>
                <p>Total prize pool</p>
              </div>
            </div>

            <div
              className="comic-panel p-wide reveal-panel"
              data-rotate="0.5"
              data-delay="2"
              onMouseMove={(e) => handleCardMouseMove(e, 0.5)}
              onMouseLeave={(e) => handleCardMouseLeave(e, 0.5)}
            >
              <div className="panel-notch"></div>
              <span className="panel-caption-top">THE MISSION</span>
              <div className="panel-body">
                <p>CodeUtsava 10.0 is more than a hackathon — it's a <strong>universe</strong> where ideas collide, teams form, and the next generation of tech innovators find their calling.</p>
                <br />
                <p>Organized by the <strong>Turing Club of Programmers, NIT Raipur</strong> — pushing the frontier of college tech culture since 2016.</p>
              </div>
            </div>
          </div>
        </section>

        <div className="red-divider" aria-hidden="true"></div>

        {/* TRACKS SECTION */}
        <section className="cu-section tracks-section" id="tracks" aria-label="Hack Tracks">
          <div className="section-head">
            <span className="section-eyebrow">DIMENSIONS TO EXPLORE</span>
            <h2 className="section-title">HACK <span class="red">TRACKS</span></h2>
          </div>
          
          <div className="tracks-grid">
            {[
              { id: 1, rot: -1.5, icon: '🌐', name: 'Web & App Dev', desc: 'Build the next generation of digital experiences. From PWAs to native apps, shape how the world interacts.', badge: 'OPEN UNIVERSE', hot: false },
              { id: 2, rot: 1, icon: '🤖', name: 'AI / ML', desc: 'Train models, decode data, and unleash machine intelligence to solve real-world problems at scale.', badge: '🔥 HOT TRACK', hot: true },
              { id: 3, rot: -0.5, icon: '🔗', name: 'Blockchain & Web3', desc: 'Decentralize the world. Build DApps, smart contracts, and trustless systems that rewrite the rules.', badge: 'CHAIN DIMENSION', hot: false },
              { id: 4, rot: 2, icon: '📡', name: 'IoT & Hardware', desc: 'Bridge physical and digital. Craft hardware solutions that reshape industries and daily life.', badge: 'REAL WORLD', hot: false },
              { id: 5, rot: -2, icon: '🛡️', name: 'Cybersecurity', desc: 'Be the guardian of the digital frontier. Crack vulnerabilities, build defenses, dominate the CTF.', badge: 'DEFEND THE VERSE', hot: true },
              { id: 6, rot: 0.5, icon: '🚀', name: 'Open Innovation', desc: 'No boundaries. No limits. Just raw ideas, relentless passion, and the infinite canvas of potential.', badge: 'INFINITE CANVAS', hot: false }
            ].map((track, i) => (
              <div
                key={track.id}
                className="track-card reveal-panel"
                data-rotate={track.rot}
                data-delay={i}
                onMouseMove={(e) => handleCardMouseMove(e, track.rot)}
                onMouseLeave={(e) => handleCardMouseLeave(e, track.rot)}
              >
                <div className={`track-top-bar ${track.hot ? 'red-bar' : ''}`}></div>
                <div className="track-icon-wrap">{track.icon}</div>
                <h3 className="track-name">{track.name}</h3>
                <p className="track-desc">{track.desc}</p>
                <div className={`track-badge ${track.hot ? 'red-badge' : ''}`}>{track.badge}</div>
              </div>
            ))}
          </div>
        </section>

        {/* PRIZES SECTION */}
        <section className="cu-section prizes-section" id="prizes" aria-label="Prize Pool">
          <div className="prizes-bg-web" aria-hidden="true"></div>
          <div className="section-head">
            <span className="section-eyebrow">THE SPOILS OF VICTORY</span>
            <h2 className="section-title">PRIZE <span class="red">POOL</span></h2>
          </div>

          <div className="prizes-podium">
            {/* Runner Up */}
            <div
              className="prize-card silver-card reveal-panel"
              data-rotate="2"
              data-delay="1"
              onMouseMove={(e) => handleCardMouseMove(e, 2)}
              onMouseLeave={(e) => handleCardMouseLeave(e, 2)}
            >
              <div className="prize-medal">🥈</div>
              <div className="prize-rank-label">RUNNER UP</div>
              <div className="prize-amount silver-amount">₹75,000</div>
              <ul className="prize-perks">
                <li>Goodies &amp; Swag Pack</li>
                <li>Winner's Trophy</li>
                <li>Certificate of Excellence</li>
              </ul>
            </div>

            {/* Grand Champion */}
            <div
              className="prize-card gold-card reveal-panel prize-elevated"
              data-rotate="-1"
              data-delay="0"
              onMouseMove={(e) => handleCardMouseMove(e, -1)}
              onMouseLeave={(e) => handleCardMouseLeave(e, -1)}
            >
              <div className="prize-crown" aria-hidden="true">👑</div>
              <div className="prize-medal">🥇</div>
              <div className="prize-rank-label">GRAND CHAMPION</div>
              <div className="prize-amount gold-amount">₹1,00,000</div>
              <ul className="prize-perks">
                <li>Internship Opportunities</li>
                <li>Exclusive Goodies Pack</li>
                <li>Champion's Trophy</li>
                <li>Hall of Fame Feature</li>
              </ul>
            </div>

            {/* 2nd Runner Up */}
            <div
              className="prize-card bronze-card reveal-panel"
              data-rotate="-1.5"
              data-delay="2"
              onMouseMove={(e) => handleCardMouseMove(e, -1.5)}
              onMouseLeave={(e) => handleCardMouseLeave(e, -1.5)}
            >
              <div className="prize-medal">🥉</div>
              <div className="prize-rank-label">2ND RUNNER UP</div>
              <div className="prize-amount bronze-amount">₹50,000</div>
              <ul className="prize-perks">
                <li>Goodies &amp; Swag Pack</li>
                <li>Winner's Trophy</li>
                <li>Certificate of Excellence</li>
              </ul>
            </div>
          </div>

          <div className="track-prizes-strip reveal-panel" data-delay="3">
            <div className="tps-item"><span className="tps-num">₹25,000</span><span className="tps-lbl">Per Track Winner</span></div>
            <div className="tps-divider"></div>
            <div className="tps-item"><span className="tps-num red-num">₹10L+</span><span className="tps-lbl">Total Prize Pool</span></div>
            <div className="tps-divider"></div>
            <div className="tps-item"><span className="tps-num">🎁</span><span className="tps-lbl">Goodies For All Finalists</span></div>
          </div>
        </section>

        {/* TIMELINE SECTION */}
        <section className="cu-section timeline-section" id="timeline" aria-label="Event Timeline">
          <div className="section-head">
            <span className="section-eyebrow">THE CHRONICLES</span>
            <h2 className="section-title">EVENT <span class="red">TIMELINE</span></h2>
          </div>
          
          <div className="timeline-wrap">
            <div className="timeline-spine" aria-hidden="true"></div>

            {[
              { date: 'AUG 15, 2026', title: 'Registrations Open', desc: 'The gates of the Spider-Verse open. Register your team and claim your spot in history.', align: 'left', highlight: false },
              { date: 'SEP 1, 2026', title: 'Team Formation Deadline', desc: 'Assemble your squad. Form teams of 2-4 before the portal closes forever.', align: 'right', highlight: false },
              { date: 'SEP 8, 2026', title: 'Problem Statements Released', desc: 'The challenges are revealed. Study them. Plan your attack. Prepare your arsenal.', align: 'left', highlight: false },
              { date: 'SEP 15, 2026', title: 'Hackathon Begins 🚀', desc: 'The 36-hour countdown starts. Code, build, innovate. The universe is yours to shape.', align: 'right', highlight: true },
              { date: 'SEP 16, 2026', title: 'Presentations & Demo Day', desc: 'Submissions locked. Present your creation to the judges. Defend your universe.', align: 'left', highlight: false },
              { date: 'SEP 17, 2026', title: 'Results & Closing Ceremony 🏆', desc: 'The heroes are crowned. Winners emerge. CodeUtsava 10.0 writes its legend forever.', align: 'right', highlight: true }
            ].map((item, i) => (
              <div key={i} className={`tl-item tl-${item.align} reveal-panel`} data-delay={i}>
                {item.align === 'right' && <div className="tl-node"><div className={`tl-dot red-dot ${i === 5 ? 'big-dot' : ''}`}></div></div>}
                <div className={`tl-panel comic-panel ${item.highlight ? 'highlight-panel' : ''}`}>
                  <div className="tl-date">{item.date}</div>
                  <h3 className={`tl-event ${item.highlight ? 'red' : ''}`}>{item.title}</h3>
                  <p>{item.desc}</p>
                </div>
                {item.align === 'left' && <div className="tl-node"><div className="tl-dot"></div></div>}
              </div>
            ))}
          </div>
        </section>

        {/* SPONSORS SECTION */}
        <section className="cu-section sponsors-section" id="sponsors" aria-label="Sponsors and Partners">
          <div className="section-head">
            <span className="section-eyebrow">UNIVERSE BUILDERS</span>
            <h2 className="section-title">SPONSORS <span class="red">&amp; PARTNERS</span></h2>
          </div>
          
          <div className="sponsors-tiers">
            <div className="sponsor-tier">
              <div className="tier-name">TITLE SPONSOR</div>
              <div className="tier-logos">
                <div className="sponsor-box sponsor-title reveal-panel" data-delay="0"><span className="sponsor-ph">YOUR LOGO HERE</span></div>
              </div>
            </div>
            
            <div className="sponsor-tier">
              <div className="tier-name">GOLD SPONSORS</div>
              <div className="tier-logos">
                <div className="sponsor-box sponsor-gold reveal-panel" data-delay="0"><span className="sponsor-ph">SPONSOR</span></div>
                <div className="sponsor-box sponsor-gold reveal-panel" data-delay="1"><span class="sponsor-ph">SPONSOR</span></div>
                <div className="sponsor-box sponsor-gold reveal-panel" data-delay="2"><span class="sponsor-ph">SPONSOR</span></div>
              </div>
            </div>

            <div className="sponsor-tier">
              <div className="tier-name">SILVER SPONSORS</div>
              <div className="tier-logos">
                {[0, 1, 2, 3].map((delay) => (
                  <div key={delay} className="sponsor-box sponsor-silver reveal-panel" data-delay={delay}><span className="sponsor-ph">PARTNER</span></div>
                ))}
              </div>
            </div>

            <div className="sponsor-tier">
              <div className="tier-name">COMMUNITY PARTNERS</div>
              <div className="tier-logos">
                {[0, 1, 2, 3, 4].map((delay) => (
                  <div key={delay} className="sponsor-box sponsor-community reveal-panel" data-delay={delay}><span className="sponsor-ph">PARTNER</span></div>
                ))}
              </div>
            </div>
          </div>

          <div className="become-sponsor reveal-panel" data-delay="1">
            <p>Interested in sponsoring CodeUtsava 10.0?</p>
            <a href="mailto:codeutsava@nitrr.ac.in" className="btn-ghost" id="sponsorContactBtn">Get in Touch <i className="fas fa-envelope"></i></a>
          </div>
        </section>

        {/* FAQ SECTION */}
        <section className="cu-section faq-section" id="faq" aria-label="Frequently Asked Questions">
          <div className="section-head">
            <span className="section-eyebrow">GOT QUESTIONS?</span>
            <h2 className="section-title">FREQUENTLY <span class="red">ASKED</span></h2>
          </div>
          
          <div className="faq-grid">
            {[
              { q: 'Who can participate in CodeUtsava 10.0?', a: 'Any college student from any branch and any year across India can participate. We welcome undergraduates, postgraduates, and PhD students from all disciplines. If you have the passion to build, you belong here.' },
              { q: 'What is the team size?', a: 'Teams must have 2 to 4 members. Solo participation is not allowed — collaboration is at the heart of CodeUtsava. You can form a team with students from different colleges too!' },
              { q: 'Is there a registration fee?', a: 'No! CodeUtsava 10.0 is completely free to participate in. We believe great ideas shouldn\'t be gated by money. Just bring your laptop, your team, and your vision.' },
              { q: 'Will accommodation be provided?', a: 'Yes! Accommodation and meals will be provided for outstation participants throughout the hackathon. More details will be shared closer to the event date.' },
              { q: 'Can we use any technology stack?', a: 'Absolutely! Any programming language, framework, library, or platform is welcome. The only limits are your imagination and the 36-hour clock. Third-party APIs and cloud services are also allowed.' },
              { q: 'When will problem statements be released?', a: 'Problem statements will be released one week before the hackathon begins on September 8, 2026. Stay tuned to our social media channels for updates.' }
            ].map((faq, idx) => (
              <div key={idx} className={`faq-item ${faqOpenIndex === idx ? 'open' : ''} reveal-panel`} data-delay={idx}>
                <button
                  className="faq-q"
                  onClick={() => setFaqOpenIndex(faqOpenIndex === idx ? null : idx)}
                  aria-expanded={faqOpenIndex === idx}
                >
                  <span>{faq.q}</span>
                  <span className="faq-toggle" aria-hidden="true">+</span>
                </button>
                <div className="faq-a" style={{ maxHeight: faqOpenIndex === idx ? '200px' : '0' }}>
                  <p dangerouslySetInnerHTML={{ __html: faq.a }}></p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* TEAM SECTION */}
        <section className="cu-section team-section" id="team" aria-label="Our Team">
          <div className="section-head">
            <span className="section-eyebrow">THE ARCHITECTS</span>
            <h2 className="section-title">MEET THE <span class="red">TEAM</span></h2>
            <p className="section-sub">Wondering who makes this possible?</p>
          </div>

          <div className="team-grid">
            {[
              { tcp: 'TCP', name: 'Turing Club', role: 'of Programmers', red: false },
              { tcp: 'NIT', name: 'NIT Raipur', role: 'Host Institution', red: true },
              { tcp: 'DEV', name: 'Dev Team', role: 'Web & Design', red: false },
              { tcp: 'OPS', name: 'Operations', role: 'Logistics & Management', red: true },
              { tcp: 'MKT', name: 'Marketing', role: 'Outreach & PR', red: false },
              { tcp: 'MNT', name: 'Mentors', role: 'Industry Experts', red: true }
            ].map((card, i) => (
              <div
                key={i}
                className="team-card reveal-panel"
                data-rotate={i % 2 === 0 ? -1 : 1}
                data-delay={i}
                onMouseMove={(e) => handleCardMouseMove(e, i % 2 === 0 ? -1 : 1)}
                onMouseLeave={(e) => handleCardMouseLeave(e, i % 2 === 0 ? -1 : 1)}
              >
                <div className={`tc-avatar ${card.red ? 'red-av' : ''}`}>{card.tcp}</div>
                <h4 className="tc-name">{card.name}</h4>
                <span className="tc-role">{card.role}</span>
              </div>
            ))}
          </div>
          
          <div className="team-cta">
            <a href="#" className="btn-ghost" id="meetTeamBtn">Meet Full Team <i className="fas fa-users" aria-hidden="true"></i></a>
          </div>
        </section>

        {/* REGISTER SECTION */}
        <section className="register-section" id="register" aria-label="Register for CodeUtsava">
          <div className="reg-web-bg" aria-hidden="true"></div>
          <div className="reg-content">
            <div className="reg-badge">🕸️ LIMITED SLOTS AVAILABLE</div>
            <h2 className="reg-title">READY TO <span class="red">SWING IN?</span></h2>
            <p className="reg-subtitle">Join 2000+ coders from across India in the most epic hackathon of the decade.</p>
            
            <div className="reg-meta-row">
              <div className="reg-meta-item"><span className="rmi-label">Event Date</span><span className="rmi-value">September 15-17, 2026</span></div>
              <div className="reg-meta-item"><span className="rmi-label">Venue</span><span className="rmi-value">NIT Raipur, Chhattisgarh</span></div>
              <div className="reg-meta-item"><span className="rmi-label">Duration</span><span className="rmi-value">36 Hours</span></div>
              <div className="reg-meta-item"><span className="rmi-label">Registration</span><span className="rmi-value">FREE</span></div>
            </div>
            
            <a href="https://devfolio.co" target="_blank" rel="noopener noreferrer" className="btn-primary btn-xl" id="mainRegBtn" onMouseEnter={handleElementHover}>
              <span>Register on Devfolio</span>
              <i className="fas fa-external-link-alt" aria-hidden="true"></i>
            </a>
            <p className="reg-note">Applications close September 1, 2026</p>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="site-footer" id="footer" role="contentinfo">
          <div className="footer-web-bg" aria-hidden="true"></div>
          <div className="footer-inner">
            <div className="footer-brand">
              <div className="footer-logo-icon" aria-hidden="true">🕷️</div>
              <h3 className="footer-logo-text">CODE<span class="red">UTSAVA</span> <span className="footer-v">10.0</span></h3>
              <p className="footer-desc">Central India's Largest Hackathon</p>
              <p className="footer-org">Organized by Turing Club of Programmers, NIT Raipur</p>
              
              <div className="footer-socials">
                <a href="#" className="social-btn" aria-label="Instagram"><i className="fab fa-instagram" aria-hidden="true"></i></a>
                <a href="#" class="social-btn" aria-label="LinkedIn"><i class="fab fa-linkedin-in" aria-hidden="true"></i></a>
                <a href="#" class="social-btn" aria-label="Twitter"><i class="fab fa-twitter" aria-hidden="true"></i></a>
                <a href="#" class="social-btn" aria-label="GitHub"><i class="fab fa-github" aria-hidden="true"></i></a>
              </div>
            </div>
            
            <nav className="footer-nav" aria-label="Footer navigation">
              <div className="footer-col">
                <h4>Explore</h4>
                <a href="#about" onClick={(e) => scrollToAnchor(e, 'about')}>About</a>
                <a href="#tracks" onClick={(e) => scrollToAnchor(e, 'tracks')}>Tracks</a>
                <a href="#timeline" onClick={(e) => scrollToAnchor(e, 'timeline')}>Timeline</a>
                <a href="#prizes" onClick={(e) => scrollToAnchor(e, 'prizes')}>Prizes</a>
              </div>
              <div className="footer-col">
                <h4>Info</h4>
                <a href="#sponsors" onClick={(e) => scrollToAnchor(e, 'sponsors')}>Sponsors</a>
                <a href="#faq" onClick={(e) => scrollToAnchor(e, 'faq')}>FAQ</a>
                <a href="#team" onClick={(e) => scrollToAnchor(e, 'team')}>Team</a>
                <a href="#register" onClick={(e) => scrollToAnchor(e, 'register')}>Register</a>
              </div>
              <div className="footer-col">
                <h4>Contact</h4>
                <a href="mailto:codeutsava@nitrr.ac.in">codeutsava@nitrr.ac.in</a>
                <a href="#">Privacy Policy</a>
                <a href="#">Code of Conduct</a>
              </div>
            </nav>
          </div>
          
          <div className="footer-bottom-bar">
            <p>© 2026 CodeUtsava 10.0 · Turing Club of Programmers, NIT Raipur</p>
            <p>Built with ❤️ &amp; ☕ by the Dev Team</p>
          </div>
        </footer>

      </div>
    </>
  );
}
