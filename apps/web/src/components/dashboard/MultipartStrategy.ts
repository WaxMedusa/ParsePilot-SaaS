/** Multipart strategy - uploads via multipart/form-data to the API. */
import { type UploadStrategy, type UploadResponse } from './upload-strategies';
import { ensureCsrfToken } from '@/lib/client/csrf';

function parsePayload(text: string): UploadResponse | null {
  try {
    return JSON.parse(text) as UploadResponse;
  } catch {
    return null;
  }
}

export class MultipartStrategy implements UploadStrategy {
  constructor(
    private workspaceId: string,
    private requestHeaders: Record<string, string>,
  ) {}

  async upload(
    file: File,
    onProgress: (percent: number) => void,
  ): Promise<{ ok: boolean; payload?: UploadResponse; message?: string }> {
    const formData = new FormData();
    formData.append('file', file);

    return new Promise((resolve) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', '/api/v1/documents');
      xhr.withCredentials = true;
      xhr.setRequestHeader('accept', 'application/json');
      xhr.setRequestHeader('x-workspace-id', this.workspaceId);
      const csrf = this.requestHeaders['x-csrf-token'];
      if (csrf) xhr.setRequestHeader('x-csrf-token', csrf);

      xhr.upload.onprogress = (event) => {
        if (!event.lengthComputable) return;
        const percent = Math.min(96, Math.round((event.loaded / event.total) * 96));
        onProgress(percent);
      };

      xhr.onload = () => {
        const payload = parsePayload(xhr.responseText);
        resolve({
          ok: xhr.status >= 200 && xhr.status < 300,
          payload: payload ?? undefined,
          message: payload?.data?.document ? 'Queued' : 'Uploaded',
        });
      };

      xhr.onerror = () => {
        resolve({ ok: false, message: 'Connection dropped. Try that file again.' });
      };

      xhr.send(formData);
    });
  }
}