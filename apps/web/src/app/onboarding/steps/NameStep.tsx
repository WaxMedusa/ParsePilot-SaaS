'use client';

import { Button } from '@/components/ui/Button';
import styles from './NameStep.module.css';

type NameStepProps = {
  displayName: string;
  onDisplayNameChange: (name: string) => void;
  savedName: string;
  workspaceName: string;
  onSubmit: (name: string) => Promise<void>;
  busy: string | null;
  error: string | null;
};

export function NameStep({
  displayName,
  onDisplayNameChange,
  savedName,
  workspaceName,
  onSubmit,
  busy,
  error,
}: NameStepProps) {
  const firstName = (savedName.trim().split(/\s+/)[0] || 'there').slice(0, 40);

  return (
    <form className={styles.card} onSubmit={(e) => { e.preventDefault(); onSubmit(displayName); }}>
      {error ? (
        <div className={`${styles.notice} ${styles.noticeDanger}`} role="alert">
          {error}
        </div>
      ) : null}

      <p className={styles.eyebrow}>Welcome · {workspaceName}</p>
      <h1 className={styles.title}>What should we call you?</h1>
      <p className={styles.lede}>
        This is the name on documents you upload, review notes and exports — so your team knows who did what. Your
        Google name is already filled in; change it if you prefer.
      </p>

      <label className={styles.field}>
        <span className={styles.label}>Display name</span>
        <input
          className={styles.input}
          value={displayName}
          onChange={(event) => onDisplayNameChange(event.target.value)}
          placeholder="Your name"
          maxLength={80}
          autoComplete="name"
          autoFocus
        />
        <span className={styles.hint}>You can change this any time in Settings → Profile.</span>
      </label>

      <div className={styles.actions}>
        <Button type="submit" size="md" disabled={busy !== null}>
          {busy === 'name' ? 'Saving…' : 'Continue'}
        </Button>
        <span className={styles.actionsNote}>Takes about a minute.</span>
      </div>
    </form>
  );
}