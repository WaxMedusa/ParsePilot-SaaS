'use client';

/**
 * Security email validation utilities.
 *
 * Checks if the configured securityEmail is a placeholder or example value
 * that should be replaced before launch.
 */

export const PLACEHOLDER_PREFIX = '[[REQUIRED:';

/** Known example/test email domains that should not be used in production */
const EXAMPLE_DOMAINS = new Set([
  'example.com',
  'example.org',
  'example.net',
  'test.com',
  'test.org',
  'localhost',
  'invalid',
  'domain.com',
  'email.com',
  'yourdomain.com',
  'mydomain.com',
  'company.com',
  'organization.com',
]);

/** Pattern to match placeholder format [[REQUIRED: ...]] */
const PLACEHOLDER_PATTERN = /^\[\[REQUIRED:\s*.+\]\]$/;

/**
 * Check if an email address is a placeholder value
 */
export function isPlaceholderEmail(email: string): boolean {
  if (!email || typeof email !== 'string') return true;
  const trimmed = email.trim();
  if (!trimmed) return true;
  return PLACEHOLDER_PATTERN.test(trimmed);
}

/**
 * Check if an email address uses an example/test domain
 */
export function isExampleDomainEmail(email: string): boolean {
  if (!email || typeof email !== 'string') return false;
  const trimmed = email.trim().toLowerCase();
  const atIndex = trimmed.lastIndexOf('@');
  if (atIndex === -1) return false;
  const domain = trimmed.slice(atIndex + 1);
  return EXAMPLE_DOMAINS.has(domain);
}

/**
 * Check if security email is properly configured (not placeholder, not example)
 */
export function isSecurityEmailConfigured(email: string): boolean {
  return !isPlaceholderEmail(email) && !isExampleDomainEmail(email);
}

/**
 * Get validation details for security email
 */
export function validateSecurityEmail(email: string): {
  isValid: boolean;
  isPlaceholder: boolean;
  isExampleDomain: boolean;
  message: string;
} {
  const isPlaceholder = isPlaceholderEmail(email);
  const isExampleDomain = isExampleDomainEmail(email);
  const isValid = !isPlaceholder && !isExampleDomain;

  let message = '';
  if (isPlaceholder) {
    message = 'Security email is a placeholder value and must be configured before launch.';
  } else if (isExampleDomain) {
    message = 'Security email uses an example domain (e.g., example.com) and must be replaced with a real address.';
  } else {
    message = 'Security email is properly configured.';
  }

  return { isValid, isPlaceholder, isExampleDomain, message };
}

/**
 * Log security email validation warning to console in development
 */
export function logSecurityEmailWarning(email: string): void {
  if (typeof window === 'undefined') return; // Server-side, skip
  if (process.env.NODE_ENV !== 'development') return;

  const validation = validateSecurityEmail(email);
  if (!validation.isValid) {
    console.warn(
      `%c[Security Config Warning]%c ${validation.message}`,
      'color: #f59e0b; font-weight: 600;',
      'color: inherit;'
    );
  }
}