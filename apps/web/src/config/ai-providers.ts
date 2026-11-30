/**
 * AI provider presets for onboarding.
 *
 * These are the defaults shown in the wizard. The full list, plus custom
 * endpoint support, lives in Settings → AI extraction and is seeded from
 * the database `AiProvider` table.
 *
 * NOTE: These are fallback/seed values. The actual providers are fetched
 * from /api/v1/ai/providers at runtime with these as fallback.
 */

export type ProviderId = 'google' | 'openai' | 'anthropic' | 'azure' | string;

export interface ProviderPreset {
  type: string;
  name: string;
  hint: string;
  baseUrl: string;
  defaultModel: string;
  exampleModel: string;
  keyPlaceholder: string;
  keyLinkLabel: string;
  keyLinkUrl: string;
  href: string;
  linkLabel: string;
  setupSteps: string[];
  steps: string[];
  isCustom?: boolean;
}

export const FALLBACK_PROVIDERS: Record<string, ProviderPreset> = {
  google: {
    type: 'google',
    name: 'Google Gemini',
    hint: 'Fastest · all you need is a Google account',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai/',
    defaultModel: 'gemini-2.5-flash',
    exampleModel: 'gemini-2.5-flash',
    keyPlaceholder: 'AIza… paste the key from AI Studio',
    keyLinkLabel: 'aistudio.google.com/apikey',
    keyLinkUrl: 'https://aistudio.google.com/apikey',
    href: 'https://aistudio.google.com/apikey',
    linkLabel: 'aistudio.google.com/apikey',
    setupSteps: [
      'Open the link at the end of these steps and sign in with the Google account that should pay for this workspace\'s model calls.',
      'Press "Create API key". If it asks you to pick a project, let it create one — the name does not matter.',
      'Copy the key it shows you. It starts with "AIza".',
      'Paste it into the API key field above. That is the whole job.',
    ],
    steps: [
      'Open the link at the end of these steps and sign in with the Google account that should pay for this workspace\'s model calls.',
      'Press "Create API key". If it asks you to pick a project, let it create one — the name does not matter.',
      'Copy the key it shows you. It starts with "AIza".',
      'Paste it into the API key field above. That is the whole job.',
    ],
  },
  openai: {
    type: 'openai',
    name: 'OpenAI',
    hint: 'The app default · needs an OpenAI account',
    baseUrl: 'https://api.openai.com/v1',
    defaultModel: 'gpt-4.1-mini',
    exampleModel: 'gpt-4.1-mini',
    keyPlaceholder: 'sk-… paste the secret key',
    keyLinkLabel: 'platform.openai.com/api-keys',
    keyLinkUrl: 'https://platform.openai.com/api-keys',
    href: 'https://platform.openai.com/api-keys',
    linkLabel: 'platform.openai.com/api-keys',
    setupSteps: [
      'Open the link at the end of these steps and sign in, or create an account if you don\'t have one.',
      'Choose "Create new secret key" and name it after this workspace.',
      'Copy it straight away — OpenAI shows it only once.',
      'Paste it into the API key field above.',
    ],
    steps: [
      'Open the link at the end of these steps and sign in, or create an account if you don\'t have one.',
      'Choose "Create new secret key" and name it after this workspace.',
      'Copy it straight away — OpenAI shows it only once.',
      'Paste it into the API key field above.',
    ],
  },
  anthropic: {
    type: 'anthropic',
    name: 'Anthropic',
    hint: 'Strong reasoning · needs an Anthropic account',
    baseUrl: 'https://api.anthropic.com/v1/',
    defaultModel: 'claude-3-5-haiku-latest',
    exampleModel: 'claude-3-5-haiku-latest',
    keyPlaceholder: 'sk-ant-… paste the secret key',
    keyLinkLabel: 'console.anthropic.com/settings/keys',
    keyLinkUrl: 'https://console.anthropic.com/settings/keys',
    href: 'https://console.anthropic.com/settings/keys',
    linkLabel: 'console.anthropic.com/settings/keys',
    setupSteps: [
      'Open the link and sign in to your Anthropic Console.',
      'Go to API Keys and create a new key for this workspace.',
      'Copy the key — it starts with "sk-ant-".',
      'Paste it into the API key field above.',
    ],
    steps: [
      'Open the link and sign in to your Anthropic Console.',
      'Go to API Keys and create a new key for this workspace.',
      'Copy the key — it starts with "sk-ant-".',
      'Paste it into the API key field above.',
    ],
  },
  azure: {
    type: 'azure',
    name: 'Azure OpenAI',
    hint: 'Enterprise · needs Azure subscription',
    baseUrl: 'https://{resource}.openai.azure.com/openai/deployments/{deployment}/',
    defaultModel: 'gpt-4o-mini',
    exampleModel: 'gpt-4o-mini',
    keyPlaceholder: 'Paste your Azure OpenAI key',
    keyLinkLabel: 'portal.azure.com → Cognitive Services',
    keyLinkUrl: 'https://portal.azure.com/#blade/HubsExtension/BrowseResource/resourceType/Microsoft.CognitiveServices%2Faccounts',
    href: 'https://portal.azure.com/#blade/HubsExtension/BrowseResource/resourceType/Microsoft.CognitiveServices%2Faccounts',
    linkLabel: 'portal.azure.com → Cognitive Services',
    setupSteps: [
      'Open the Azure Portal and navigate to your Cognitive Services resource.',
      'Copy the endpoint and one of the keys from "Keys and Endpoint".',
      'Enter your custom endpoint in the Model field below, then paste the key.',
    ],
    steps: [
      'Open the Azure Portal and navigate to your Cognitive Services resource.',
      'Copy the endpoint and one of the keys from "Keys and Endpoint".',
      'Enter your custom endpoint in the Model field below, then paste the key.',
    ],
  },
};

export const DEFAULT_PROVIDER: ProviderId = 'google';

// Re-export for backward compatibility
export const PROVIDERS = FALLBACK_PROVIDERS;
export type ProviderPresetType = ProviderPreset;