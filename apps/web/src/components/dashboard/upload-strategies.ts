/** Upload strategy interface for unified presigned PUT + multipart handling. */
import type { UploadResponse } from './UploadPanel.types';

export type { UploadResponse };

export interface UploadStrategy {
  /** Upload a file directly, reporting progress. */
  upload(
    file: File,
    onProgress: (percent: number) => void,
  ): Promise<{ ok: boolean; payload?: UploadResponse; message?: string }>;
}

export type UploadTarget = {
  direct?: boolean;
  uploadUrl?: string;
  headers?: Record<string, string>;
  storageKey?: string;
};