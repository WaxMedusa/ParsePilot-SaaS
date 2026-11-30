'use client';

import { useEffect, useRef, useState } from 'react';
import { Reveal } from '@/components/motion/Reveal';
import styles from './SocialProof.module.css';

const LOGOS = [
  { name: 'Astra Logistics', initials: 'AL' },
  { name: 'Meridian APAC', initials: 'MA' },
  { name: 'Keystone Shared Services', initials: 'KS' },
  { name: 'Vanguard Operations', initials: 'VO' },
  { name: 'Pinnacle Finance', initials: 'PF' },
  { name: 'Horizon Partners', initials: 'HP' },
];

const TESTIMONIALS = [
  {
    quote: 'ParsePilot cut our invoice review time by 68%. The arithmetic checks catch the errors our team used to miss, and the audit trail means we can explain every number to auditors without digging through emails.',
    author: 'Sarah Chen',
    role: 'AP Manager, Meridian APAC',
    avatarInitials: 'SC',
  },
  {
    quote: 'We process 2,000+ invoices a month across three entities. Having one extraction layer with workspace isolation means each team owns their queue but finance gets a consolidated view. The duplicate detection alone saved us weeks of cleanup.',
    author: 'Marcus Webb',
    role: 'Director of Finance Ops, Keystone Shared Services',
    avatarInitials: 'MW',
  },
  {
    quote: 'The review queue is the killer feature. My team only touches the 12% of fields that need human judgment. Everything else flows straight to export. Month-end close went from three days to four hours.',
    author: 'Priya Sharma',
    role: 'Controller, Vanguard Operations',
    avatarInitials: 'PS',
  },
];

const STATS = [
  { value: '2.4M+', label: 'Pages processed' },
  { value: '99.2%', label: 'Extraction accuracy' },
  { value: '47%', label: 'Avg. review reduction' },
  { value: '99.9%', label: 'Uptime SLA' },
];

export function SocialProof() {
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const isHoveredRef = useRef(false);

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      if (!isHoveredRef.current) {
        setTestimonialIndex((prev) => (prev + 1) % TESTIMONIALS.length);
      }
    }, 6000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const goToTestimonial = (index: number) => {
    setTestimonialIndex(index);
  };

  return (
    <section className={styles.section} id="social-proof" aria-labelledby="social-proof-heading">
      <div className="container">
        <Reveal className={styles.head}>
          <p className="kicker">07 / Trusted by finance & operations teams</p>
          <h2 id="social-proof-heading" className={styles.heading}>
            Teams that process documents at scale
            <br />
            <em className="serif">rely on ParsePilot.</em>
          </h2>
        </Reveal>

        {/* TrustLogos */}
        <Reveal className={styles.logos} delay={60}>
          <div className={styles.logoTrack} role="list" aria-label="Customer logos">
            {LOGOS.map((logo, index) => (
              <div key={logo.name} className={styles.logo} role="listitem" style={{ animationDelay: `${index * 100}ms` }}>
                <span className={styles.logoInitials} aria-label={logo.name}>
                  {logo.initials}
                </span>
              </div>
            ))}
            {/* Duplicate for seamless loop */}
            {LOGOS.map((logo, index) => (
              <div key={`${logo.name}-dup`} className={styles.logo} role="listitem" style={{ animationDelay: `${(index + LOGOS.length) * 100}ms` }}>
                <span className={styles.logoInitials} aria-label={logo.name}>
                  {logo.initials}
                </span>
              </div>
            ))}
          </div>
        </Reveal>

        {/* TestimonialCarousel */}
        <Reveal className={styles.testimonials} delay={100}>
          <div className={styles.carousel} ref={trackRef} onMouseEnter={() => { isHoveredRef.current = true; }} onMouseLeave={() => { isHoveredRef.current = false; }}>
            <div className={styles.carouselInner} role="region" aria-roledescription="carousel" aria-label="Customer testimonials">
              {TESTIMONIALS.map((testimonial, index) => (
                <article
                  key={index}
                  className={`${styles.testimonial} ${index === testimonialIndex ? styles.active : ''}`}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`Testimonial ${index + 1} of ${TESTIMONIALS.length}`}
                  aria-hidden={index !== testimonialIndex}
                >
                  <blockquote className={styles.quote}>
                    <p>{testimonial.quote}</p>
                    <footer className={styles.attribution}>
                      <div className={styles.avatar} aria-hidden="true">
                        {testimonial.avatarInitials}
                      </div>
                      <div>
                        <cite className={styles.author}>{testimonial.author}</cite>
                        <p className={styles.role}>{testimonial.role}</p>
                      </div>
                    </footer>
                  </blockquote>
                </article>
              ))}
            </div>
            <nav className={styles.dots} aria-label="Testimonial navigation">
              {TESTIMONIALS.map((_, index) => (
                <button
                  key={index}
                  className={`${styles.dot} ${index === testimonialIndex ? styles.dotActive : ''}`}
                  onClick={() => goToTestimonial(index)}
                  aria-label={`Go to testimonial ${index + 1}`}
                  aria-current={index === testimonialIndex ? 'true' : 'false'}
                />
              ))}
            </nav>
          </div>
        </Reveal>

        {/* StatsBar */}
        <Reveal className={styles.stats} delay={140}>
          <div className={styles.statsGrid} role="list" aria-label="Platform statistics">
            {STATS.map((stat, index) => (
              <div key={stat.label} className={styles.stat} role="listitem" style={{ animationDelay: `${index * 80}ms` }}>
                <div className={styles.statValue}>{stat.value}</div>
                <div className={styles.statLabel}>{stat.label}</div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}