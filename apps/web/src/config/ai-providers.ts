/**
 * AI provider presets for onboarding.
 *
 * These are the defaults shown in the wizard. The full list, plus custom
 * endpoint support, lives in Settings → AI extraction and is seeded from
 * the database `AiProvider` table.
 */

export type ProviderId = 'google' | 'openai' | 'anthropic' | 'azure';

export interface ProviderPreset {
  name: string;
  hint: string;
  baseUrl: string;
  exampleModel: string;
  keyPlaceholder: string;
  linkLabel: string;
  href: string;
  steps: string[];
}

export const PROVIDERS: Record<ProviderId, ProviderPreset> = {
  google: {
    name: 'Google Gemini',
    hint: 'Fastest · all you need is a Google account',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai/',
    exampleModel: 'gemini-2.5-flash',
    keyPlaceholder: 'AIza… paste the key from AI Studio',
    linkLabel: 'aistudio.google.com/apikey',
    href: 'https://aistudio.google.com/apikey',
    steps: [
      'Open the link at the end of these steps and sign in with the Google account that should pay for this workspace\'s model calls.',
      'Press "Create API key". If it asks you to pick a project, let it create one — the name does not matter.',
      'Copy the key it shows you. It starts with "AIza".',
      'Paste it into the API key field above. That is the whole job.',
    ],
  },
  openai: {
    name: 'OpenAI',
    hint: 'The app default · needs an OpenAI account',
    baseUrl: 'https://api.openai.com/v1',
    exampleModel: 'gpt-4.1-mini',
    keyPlaceholder: 'sk-… paste the secret key',
    linkLabel: 'platform.openai.com/api-keys',
    href: 'https://platform.openai.com/api-keys',
    steps: [
      'Open the link at the end of these steps and sign in, or create an account if you don\'t have one.',
      'Choose "Create new secret key" and name it after this workspace.',
      'Copy it straight away — OpenAI shows it only once.',
      'Paste it into the API key field above.',
    ],
  },
  anthropic: {
    name: 'Anthropic',
    hint: 'Strong reasoning · needs an Anthropic account',
    baseUrl: 'https://api.anthropic.com/v1',
    exampleModel: 'claude-3-5-haiku-20241022',
    keyPlaceholder: 'sk-ant-… paste the secret key',
    linkLabel: 'console.anthropic.com/settings/keys',
    href: 'https://console.anthropic.com/settings/keys',
    steps: [
      'Open the link and sign in to your Anthropic Console.',
      'Go to API Keys and create a new key for this workspace.',
      'Copy the key — it starts with "sk-ant-".',
      'Paste it into the API key field above.',
    ],
  },
  azure: {
    name: 'Azure OpenAI',
    hint: 'Enterprise · needs Azure subscription',
    baseUrl: '', // Must be provided by user
    exampleModel: 'gpt-4o-mini',
    keyPlaceholder: 'Paste your Azure OpenAI key',
    linkLabel: 'portal.azure.com → Cognitive Services',
    href: 'https://portal.azure.com/#blade/HubsExtension/BrowseResource/resourceType/Microsoft.CognitiveServices%2Faccounts',
    steps: [
      'Open the Azure Portal and navigate to your Cognitive Services resource.',
      'Copy the endpoint and one of the keys from "Keys and Endpoint".',
      'Enter your custom endpoint in the Model field below, then paste the key.',
    ],
  },
};

export const DEFAULT_PROVIDER: ProviderId = 'google';