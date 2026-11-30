'use client';

import { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { apiRequest, errorMessage } from '@/lib/client/api';
import { FALLBACK_PROVIDERS, type ProviderId, type ProviderPreset } from '@/config/ai-providers';

type ProviderIdType = string;

type UseOnboardingWizardProps = {
  name: string;
  email: string;
  workspaceId: string;
  workspaceName: string;
  canManageAi: boolean;
  encryptionAvailable: boolean;
  aiConfigured: boolean;
};

export function useOnboardingWizard({
  name,
  email,
  workspaceId,
  workspaceName,
  canManageAi,
  encryptionAvailable,
  aiConfigured,
}: UseOnboardingWizardProps) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [displayName, setDisplayName] = useState(name);
  const [savedName, setSavedName] = useState(name);
  const [provider, setProvider] = useState<ProviderIdType>('google');
  const [model, setModel] = useState<string>('');
  const [apiKey, setApiKey] = useState('');
  const [aiOn, setAiOn] = useState(aiConfigured);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [providers, setProviders] = useState<Record<string, ProviderPreset>>(FALLBACK_PROVIDERS);
  const [providersLoading, setProvidersLoading] = useState(true);

  // Fetch providers from API on mount
  useEffect(() => {
    let mounted = true;
    async function fetchProviders() {
      try {
        const response = await fetch('/api/v1/ai/providers');
        if (response.ok) {
          const data = await response.json();
          if (mounted && data.providers && data.providers.length > 0) {
            // Convert array to record keyed by type
            const providerMap: Record<string, ProviderPreset> = {};
            for (const p of data.providers) {
              providerMap[p.type] = {
                type: p.type,
                name: p.name,
                hint: p.hint || '',
                baseUrl: p.baseUrl,
                defaultModel: p.defaultModel,
                exampleModel: p.defaultModel,
                keyPlaceholder: p.keyPlaceholder,
                keyLinkLabel: p.keyLinkLabel,
                keyLinkUrl: p.keyLinkUrl,
                href: p.keyLinkUrl,
                linkLabel: p.keyLinkLabel,
                setupSteps: p.setupSteps,
                steps: p.setupSteps,
                isCustom: p.isCustom,
              };
            }
            // Merge with fallbacks for any missing types
            setProviders({ ...FALLBACK_PROVIDERS, ...providerMap });
          }
        }
      } catch (err) {
        console.warn('Failed to fetch AI providers, using fallbacks:', err);
      } finally {
        if (mounted) setProvidersLoading(false);
      }
    }
    fetchProviders();
    return () => { mounted = false; };
  }, []);

  const firstName = (savedName.trim().split(/\s+/)[0] || email.split('@')[0] || 'there').slice(0, 40);

  const saveName = useCallback(async (trimmedName: string) => {
    if (!trimmedName) {
      setError('Enter the name your team will see.');
      return;
    }
    setBusy('name');
    setError(null);
    try {
      await apiRequest('/api/v1/profile', { method: 'PATCH', body: { name: trimmedName } });
      setSavedName(trimmedName);
      setStep(1);
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setBusy(null);
    }
  }, []);

  const saveKey = useCallback(async (key: string) => {
    const preset = providers[provider] || FALLBACK_PROVIDERS[provider];
    const trimmed = key.trim();
    if (trimmed.length < 10) {
      setError('Paste the full key — it is always longer than this.');
      return;
    }
    setBusy('key');
    setError(null);
    try {
      await apiRequest(`/api/v1/workspaces/${workspaceId}/ai-settings`, {
        method: 'PUT',
        workspaceId,
        body: { enabled: true, baseUrl: preset.baseUrl, model: model.trim() || preset.exampleModel, apiKey: trimmed },
      });
      setAiOn(true);
      setApiKey('');
      setStep(2);
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setBusy(null);
    }
  }, [provider, model, workspaceId, providers]);

  const skipKey = useCallback(() => {
    setError(null);
    setStep(2);
  }, []);

  const finish = useCallback(async () => {
    setBusy('finish');
    setError(null);
    try {
      await apiRequest('/api/v1/onboarding/complete', { method: 'POST' });
      router.replace('/dashboard');
      router.refresh();
    } catch (caught) {
      setError(errorMessage(caught));
      setBusy(null);
    }
  }, [router]);

  const onBack = useCallback(() => {
    setError(null);
    setStep((prev) => Math.max(0, prev - 1));
  }, []);

  const onAddKey = useCallback(() => {
    setError(null);
    setStep(1);
  }, []);

  const handleProviderChange = useCallback((id: string) => {
    setProvider(id);
    setModel('');
  }, []);

  return {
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
    canManageAi,
    encryptionAvailable,
    providers,
    providersLoading,
  };
}