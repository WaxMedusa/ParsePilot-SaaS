'use client';

import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import type { ProviderPreset } from '@/config/ai-providers';
import styles from './AiProviderStep.module.css';

export interface AiProviderStepProps {
  provider: string;
  onProviderChange: (id: string) => void;
  model: string;
  onModelChange: (value: string) => void;
  apiKey: string;
  onApiKeyChange: (value: string) => void;
  canManageAi: boolean;
  encryptionAvailable: boolean;
  aiOn: boolean;
  onSubmit: (key: string) => void;
  onSkip: () => void;
  onBack: () => void;
  busy: string | null;
  error: string | null;
  providers: Record<string, ProviderPreset>;
  providersLoading: boolean;
}

export function AiProviderStep({
  provider,
  onProviderChange,
  model,
  onModelChange,
  apiKey,
  onApiKeyChange,
  canManageAi,
  encryptionAvailable,
  aiOn,
  onSubmit,
  onSkip,
  onBack,
  busy,
  error,
  providers,
  providersLoading,
}: AiProviderStepProps) {
  const preset = providers[provider] || Object.values(providers)[0];

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const key = apiKey.trim();
    if (key.length < 10) {
      // Error handled in parent via onSubmit
      onSubmit(key);
      return;
    }
    onSubmit(key);
  };

  if (providersLoading) {
    return (
      <div className={styles.card} style={{ minHeight: '200px' }}>
        <p className={styles.eyebrow}>Loading providers…</p>
      </div>
    );
  }

  return (
    <form className={styles.card} onSubmit={handleSubmit}>
      {error ? (
        <div className={`${styles.notice} ${styles.noticeDanger}`} role="alert">
          {error}
        </div>
      ) : null}

      <p className={styles.eyebrow}>
        Step 02 · AI extraction <Badge tone="primary">Highly recommended</Badge>
      </p>
      <h1 className={styles.title}>Add a key to make extraction smarter.</h1>
      <p className={styles.lede}>
        Without a key, ParsePilot matches labels. With one, a model reads the whole page — remit-to blocks, PO
        numbers, item descriptions — and fills the fields the rules leave blank. Totals, dates and currencies are
        still validated by the same rules before anything reaches your review queue.
      </p>

      {!canManageAi ? (
        <div className={`${styles.notice} ${styles.noticeInfo}`} role="note">
          Only a workspace owner or admin can add the provider key. You can finish setup now and ask an
          administrator to add it under Settings → AI extraction.
        </div>
      ) : null}

      {canManageAi && !encryptionAvailable ? (
        <div className={`${styles.notice} ${styles.noticeWarning}`} role="note">
          Key storage is not configured on this deployment yet, so a key cannot be saved here. An administrator
          must set <code>SETTINGS_ENCRYPTION_KEY</code> first. You can still finish setup.
        </div>
      ) : null}

      {canManageAi && encryptionAvailable ? (
        <>
          <fieldset className={styles.fieldSet}>
            <legend className={styles.label}>Provider</legend>
            <div className={styles.providers}>
              {Object.entries(providers).map(([id, p]) => (
                <label
                  key={id}
                  className={`${styles.provider} ${provider === id ? styles.providerActive : ''}`}
                >
                  <input
                    type="radio"
                    name="provider"
                    value={id}
                    checked={provider === id}
                    onChange={() => onProviderChange(id)}
                  />
                  <span className={styles.providerName}>{p.name}</span>
                  <span className={styles.providerHint}>{p.hint}</span>
                </label>
              ))}
            </div>
            <span className={styles.hint}>
              Either one works. Any provider with an OpenAI-compatible endpoint works too — the full list, plus
              the Google Cloud Console route, is in Settings → AI extraction. You can switch later.
            </span>
          </fieldset>

          <label className={styles.field}>
            <span className={styles.label}>API key</span>
            <input
              className={styles.input}
              type="password"
              value={apiKey}
              onChange={(event) => onApiKeyChange(event.target.value)}
              placeholder={preset.keyPlaceholder}
              autoComplete="off"
            />
            <span className={styles.hint}>
              Encrypted at rest, used only for this workspace, and never shown again.
            </span>
          </label>

          <div className={styles.keySteps}>
            <span className={styles.keyStepsTitle}>How to get this key</span>
            <ol className={styles.keyStepsList}>
              {preset.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <a
              className={styles.keyStepsLink}
              href={preset.href}
              target="_blank"
              rel="noreferrer noopener"
            >
              {preset.linkLabel} ↗
            </a>
          </div>

          <label className={styles.field}>
            <span className={styles.label}>Model</span>
            <input
              className={styles.input}
              value={model}
              onChange={(event) => onModelChange(event.target.value)}
              placeholder={preset.exampleModel}
            />
            <span className={styles.hint}>
              Example: {preset.exampleModel} — leave this blank to use it. Any model your key can
              use works here; the provider's docs list the exact names. A small, low-cost model is usually enough.
            </span>
          </label>

          <div className={`${styles.notice} ${styles.noticeInfo}`} role="note">
            <div>
              <strong>Why your own key.</strong> It belongs to your provider account, so document text travels
              under your agreement with that provider rather than a shared ParsePilot account, and you can revoke
              it there at any time. Create it inside a project you own — in Google Cloud Console you can also
              restrict it to just the Generative Language API, so it cannot be spent on anything else. Settings →
              AI extraction walks through that route too.
            </div>
          </div>
        </>
      ) : null}

      <div className={styles.actions}>
        {canManageAi && encryptionAvailable ? (
          <>
            <Button type="submit" size="md" disabled={busy !== null}>
              {busy === 'key' ? 'Saving key…' : 'Save key and continue'}
            </Button>
            <Button type="button" variant="ghost" size="md" onClick={onSkip} disabled={busy !== null}>
              Skip for now
            </Button>
          </>
        ) : (
          <Button
            type="button"
            size="md"
            onClick={onSkip}
            disabled={busy !== null}
          >
            Continue
          </Button>
        )}
        <button type="button" className={styles.textLink} onClick={onBack} disabled={busy !== null}>
          ← Back
        </button>
      </div>
      {canManageAi && encryptionAvailable ? (
        <p className={styles.actionsNote}>
          Skipping is fine: the rules still run, and you can add a key later in Settings → AI extraction.
        </p>
      ) : null}
    </form>
  );
}