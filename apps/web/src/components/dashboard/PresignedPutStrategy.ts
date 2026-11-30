/** Presigned PUT strategy - uploads directly to object storage. */
import { type UploadStrategy, type UploadTarget, type UploadResponse } from './upload-strategies';
import { ensureCsrfToken } from '@/lib/client/csrf';

async function requestUploadTarget(
  headers: Record<string, string>,
  file: File,
): Promise<UploadTarget | null> {
  try {
    const response = await fetch('/api/v1/documents/upload-target', {
      method: 'POST',
      credentials: 'include',
      headers: { ...headers, 'content-type': 'application/json' },
      body: JSON.stringify({ filename: file.name, sizeBytes: file.size, contentType: file.type || null }),
    });
    if (!response.ok) return null;
    const payload = (await response.json()) as { data?: UploadTarget };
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
        // Some providers refuse headers their signed token did not include.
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

function parsePayload(text: string): UploadResponse | null {
  try {
    return JSON.parse(text) as UploadResponse;
  } catch {
    return null;
  }
}

export class PresignedPutStrategy implements UploadStrategy {
  constructor(
    private workspaceId: string,
    private requestHeaders: Record<string, string>,
  ) {}

  async upload(
    file: File,
    onProgress: (percent: number) => void,
  ): Promise<{ ok: boolean; payload?: UploadResponse; message?: string }> {
    const target = await requestUploadTarget(this.requestHeaders, file);
    if (!target?.direct || !target.uploadUrl || !target.storageKey) {
      return { ok: false, message: 'Presigned URL not available' };
    }

    const sent = await putToStorage(target.uploadUrl, target.headers ?? {}, file, onProgress);
    if (!sent.ok) {
      return { ok: false, message: sent.message };
    }

    const response = await fetch('/api/v1/documents', {
      method: 'POST',
      credentials: 'include',
      headers: { ...this.requestHeaders, 'content-type': 'application/json' },
      body: JSON.stringify({ storageKey: target.storageKey, filename: file.name }),
    }).catch(() => null);

    const payload = response ? parsePayload(await response.text().catch(() => '')) : null;
    return {
      ok: Boolean(response?.ok),
      payload: payload ?? undefined,
      message: payload?.data?.document ? 'Queued' : 'Uploaded',
    };
  }
}