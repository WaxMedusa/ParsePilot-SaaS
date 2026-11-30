/**
 * ParsePilot Motion System
 * Narrative-driven animation with semantic variants and brand-specific patterns
 *
 * Choreography Timeline:
 * Hero headline 0ms → Copy 120ms → CTA 180ms → Decorative items 240ms
 *
 * Note: This module provides CSS class names and CSS variables for the motion system.
 * The animation utilities are defined in globals.css and Hero.module.css.
 */

/* =========================================================================
   CSS Variable Integration
   ========================================================================== */

export const cssVariables = {
  /* Motion foundation */
  easeOut: 'cubic-bezier(0.22, 0.61, 0.36, 1)',
  easeIn: 'cubic-bezier(0.3, 0, 0.5, 1)',
  easeBounce: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
  easeSubtle: 'cubic-bezier(0.4, 0, 0.2, 1)',

  /* Duration tokens */
  duration: {
    micro: 60,
    tiny: 100,
    fast: 140,
    base: 240,
    slow: 400,
    choreographed: 720,
  },

  /* Narrative stagger delays (choreographed timeline) */
  delay: {
    narrativeHero: 0,
    narrativeCopy: 120,
    narrativeCta: 180,
    narrativeDecorative: 240,
  },

  /* Stagger indices for lists and grids */
  stagger: {
    first: 0,
    second: 100,
    third: 200,
    fourth: 300,
    fifth: 400,
  },
};

/* =========================================================================
   Semantic Type Roles (Typography)
   ========================================================================== */

export const fontRoles = {
  /* Font stacks by role */
  display: "'Instrument Sans Variable', 'Instrument Sans', ui-sans-serif, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  body: "'Instrument Sans Variable', 'Instrument Sans', ui-sans-serif, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  data: "'JetBrains Mono Variable', 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
  ui: "'Manrope Variable', 'Manrope', 'Instrument Sans Variable', ui-sans-serif, system-ui, sans-serif",

  /* Font properties by role */
  displayProps: {
    fontWeight: 480,
    letterSpacing: -0.065,
    lineHeight: 0.92,
  },
  bodyProps: {
    fontWeight: 420,
    lineHeight: 1.62,
  },
  dataProps: {
    fontWeight: 400,
    letterSpacing: -0.03,
  },
  uiProps: {
    fontWeight: 500,
    lineHeight: 1.4,
  },
};

/* =========================================================================
   CSS Class Names for Motion
   ========================================================================== */

export const animationClasses = {
  /* Entry animations - semantic variants for meaningful motion */
  entryHero: 'animate-entry-hero',
  entryCopy: 'animate-entry-copy',
  entryCta: 'animate-entry-cta',
  entryDecorative: 'animate-entry-decorative',

  /* Narrative delay classes */
  riseDelay1: 'rise-in-delay-1',
  riseDelay2: 'rise-in-delay-2',
  riseDelay3: 'rise-in-delay-3',
};

/* =========================================================================
   Utility Functions
   ========================================================================== */

/**
 * Returns the CSS variable name for a narrative delay
 * @param point - 'hero', 'copy', 'cta', or 'decorative'
 */
export function narrativeDelayVar(point: 'hero' | 'copy' | 'cta' | 'decorative'): string {
  const map = {
    hero: '--delay-narrative-hero',
    copy: '--delay-narrative-copy',
    cta: '--delay-narrative-cta',
    decorative: '--delay-narrative-decorative',
  };
  return map[point];
}

/**
 * Returns the CSS variable name for a duration
 * @param length - 'micro', 'tiny', 'fast', 'base', 'slow', or 'choreographed'
 */
export function durationVar(length: 'micro' | 'tiny' | 'fast' | 'base' | 'slow' | 'choreographed'): string {
  return `--duration-${length}`;
}

/**
 * Creates a CSS class for staggered delays based on index
 * @param index - The item's position in the sequence (0-based)
 * @param baseDelay - Base delay in milliseconds
 * @param staggerDelay - Delay increment per item in milliseconds
 */
export function staggeredDelayClass(
  index: number,
  baseDelay: number = 0,
  staggerDelay: number = 80
): string {
  return `rise-in-delay-${index + 1}`;
}

/* =========================================================================
   Export all animation utilities
   ========================================================================== */

export const motion = {
  cssVariables,
  fontRoles,
  animationClasses,
  utils: {
    narrativeDelayVar,
    durationVar,
    staggeredDelayClass,
  },
};