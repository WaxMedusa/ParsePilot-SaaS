/** AI provider configuration — extracted from OnboardingWizard for reuse. */
export const PROVIDERS = {
  google: {
    id: 'google' as const,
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
    id: 'openai' as const,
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
} as const;

export type ProviderId = keyof typeof PROVIDERS;
export type ProviderConfig = (typeof PROVIDERS)[ProviderId];