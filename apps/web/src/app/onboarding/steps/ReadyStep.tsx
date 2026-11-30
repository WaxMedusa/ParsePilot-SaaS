'use client';

import { Button } from '@/components/ui/Button';
import styles from './ReadyStep.module.css';

export interface ReadyStepProps {
  firstName: string;
  savedName: string;
  aiOn: boolean;
  canManageAi: boolean;
  encryptionAvailable: boolean;
  onFinish: () => void;
  onAddKey: () => void;
  busy: string | null;
  error: string | null;
}

export function ReadyStep({
  firstName,
  savedName,
  aiOn,
  canManageAi,
  encryptionAvailable,
  onFinish,
  onAddKey,
  busy,
  error,
}: ReadyStepProps) {
  return (
    <div className={styles.card}>
      {error ? (
        <div className={`${styles.notice} ${styles.noticeDanger}`} role="alert">
          {error}
        </div>
      ) : null}

      <p className={styles.eyebrow}>Step 03 · Ready</p>
      <h1 className={styles.title}>You&apos;re set up, {firstName}.</h1>
      <p className={styles.lede}>
        Upload an invoice, receipt, purchase order or statement and watch the pipeline run. Anything uncertain
        lands in your review queue rather than being guessed at.
      </p>

      <dl className={styles.summary}>
        <div className={styles.summaryRow}>
          <dt>Display name</dt>
          <dd>{savedName}</dd>
        </div>
        <div className={styles.summaryRow}>
          <dt>AI extraction</dt>
          <dd>{aiOn ? 'On · model read plus rule validation' : 'Rules only'}</dd>
        </div>
      </dl>

      {!aiOn ? (
        <div className={`${styles.notice} ${styles.noticeWarning}`} role="note">
          <div>
            <strong>AI extraction is off.</strong> It is the single biggest reduction in fields your team has to
            correct, and it takes about two minutes to switch on in Settings → AI extraction — the same page has
            the Google Cloud Console steps.
          </div>
        </div>
      ) : null}

      <div className={styles.actions}>
        <Button type="button" size="md" onClick={onFinish} disabled={busy !== null}>
          {busy === 'finish' ? 'Opening…' : 'Open dashboard'}
        </Button>
        {!aiOn && canManageAi && encryptionAvailable ? (
          <Button type="button" variant="secondary" size="md" onClick={onAddKey} disabled={busy !== null}>
            Add a key first
          </Button>
        ) : null}
      </div>
    </div>
  );
}