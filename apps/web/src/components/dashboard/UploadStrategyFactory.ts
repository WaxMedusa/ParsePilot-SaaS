/** Factory for choosing the right upload strategy based on the target. */
import { type UploadStrategy, type UploadTarget } from './upload-strategies';
import { PresignedPutStrategy } from './PresignedPutStrategy';
import { MultipartStrategy } from './MultipartStrategy';

export async function createUploadStrategy(
  workspaceId: string,
  requestHeaders: Record<string, string>,
  file: File,
): Promise<UploadStrategy> {
  // Ask the API for the best upload target for this file
  const target = await (async (): Promise<UploadTarget | null> => {
    try {
      const response = await fetch('/api/v1/documents/upload-target', {
        method: 'POST',
        credentials: 'include',
        headers: { ...requestHeaders, 'content-type': 'application/json' },
        body: JSON.stringify({ filename: file.name, sizeBytes: file.size, contentType: file.type || null }),
      });
      if (!response.ok) return null;
      const payload = (await response.json()) as { data?: UploadTarget };
      return payload.data ?? null;
    } catch {
      return null;
    }
  })();

  if (target?.direct && target.uploadUrl && target.storageKey) {
    return new PresignedPutStrategy(workspaceId, requestHeaders);
  }

  return new MultipartStrategy(workspaceId, requestHeaders);
}