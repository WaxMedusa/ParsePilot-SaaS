'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { PublicPlan } from '@/lib/billing/plans';
import { formatCurrencyCents } from '@/lib/format';
import { Reveal } from '@/components/motion/Reveal';
import { ButtonLink } from '@/components/ui/Button';
import styles from './PricingTeaser.module.css';

const ORDER = ['free', 'starter', 'growth'];

interface WaitlistResponse {
  ok: boolean;
  message?: string;
}

export function PricingTeaser({ plans }: { plans: PublicPlan[] }) {
  const visible = ORDER.map((code) => plans.find((plan) => plan.code === code)).filter((plan): plan is PublicPlan => Boolean(plan));
  const [waitlistState, setWaitlistState] = useState<{ planCode: string; status: 'idle' | 'pending' | 'success' | 'error'; message?: string } | null>(null);

  const handleWaitlist = async (planCode: string, email: string) => {
    setWaitlistState({ planCode, status: 'pending' });
    try {
      const response = await fetch('/api/v1/waitlist', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, planCode }),
      });
      const data = (await response.json()) as WaitlistResponse;
      if (response.ok && data.ok) {
        setWaitlistState({ planCode, status: 'success', message: data.message || 'You\'re on the list! We\'ll email you when paid plans open.' });
      } else {
        setWaitlistState({ planCode, status: 'error', message: data.message || 'Something went wrong. Try again.' });
      }
    } catch {
      setWaitlistState({ planCode, status: 'error', message: 'Network error. Please try again.' });
    }
  };

  const renderAction = (plan: PublicPlan) => {
    const featured = plan.code === 'starter';
    const isFree = plan.priceCents === 0;
    const stripeReady = plan.stripeConfigured;

    if (isFree) {
      return (
        <ButtonLink
          href={`/signup?plan=${plan.code}`}
          variant={featured ? 'primary' : 'secondary'}
          size="sm"
          iconAfter={<span aria-hidden="true">↗</span>}
          className={styles.cta}
        >
          Start free
        </ButtonLink>
      );
    }

    if (stripeReady) {
      return (
        <ButtonLink
          href={`/signup?plan=${plan.code}`}
          variant={featured ? 'primary' : 'secondary'}
          size="sm"
          iconAfter={<span aria-hidden="true">↗</span>}
          className={styles.cta}
        >
          Choose {plan.name}
        </ButtonLink>
      );
    }

    // Stripe not configured - show waitlist CTA
    const state = waitlistState?.planCode === plan.code ? waitlistState : null;

    if (state?.status === 'success') {
      return (
        <div className={styles.waitlistSuccess}>
          <span aria-hidden="true">✓</span>
          <span>{state.message}</span>
        </div>
      );
    }

    if (state?.status === 'pending') {
      return (
        <button className={styles.cta} disabled style={{ opacity: 0.7 }}>
          Joining...
        </button>
      );
    }

    if (state?.status === 'error') {
      return (
        <div className={styles.waitlistError}>
          <span className={styles.errorMessage}>{state.message}</span>
          <button
            className={styles.retryBtn}
            onClick={() => {
              const email = prompt('Enter your email to join the waitlist:');
              if (email?.trim()) handleWaitlist(plan.code, email.trim());
            }}
          >
            Try again
          </button>
        </div>
      );
    }

    // Default: show waitlist button
    return (
      <button
        className={styles.cta}
        onClick={() => {
          const email = prompt('Enter your email to join the waitlist for ' + plan.name + ':');
          if (email?.trim()) handleWaitlist(plan.code, email.trim());
        }}
      >
        Join waitlist for {plan.name} <span aria-hidden="true">↗</span>
      </button>
    );
  };

  return (
    <section className={styles.section} id="pricing">
      <div className="container">
        <header className={styles.header}>
          <p className="kicker">08 / Pricing</p>
          <div className={styles.headerGrid}>
            <Reveal as="h2" className={styles.heading} direction="scale" intensity="elegant">
              Start small.
              <br />
              <em className="serif">Grow on pages, with your team.</em>
            </Reveal>
            <Reveal className={styles.lede} delay={90} direction="up" intensity="subtle">
              Every plan includes the review queue, versioned extractions and private storage. Page limits are enforced
              server-side and reset at the start of each billing period; team seats are enforced when invitations are
              sent or accepted.
            </Reveal>
          </div>
        </header>

        <div className={styles.table}>
          <div className={styles.tableHead} aria-hidden="true">
            <span>Plan</span>
            <span>Monthly</span>
            <span>Pages</span>
            <span>Max file</span>
            <span>Members</span>
            <span />
          </div>

          {visible.map((plan, index) => {
            const featured = plan.code === 'starter';
            const price = plan.priceCents === 0 ? 'Free' : formatCurrencyCents(plan.priceCents, plan.currency);
            return (
              <Reveal
                key={plan.code}
                as="article"
                className={`${styles.row} ${featured ? styles.featured : ''}`}
                delay={index * 90}
                direction="up"
                intensity={featured ? 'bold' : 'elegant'}
              >
                <div className={styles.identity}>
                  <div className={styles.nameRow}>
                    <h3 className={styles.planName}>{plan.name}</h3>
                    {featured ? <span className={styles.tag}>Most teams start here</span> : null}
                  </div>
                  <p className={styles.description}>{plan.description}</p>
                  <ul className={styles.features}>
                    {plan.features.slice(0, 4).map((feature) => (
                      <li key={feature}>{feature}</li>
                    ))}
                  </ul>
                </div>

                <div className={styles.price}>
                  <strong>{price}</strong>
                  {plan.priceCents > 0 ? <span>/ month</span> : <span>no card required</span>}
                </div>

                <div className={`${styles.spec} ${styles.specPages}`}>
                  <span>Pages</span>
                  <strong>{plan.monthlyPageLimit.toLocaleString('en-US')}</strong>
                  <small>per month</small>
                </div>

                <div className={`${styles.spec} ${styles.specFile}`}>
                  <span>Max file</span>
                  <strong>{plan.maxUploadMb} MB</strong>
                  <small>per upload</small>
                </div>

                <div className={`${styles.spec} ${styles.specMembers}`}>
                  <span>Members</span>
                  <strong>{plan.maxMembers}</strong>
                  <small>per workspace</small>
                </div>

                <div className={styles.action}>
                  {renderAction(plan)}
                </div>
              </Reveal>
            );
          })}
        </div>

        <Reveal className={styles.footerRow} delay={320} direction="up" intensity="subtle">
          <p>Need a volume agreement or a signed DPA? Enterprise terms are available on request. Paid self-serve checkout opens when billing is configured.</p>
          <Link href="/pricing" className={styles.footerLink}>
            Compare all plans <span aria-hidden="true">↗</span>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
