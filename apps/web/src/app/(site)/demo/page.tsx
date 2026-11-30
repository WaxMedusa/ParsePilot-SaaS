'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FileText, Image as ImageIcon, X, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { optimizeImage, savedPercent } from '@/lib/client/image-tools';
import { formatBytes } from '@/lib/format';
import styles from './DemoPage.module.css';

const ACCEPT = '.pdf,.png,.jpg,.jpeg,.tif,.tiff,.webp';
const PREVIEWABLE = /^image\/(png|jpeg|webp)$/i;
const MAX_PAGES = 2;
const MAX_SIZE_MB = 10;

type UploadState = {
  id: string;
  name: string;
  size: number;
  type: string;
  previewUrl: string | null;
  status: 'idle' | 'uploading' | 'processing' | 'done' | 'error';
  progress: number;
  optimizedFrom?: number | null;
  message?: string;
  documentId?: string;
  extractionRunId?: string;
};

type DemoSession = {
  uploadCount: number;
  lastUpload: number;
};

function getDemoSession(): DemoSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const stored = sessionStorage.getItem('parsepilot_demo');
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

function saveDemoSession(session: DemoSession) {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem('parsepilot_demo', JSON.stringify(session));
  } catch {
    // ignore
  }
}

function checkRateLimit(): { allowed: boolean; retryAfter?: number } {
  const session = getDemoSession();
  const now = Date.now();
  const hour = 60 * 60 * 1000;

  if (!session) return { allowed: true };

  // Reset if last upload was more than an hour ago
  if (now - session.lastUpload > hour) {
    return { allowed: true };
  }

  if (session.uploadCount >= 3) {
    const retryAfter = Math.ceil((session.lastUpload + hour - now) / 1000);
    return { allowed: false, retryAfter };
  }

  return { allowed: true };
}

function incrementRateLimit() {
  const session = getDemoSession() || { uploadCount: 0, lastUpload: 0 };
  session.uploadCount += 1;
  session.lastUpload = Date.now();
  saveDemoSession(session);
}

async function requestUploadTarget(file: File): Promise<{ uploadUrl: string; storageKey: string; headers: Record<string, string> } | null> {
  try {
    const response = await fetch('/api/v1/documents/upload-target', {
      method: 'POST',
      credentials: 'include',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ filename: file.name, sizeBytes: file.size, contentType: file.type || null }),
    });
    if (!response.ok) return null;
    const payload = await response.json();
    return payload.data ?? null;
  } catch {
    return null;
  }
}

function putToStorage(
  url: string,
  headers: Record<string, string>,
  file: File,
  onProgress: (percent: number) => void,
): Promise<{ ok: boolean; message?: string }> {
  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', url);
    for (const [name, value] of Object.entries(headers)) {
      try {
        xhr.setRequestHeader(name, value);
      } catch {
        // Some providers refuse headers their signed token did not include
      }
    }

    xhr.upload.onprogress = (event) => {
      if (!event.lengthComputable) return;
      onProgress(Math.min(96, Math.round((event.loaded / event.total) * 96)));
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve({ ok: true });
      else resolve({ ok: false, message: 'The file could not be uploaded. Try that file again.' });
    };
    xhr.onerror = () => resolve({ ok: false, message: 'Connection dropped. Try that file again.' });

    xhr.send(file);
  });
}

async function createDocument(storageKey: string, filename: string): Promise<{ documentId: string; extractionRunId: string } | null> {
  try {
    const response = await fetch('/api/v1/documents', {
      method: 'POST',
      credentials: 'include',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ storageKey, filename, demo: true }),
    });
    if (!response.ok) return null;
    const payload = await response.json();
    return payload.data ?? null;
  } catch {
    return null;
  }
}

async function waitForExtraction(documentId: string, onProgress: (percent: number) => void): Promise<{ extractionRunId: string; pageCount: number } | null> {
  const maxAttempts = 60; // 60 seconds max
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    onProgress(Math.min(99, Math.round((attempt / maxAttempts) * 99)));

    try {
      const response = await fetch(`/api/v1/documents/${documentId}`, {
        credentials: 'include',
      });
      if (!response.ok) continue;
      const payload = await response.json();
      const doc = payload.data;
      if (doc?.status === 'completed' || doc?.status === 'needs_review') {
        const run = doc.extractionRuns?.[0];
        if (run) return { extractionRunId: run.id, pageCount: doc.pageCount ?? 0 };
      }
      if (doc?.status === 'failed') return null;
    } catch {
      // continue polling
    }
  }
  return null;
}

export default function DemoPage() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const objectUrls = useRef<string[]>([]);
  const [dragging, setDragging] = useState(false);
  const [upload, setUpload] = useState<UploadState | null>(null);
  const [busy, setBusy] = useState(false);
  const [rateLimited, setRateLimited] = useState<{ retryAfter: number } | null>(null);
  const [showUpgrade, setShowUpgrade] = useState(false);

  // Check rate limit on mount
  useEffect(() => {
    const limit = checkRateLimit();
    if (!limit.allowed && limit.retryAfter) {
      setRateLimited({ retryAfter: limit.retryAfter });
      const interval = setInterval(() => {
        const l = checkRateLimit();
        if (l.allowed) {
          setRateLimited(null);
          clearInterval(interval);
        } else if (l.retryAfter) {
          setRateLimited({ retryAfter: l.retryAfter });
        }
      }, 1000);
      return () => clearInterval(interval);
    }
  }, []);

  // Cleanup object URLs
  useEffect(
    () => () => {
      for (const url of objectUrls.current) URL.revokeObjectURL(url);
      objectUrls.current = [];
    },
    [],
  );

  const dismiss = () => {
    if (upload?.previewUrl) URL.revokeObjectURL(upload.previewUrl);
    setUpload(null);
    setRateLimited(null);
  };

  const handleUpgradeClick = () => {
    setShowUpgrade(true);
  };

  const handleFileSelect = async (files: FileList | null) => {
    if (!files || files.length === 0 || busy) return;

    const limit = checkRateLimit();
    if (!limit.allowed) {
      if (limit.retryAfter) setRateLimited({ retryAfter: limit.retryAfter });
      return;
    }

    const file = files[0];
    const limitBytes = MAX_SIZE_MB * 1024 * 1024;
    const tooLarge = file.size > limitBytes;

    let previewUrl: string | null = null;
    if (PREVIEWABLE.test(file.type) && !tooLarge) {
      previewUrl = URL.createObjectURL(file);
      objectUrls.current.push(previewUrl);
    }

    const initialState: UploadState = {
      id: `${Date.now()}-${file.name}`,
      name: file.name,
      size: file.size,
      type: file.type,
      previewUrl,
      status: tooLarge ? 'error' : 'idle',
      progress: tooLarge ? 100 : 0,
      message: tooLarge ? `Larger than the ${MAX_SIZE_MB} MB limit` : undefined,
    };

    setUpload(initialState);
    if (tooLarge) return;

    setBusy(true);
    incrementRateLimit();

    try {
      // Optimize image
      const prepared = await optimizeImage(file, { maxDimension: 2200, quality: 0.82 });
      if (prepared.changed) {
        setUpload((u) =>
          u
            ? {
                ...u,
                size: prepared.optimizedBytes,
                optimizedFrom: prepared.originalBytes,
                type: 'image/webp',
              }
            : u,
        );
      }

      // Upload to storage
      setUpload((u) => (u ? { ...u, status: 'uploading', progress: 0 } : u));
      const target = await requestUploadTarget(prepared.file);
      if (!target?.uploadUrl || !target.storageKey) throw new Error('Upload target unavailable');

      const sent = await putToStorage(target.uploadUrl, target.headers ?? {}, prepared.file, (percent) =>
        setUpload((u) => (u ? { ...u, progress: percent } : u)),
      );
      if (!sent.ok) throw new Error(sent.message);

      // Create document
      setUpload((u) => (u ? { ...u, status: 'processing', progress: 0 } : u));
      const doc = await createDocument(target.storageKey, file.name);
      if (!doc) throw new Error('Document creation failed');

      // Wait for extraction
      const result = await waitForExtraction(doc.documentId, (percent) =>
        setUpload((u) => (u ? { ...u, progress: percent } : u)),
      );
      if (!result) throw new Error('Extraction failed or timed out');

      setUpload({
        ...initialState,
        status: 'done',
        progress: 100,
        documentId: doc.documentId,
        extractionRunId: result.extractionRunId,
        message: `Extracted ${result.pageCount} page${result.pageCount !== 1 ? 's' : ''} · View results`,
      });
    } catch (error) {
      setUpload((u) =>
        u
          ? {
              ...u,
              status: 'error',
              progress: 100,
              message: error instanceof Error ? error.message : 'Something went wrong',
            }
          : u,
      );
    } finally {
      setBusy(false);
    }
  };

  const onDrop = (event: React.DragEvent) => {
    event.preventDefault();
    setDragging(false);
    if (busy) return;
    handleFileSelect(event.dataTransfer.files);
  };

  const formatRetry = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return m > 0 ? `${m}m ${s}s` : `${s}s`;
  };

  const canUpload = !rateLimited && !busy && (!upload || upload.status === 'error' || upload.status === 'done');

  return (
    <main className={styles.page}>
      <div className="container">
        <header className={styles.header}>
          <h1 className={styles.title}>Try ParsePilot</h1>
          <p className={styles.subtitle}>
            Upload one document (up to {MAX_PAGES} pages, {MAX_SIZE_MB} MB) and see the extraction results.
            No account required — runs in your browser session.
          </p>
          <p className={styles.limit}>
            Limited to 3 uploads per hour per browser session.
          </p>
        </header>

        {rateLimited && (
          <div className={styles.rateLimit} role="alert">
            <AlertCircle size={20} aria-hidden="true" />
            <span>Rate limited — try again in {formatRetry(rateLimited.retryAfter)}</span>
          </div>
        )}

        <div
          className={`${styles.zone} ${dragging ? styles.dropping : ''} ${busy ? styles.busyZone : ''} ${!canUpload ? styles.disabled : ''}`}
          onDragEnter={(event) => {
            event.preventDefault();
            if (busy || rateLimited) return;
            setDragging(true);
          }}
          onDragOver={(event) => {
            event.preventDefault();
            if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
          }}
          onDragLeave={(event) => {
            event.preventDefault();
            setDragging(false);
          }}
          onDrop={onDrop}
        >
          <span className={styles.glyph} aria-hidden="true">
            <ImageIcon size={24} />
          </span>
          <div className={styles.copy}>
            <p className={styles.dropTitle}>{dragging ? 'Drop to upload' : 'Drop a document here'}</p>
            <p className={styles.dropHint}>
              PDF, PNG, JPEG, TIFF or WebP · up to {MAX_SIZE_MB} MB · {MAX_PAGES} pages max
            </p>
          </div>
          <button
            type="button"
            className={styles.choose}
            onClick={() => inputRef.current?.click()}
            disabled={busy || !!rateLimited || !canUpload}
          >
            {busy ? 'Processing…' : 'Browse'}
          </button>
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPT}
            className={styles.input}
            onChange={(event) => handleFileSelect(event.target.files)}
            disabled={busy || !!rateLimited || !canUpload}
          />
        </div>

        {upload && (
          <div className={styles.result} aria-live="polite">
            <div
              className={`${styles.card} ${upload.status === 'error' ? styles.cardError : ''} ${
                upload.status === 'done' ? styles.cardDone : ''
              }`}
            >
              <a
                className={styles.thumb}
                href={upload.previewUrl ?? undefined}
                target="_blank"
                rel="noreferrer"
                tabIndex={upload.previewUrl ? 0 : -1}
                aria-label={upload.previewUrl ? `Open preview of ${upload.name}` : undefined}
              >
                {upload.previewUrl ? (
                  <img src={upload.previewUrl} alt="" className={styles.thumbImage} />
                ) : (
                  <span className={styles.thumbFallback} aria-hidden="true">
                    <FileText size={24} />
                  </span>
                )}
              </a>

              <div className={styles.cardBody}>
                <p className={styles.cardName} title={upload.name}>
                  {upload.name}
                </p>
                <p className={styles.cardMeta}>
                  <span>{formatBytes(upload.size)}</span>
                  {upload.optimizedFrom ? (
                    <span className={styles.savings} title={`Was ${formatBytes(upload.optimizedFrom)}`}>
                      −{savedPercent(upload.optimizedFrom, upload.size)}%
                    </span>
                  ) : null}
                  <span
                    className={`${styles.state} ${upload.status === 'done' ? styles.stateDone : ''} ${
                      upload.status === 'error' ? styles.stateError : ''
                    } ${upload.status === 'uploading' || upload.status === 'processing' ? styles.stateBusy : ''}`}
                  >
                    {upload.status === 'uploading'
                      ? `${upload.progress}%`
                      : upload.status === 'processing'
                        ? `${upload.progress}%`
                        : upload.status === 'done'
                          ? 'Ready'
                          : 'Error'}
                  </span>
                </p>
                <div className={styles.track} aria-hidden="true">
                  <span
                    className={`${styles.fill} ${upload.status === 'error' ? styles.fillError : ''}`}
                    style={{ width: `${upload.progress}%` }}
                  />
                </div>
                {upload.message && upload.status === 'error' ? <p className={styles.error}>{upload.message}</p> : null}
                {upload.status === 'done' && upload.documentId && (
                  <div className={styles.actions}>
                    <a
                      href={`/dashboard/documents/${upload.documentId}`}
                      className={styles.viewBtn}
                      onClick={() => {
                        // Navigate to dashboard (requires auth)
                        // For demo, we'll show a message
                      }}
                    >
                      View extraction
                    </a>
                    <ButtonLink
                      href="/signup"
                      variant="primary"
                      size="sm"
                      iconAfter={<span aria-hidden="true">↗</span>}
                    >
                      Create account to save
                    </ButtonLink>
                  </div>
                )}
              </div>

              <button
                type="button"
                className={styles.dismiss}
                onClick={dismiss}
                aria-label={`Dismiss ${upload.name}`}
              >
                <X size={16} />
              </button>
            </div>
          </div>
        )}

        <section className={styles.cta}>
          <p className={styles.ctaText}>
            Want to process more documents, larger files, and keep your extraction history?
          </p>
          <ButtonLink href="/signup" size="lg" iconAfter={<span aria-hidden="true">↗</span>} className="pressable">
            Create free account — 100 pages/month
          </ButtonLink>
          <p className={styles.ctaFine}>
            Your demo uploads are not saved. Sign up to keep them.
          </p>
        </section>
      </div>

      {showUpgrade && (
        <div className={styles.modalOverlay} onClick={() => setShowUpgrade(false)} role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <header className={styles.modalHeader}>
              <h2 id="modal-title" className={styles.modalTitle}>
                Create an account to save this extraction
              </h2>
              <button
                type="button"
                className={styles.modalClose}
                onClick={() => setShowUpgrade(false)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </header>
            <div className={styles.modalBody}>
              <p>Your demo session is temporary. Create a free account to:</p>
              <ul>
                <li>Keep this extraction and its review history</li>
                <li>Process up to 100 pages per month</li>
                <li>Upload files up to 10 MB</li>
                <li>Export to CSV</li>
              </ul>
              <ButtonLink href="/signup" variant="primary" size="lg" className={styles.modalCta}>
                Sign up free
              </ButtonLink>
              <ButtonLink href="/pricing" variant="secondary" size="lg" className={styles.modalCta}>
                See all plans
              </ButtonLink>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

import { useRef } from 'react';