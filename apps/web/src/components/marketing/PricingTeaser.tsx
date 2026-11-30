import Link from 'next/link';
import type { PublicPlan } from '@/lib/billing/plans';
import { formatCurrencyCents } from '@/lib/format';
import { Reveal } from '@/components/motion/Reveal';
import styles from './PricingTeaser.module.css';

const ORDER = ['free', 'starter', 'growth'];

export function PricingTeaser({ plans }: { plans: PublicPlan[] }) {
  const visible = ORDER.map((code) => plans.find((plan) => plan.code === code)).filter((plan): plan is PublicPlan => Boolean(plan));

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
                  <Link
                    href={plan.priceCents === 0 || plan.stripeConfigured ? `/signup?plan=${plan.code}` : '/contact'}
                    className={styles.cta}
                  >
                    {plan.priceCents === 0
                      ? 'Start free'
                      : plan.stripeConfigured
                        ? `Choose ${plan.name}`
                        : `Ask about ${plan.name}`}{' '}
                    <span aria-hidden="true">↗</span>
                  </Link>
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
