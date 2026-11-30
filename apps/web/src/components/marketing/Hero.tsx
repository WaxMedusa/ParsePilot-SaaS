import Link from 'next/link';
import { ButtonLink } from '@/components/ui/Button';
import { ProductPreview } from './ProductPreview';
import { Reveal } from '@/components/motion/Reveal';
import styles from './Hero.module.css';

const PROOF = [
  {
    index: '01',
    title: 'Native text first',
    body: 'Read the PDF text layer. OCR only on pages that genuinely need it.',
  },
  {
    index: '02',
    title: 'Built for review',
    body: 'Confidence, corrections and arithmetic checks before anything is exported.',
  },
  {
    index: '03',
    title: 'Auditable by design',
    body: 'Versioned extractions, attributed edits and a durable processing record.',
  },
];

export function Hero() {
  return (
    <section className={`${styles.hero} hero`}>
      <div className={`container ${styles.inner}`}>
        <Reveal as="div" className={styles.meta} direction="up" intensity="subtle">
          <p className="kicker">Document intelligence / 01</p>
          <p className={styles.metaNote}>For finance and operations teams</p>
        </Reveal>

        <div className={styles.copy}>
          <Reveal as="h1" className={styles.headline} direction="up" intensity="elegant" delay={0}>
            <span className={styles.line}>
              <span className={styles.lineInner}>Turn invoices</span>
            </span>
            <span className={styles.line}>
              <span className={styles.lineInner}>into data your team</span>
            </span>
            <span className={styles.line}>
              <span className={styles.lineInner}>
                can <span className={styles.trust}>trust.</span>
              </span>
            </span>
          </Reveal>
          <Reveal className={styles.description} delay={90} direction="up" intensity="subtle">
            ParsePilot reads native PDFs and scans, extracts line-item detail, validates the arithmetic,
            and routes anything uncertain to a human review queue. Every correction is versioned, and
            every value is traceable back to the source document.
          </Reveal>
          <Reveal className={styles.actions} delay={150} direction="up" intensity="elegant">
            <ButtonLink href="/signup" size="lg" iconAfter={<span aria-hidden="true">↗</span>} className="pressable">
              Start free — 100 pages
            </ButtonLink>
            <Link href="#pipeline" className={styles.textLink}>
              See the pipeline <span aria-hidden="true">↓</span>
            </Link>
          </Reveal>
          <Reveal className={styles.finePrint} delay={210} direction="up" intensity="subtle">
            Start in seconds. Keep your data yours. No card until you&apos;re ready.
          </Reveal>
        </div>

        <Reveal className={styles.visual} delay={180} direction="scale" intensity="elegant">
          <ProductPreview />
          <div className={styles.caption}>
            <span>Illustrative workspace</span>
            <span>Synthetic document data</span>
          </div>
        </Reveal>

        <div className={styles.proof}>
          {PROOF.map((item, index) => (
            <Reveal key={item.index} as="div" delay={index * 80} className={styles.proofItem} direction="up" intensity="elegant">
              <span className={styles.proofIndex}>{item.index}</span>
              <div>
                <p className={styles.proofTitle}>{item.title}</p>
                <p className={styles.proofBody}>{item.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}