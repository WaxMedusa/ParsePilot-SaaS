export type UploadState = {
  id: string;
  name: string;
  size: number;
  type: string;
  previewUrl: string | null;
  status: 'uploading' | 'done' | 'error';
  progress: number;
  /** Size before the browser re-encoded the image to WebP. */
  optimizedFrom?: number | null;
  message?: string;
  documentId?: string;
  duplicateOf?: string | null;
};

export type UploadResponse = {
  data?: {
    document?: { id: string; originalName: string };
    duplicateOf?: { id: string; name: string } | null;
  };
  error?: { message?: string };
};