'use client';

import { AlertTriangle, CheckCircle2, Shield } from 'lucide-react';
import { validateSecurityEmail, logSecurityEmailWarning } from '@/lib/security/validateSecurityEmail';
import { legalConfig } from '@/config/legal';
import styles from './SecurityEmailBanner.module.css';

/**
 * Banner shown on the security page when securityEmail is not properly configured.
 * Also logs a console warning in development.
 */
export function SecurityEmailBanner() {
  const validation = validateSecurityEmail(legalConfig.securityEmail);

  // Log warning in development
  if (typeof window !== 'undefined') {
    logSecurityEmailWarning(legalConfig.securityEmail);
  }

  // Don't render if email is properly configured
  if (validation.isValid) {
    return null;
  }

  return (
    <div className={styles.banner} role="alert" aria-live="polite">
      <div className={styles.iconWrapper}>
        {validation.isPlaceholder ? (
          <AlertTriangle size={20} aria-hidden="true" />
        ) : (
          <Shield size={20} aria-hidden="true" />
        )}
      </div>
      <div className={styles.content}>
        <p className={styles.title}>
          {validation.isPlaceholder
            ? 'Security contact email not configured'
            : 'Security contact email uses example domain'}
        </p>
        <p className={styles.message}>{validation.message}</p>
      </div>
      <div className={styles.action}>
        <a
          href="/contact"
          className={styles.link}
          rel="noopener noreferrer"
        >
          Configure security email
          <span aria-hidden="true">→</span>
        </a>
      </div>
    </div>
  );
}

/**
 * Small indicator shown in the document footer when security email is configured
 */
export function SecurityEmailStatus() {
  const validation = validateSecurityEmail(legalConfig.securityEmail);

  if (!validation.isValid) {
    return null;
  }

  return (
    <div className={styles.status} role="status" aria-live="polite">
      <CheckCircle2 size={14} aria-hidden="true" />
      <span>Security contact configured</span>
    </div>
  );
}