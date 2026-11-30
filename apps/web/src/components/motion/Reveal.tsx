'use client';

import { useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from 'react';
import styles from './Reveal.module.css';

let gateOpen = false;

/**
 * Content is visible by default. The hidden state is only applied once this
 * component mounts, so nothing depends on JavaScript to be readable.
 */
function openMotionGate() {
  if (gateOpen || typeof document === 'undefined') return;
  gateOpen = true;
  document.documentElement.dataset.motion = 'ready';
}

/** Elements that can carry the reveal without adding a wrapping box, which
 *  matters for children of a grid. */
type RevealTag =
  | 'div'
  | 'section'
  | 'article'
  | 'header'
  | 'footer'
  | 'aside'
  | 'figure'
  | 'li'
  | 'p'
  | 'h1'
  | 'h2'
  | 'h3';

/** Direction of the reveal transform, applied through a custom property. */
type RevealDirection = 'up' | 'down' | 'left' | 'right' | 'scale' | 'none';

/** How far and how long the element travels. Sets both the distance and the
 *  settle curve so an "elegant" reveal reads calmer than a "bold" one. */
type RevealIntensity = 'subtle' | 'elegant' | 'bold';

/** Maps a direction to a translate value used by the CSS. Scale uses no
 *  translate; none disables the transform entirely. */
const DIRECTION_DISTANCE: Record<RevealDirection, string> = {
  up: 'var(--reveal-distance, 20px)',
  down: 'calc(var(--reveal-distance, 20px) * -1)',
  left: 'var(--reveal-distance, 20px)',
  right: 'calc(var(--reveal-distance, 20px) * -1)',
  scale: '0',
  none: '0',
};

/** Distance and duration per intensity tier. */
const INTENSITY: Record<RevealIntensity, { distance: string; duration: string }> = {
  subtle: { distance: '12px', duration: '560ms' },
  elegant: { distance: '22px', duration: '820ms' },
  bold: { distance: '36px', duration: '960ms' },
};

type RevealProps = {
  children: ReactNode;
  /** Milliseconds of stagger, applied through a custom property. */
  delay?: number;
  className?: string;
  style?: CSSProperties;
  as?: RevealTag;
  /** Which way the element travels as it reveals. */
  direction?: RevealDirection;
  /** How far and fast it travels. Defaults to the system "elegant" feel. */
  intensity?: RevealIntensity;
};

export function Reveal({
  children,
  delay = 0,
  className,
  style,
  as = 'div',
  direction = 'up',
  intensity = 'elegant',
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    openMotionGate();

    const node = ref.current;
    if (!node) return;

    if (typeof IntersectionObserver === 'undefined') {
      node.dataset.revealed = 'true';
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.revealed = 'true';
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.12 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const Component = as as ElementType;
  const { distance, duration } = INTENSITY[intensity];

  const vars = {
    '--reveal-delay': `${delay}ms`,
    '--reveal-distance': direction === 'scale' ? distance : DIRECTION_DISTANCE[direction],
    '--reveal-duration': duration,
    '--reveal-direction': direction,
  } as CSSProperties;

  return (
    <Component
      ref={ref}
      className={className ? `${styles.reveal} ${className}` : styles.reveal}
      style={{ ...style, ...vars }}
      data-reveal-direction={direction}
    >
      {children}
    </Component>
  );
}

