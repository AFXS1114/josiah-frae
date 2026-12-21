import React, { useEffect, useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { animate, createScope, createTimeline, stagger, svg } from 'animejs';

/**
 * Top hairline scroll progress bar + subtle glowing tip.
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <div className="scroll-progress-track" aria-hidden="true">
      <motion.div className="scroll-progress-bar" style={{ scaleX }} />
    </div>
  );
}

/**
 * Anime.js v5 powered interactive celestial dot-grid background for the Hero.
 * Ripples outward from center on mount and on pointer click/hover.
 */
export function CelestialGrid() {
  const rootRef = useRef(null);
  const scopeRef = useRef(null);
  const cols = 11;
  const rows = 7;
  const total = cols * rows;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    scopeRef.current = createScope({ root }).add(() => {
      const tl = createTimeline({
        loop: true,
        defaults: { ease: 'inOutSine' },
      });

      tl.add('.celestial-dot', {
        scale: [
          { to: 1.65, duration: 900 },
          { to: 0.65, duration: 1100 },
        ],
        opacity: [
          { to: 0.55, duration: 900 },
          { to: 0.16, duration: 1100 },
        ],
        delay: stagger(95, { grid: [cols, rows], from: 'center' }),
      });
    });

    return () => {
      scopeRef.current?.revert();
    };
  }, []);

  const triggerRipple = (index) => {
    const root = rootRef.current;
    if (!root) return;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const dots = root.querySelectorAll('.celestial-dot');
    if (!dots.length) return;

    animate(dots, {
      scale: [
        { to: 2.3, duration: 360, ease: 'outExpo' },
        { to: 0.85, duration: 750, ease: 'outElastic(1, .6)' },
      ],
      opacity: [
        { to: 0.78, duration: 300 },
        { to: 0.22, duration: 800 },
      ],
      delay: stagger(45, { grid: [cols, rows], from: index }),
    });
  };

  return (
    <div ref={rootRef} className="celestial-grid" aria-hidden="true">
      {Array.from({ length: total }).map((_, i) => (
        <button
          key={i}
          type="button"
          tabIndex={-1}
          className="celestial-dot-cell"
          onMouseEnter={() => triggerRipple(i)}
          onClick={() => triggerRipple(i)}
        >
          <span className="celestial-dot" />
        </button>
      ))}
    </div>
  );
}

/**
 * Anime.js v5 staggered kinetic character/word reveal.
 * Splits text into spans and animates them with expo easing.
 */
export function KineticText({
  text,
  as: Tag = 'span',
  className = '',
  delay = 0,
  staggerMs = 28,
  mode = 'chars',
  inView = false,
}) {
  const containerRef = useRef(null);
  const hasPlayedRef = useRef(false);

  const tokens = mode === 'words' ? text.split(' ') : Array.from(text);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const items = el.querySelectorAll('.kinetic-unit');
    if (!items.length) return;

    if (prefersReduced) {
      items.forEach((node) => {
        node.style.opacity = '1';
        node.style.transform = 'none';
        node.style.filter = 'none';
      });
      return;
    }

    const play = () => {
      if (hasPlayedRef.current) return;
      hasPlayedRef.current = true;
      animate(items, {
        opacity: [0, 1],
        translateY: [26, 0],
        rotateX: [48, 0],
        filter: ['blur(6px)', 'blur(0px)'],
        duration: 850,
        ease: 'outExpo',
        delay: stagger(staggerMs, { start: delay }),
      });
    };

    if (!inView) {
      play();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          play();
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [delay, inView, staggerMs, text]);

  return (
    <Tag ref={containerRef} className={`kinetic-text ${className}`}>
      {tokens.map((token, idx) => (
        <span key={idx} className="kinetic-unit-wrap">
          <span className="kinetic-unit">
            {token === ' ' ? '\u00A0' : token}
            {mode === 'words' && idx < tokens.length - 1 ? '\u00A0' : ''}
          </span>
        </span>
      ))}
    </Tag>
  );
}

/**
 * Animated SVG celestial arch + sparkles for the Hero, drawn with animejs svg.createDrawable.
 */
export function HeroCelestialArch() {
  const svgRef = useRef(null);

  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const drawables = svg.createDrawable(el.querySelectorAll('.draw-path'));
    if (!drawables.length) return;

    const tl = createTimeline({ defaults: { ease: 'inOutQuad' } });
    tl.add(drawables, {
      draw: ['0 0', '0 1'],
      duration: 1500,
      delay: stagger(180, { start: 180 }),
    });

    return () => {
      tl.pause();
    };
  }, []);

  return (
    <svg
      ref={svgRef}
      className="hero-arch-svg"
      viewBox="0 0 600 220"
      fill="none"
      aria-hidden="true"
    >
      <path
        className="draw-path"
        d="M 40 200 C 120 35, 480 35, 560 200"
        stroke="currentColor"
        strokeWidth="1"
        strokeDasharray="3 5"
        opacity="0.35"
      />
      <path
        className="draw-path"
        d="M 105 200 C 175 75, 425 75, 495 200"
        stroke="currentColor"
        strokeWidth="1"
        opacity="0.28"
      />
      <path
        className="draw-path"
        d="M 300 26 L 300 50 M 288 38 L 312 38"
        stroke="currentColor"
        strokeWidth="1.2"
        opacity="0.55"
      />
    </svg>
  );
}

/**
 * Scroll-scrubbed section eyebrow with sweeping hairline rule.
 */
export function SectionEyebrow({ number, label }) {
  return (
    <motion.div
      className="eyebrow"
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.6 }}
    >
      <motion.span
        variants={{
          hidden: { opacity: 0, x: -14 },
          show: { opacity: 1, x: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
        }}
      >
        {number}
      </motion.span>
      <motion.i
        style={{ transformOrigin: 'left center' }}
        variants={{
          hidden: { scaleX: 0, opacity: 0.3 },
          show: {
            scaleX: 1,
            opacity: 1,
            transition: { duration: 0.9, delay: 0.12, ease: [0.22, 1, 0.36, 1] },
          },
        }}
      />
      <motion.em
        className="eyebrow-label"
        variants={{
          hidden: { opacity: 0, x: 14 },
          show: {
            opacity: 1,
            x: 0,
            transition: { duration: 0.65, delay: 0.2, ease: [0.22, 1, 0.36, 1] },
          },
        }}
      >
        {label}
      </motion.em>
    </motion.div>
  );
}

/**
 * Masked clip-path + vertical glide reveal for editorial blocks.
 */
export function MaskReveal({ children, className = '', delay = 0 }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 36, clipPath: 'inset(0 0 28% 0)' }}
      whileInView={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.85, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Animated SVG ornament with self-drawing halo & cross on scroll.
 */
export function SacredOrnament({ children }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 90%', 'center 55%'],
  });
  const pathLength = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  const rotate = useTransform(scrollYProgress, [0, 1], [-18, 0]);

  return (
    <div ref={ref} className="ornament-wrap">
      <motion.svg
        className="ornament-halo"
        viewBox="0 0 80 80"
        fill="none"
        style={{ rotate }}
        aria-hidden="true"
      >
        <motion.circle
          cx="40"
          cy="40"
          r="28"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="2 4"
          style={{ pathLength }}
          opacity="0.45"
        />
        <motion.circle
          cx="40"
          cy="40"
          r="35"
          stroke="currentColor"
          strokeWidth="0.75"
          style={{ pathLength }}
          opacity="0.25"
        />
      </motion.svg>
      <div className="ornament">{children}</div>
    </div>
  );
}

/**
 * Radiating SVG rings for the Closing section, scrubbed by scroll.
 */
export function ClosingAura() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end end'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 90, damping: 22 });
  const scale = useTransform(smooth, [0, 1], [0.65, 1.1]);
  const opacity = useTransform(smooth, [0, 0.5, 1], [0.05, 0.35, 0.55]);
  const rotate = useTransform(smooth, [0, 1], [-25, 15]);

  return (
    <motion.div
      ref={ref}
      className="closing-aura"
      style={{ scale, opacity, rotate }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 400 400" fill="none">
        <circle cx="200" cy="200" r="185" stroke="currentColor" strokeWidth="0.8" strokeDasharray="3 7" />
        <circle cx="200" cy="200" r="140" stroke="currentColor" strokeWidth="0.8" opacity="0.7" />
        <circle cx="200" cy="200" r="95" stroke="currentColor" strokeWidth="0.8" strokeDasharray="2 5" opacity="0.5" />
      </svg>
    </motion.div>
  );
}
