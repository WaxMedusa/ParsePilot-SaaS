'use client';

import { Reveal } from '@/components/motion/Reveal';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { NameStep } from './steps/NameStep';
import { AiProviderStep } from './steps/AiProviderStep';
import { ReadyStep } from './steps/ReadyStep';
import { useOnboardingWizard } from './useOnboardingWizard';
import styles from './OnboardingWizard.module.css';

const STEPS = ['Name', 'AI extraction', 'Ready'];

type OnboardingWizardProps = {
  name: string;
  email: string;
  workspaceId: string;
  workspaceName: string;
  canManageAi: boolean;
  encryptionAvailable: boolean;
  aiConfigured: boolean;
};

export function OnboardingWizard({
  name,
  email,
  workspaceId,
  workspaceName,
  canManageAi,
  encryptionAvailable,
  aiConfigured,
}: OnboardingWizardProps) {
  const {
    step,
    displayName,
    setDisplayName,
    savedName,
    provider,
    model,
    setModel,
    apiKey,
    setApiKey,
    aiOn,
    firstName,
    busy,
    error,
    saveName,
    saveKey,
    skipKey,
    finish,
    onBack,
    onAddKey,
    handleProviderChange,
    canManageAi: stepCanManageAi,
    encryptionAvailable: stepEncryptionAvailable,
  providers,
  providersLoading,
} = useOnboardingWizard({
    name,
    email,
    workspaceId,
    workspaceName,
    canManageAi,
    encryptionAvailable,
    aiConfigured,
  });

  return (
    <div className={styles.stack}>
      <ol className={styles.rail} aria-label="Onboarding progress">
        {STEPS.map((label, index) => (
          <li
            key={label}
            className={`${styles.railItem} ${index === step ? styles.railActive : ''} ${
              index < step ? styles.railDone : ''
            }`}
            aria-current={index === step ? 'step' : undefined}
          >
            <span className={styles.railIndex}>{String(index + 1).padStart(2, '0')}</span>
            <span>{label}</span>
          </li>
        ))}
      </ol>

      <div className={styles.steps} role="group" aria-label="Onboarding steps">
        <Reveal as="div" delay={0} className={styles.stepWrapper} data-step="0">
          {step === 0 ? (
            <NameStep
              displayName={displayName}
              onDisplayNameChange={setDisplayName}
              savedName={savedName}
              workspaceName={workspaceName}
              onSubmit={saveName}
              busy={busy}
              error={error}
            />
          ) : null}
        </Reveal>

        <Reveal as="div" delay={0} className={styles.stepWrapper} data-step="1">
          {step === 1 ? (
            <AiProviderStep
              provider={provider}
              onProviderChange={handleProviderChange}
              model={model}
              onModelChange={setModel}
              apiKey={apiKey}
              onApiKeyChange={setApiKey}
              canManageAi={stepCanManageAi}
              encryptionAvailable={stepEncryptionAvailable}
              aiOn={aiOn}
              onSubmit={saveKey}
              onSkip={skipKey}
              onBack={onBack}
              busy={busy}
              error={error}
              providers={providers}
              providersLoading={providersLoading}
            />
          ) : null}
        </Reveal>

        <Reveal as="div" delay={0} className={styles.stepWrapper} data-step="2">
          {step === 2 ? (
            <ReadyStep
              firstName={firstName}
              savedName={savedName}
              aiOn={aiOn}
              canManageAi={stepCanManageAi}
              encryptionAvailable={stepEncryptionAvailable}
              onFinish={finish}
              onAddKey={onAddKey}
              busy={busy}
              error={error}
            />
          ) : null}
        </Reveal>
      </div>
    </div>
  );
}