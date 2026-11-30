import styles from './PipelineStep.module.css';

export const PIPELINE_STEPS = [
  {
    code: 'uploaded',
    title: 'Validate and store',
    body: 'Content-type detection, size limits, quarantine checks, then private storage under a random key.',
    log: 'POST /api/v1/documents · 201 · content-type verified',
  },
  {
    code: 'queued',
    title: 'Queue a job',
    body: 'A durable job row is committed and announced to the worker. Duplicate announces are detected by an active key.',
    log: 'job queued · attempt 1/5 · durable row committed',
  },
  {
    code: 'extracting_text',
    title: 'Extract native text',
    body: 'PyMuPDF reads the text layer page by page. Encrypted or malformed files fail with a categorised error.',
    log: 'pymupdf · page 1/2 · 41ms · 1,204 characters',
  },
  {
    code: 'running_ocr',
    title: 'OCR fallback',
    body: 'Pages without a usable text layer are rasterised and passed to the OCR engine, within a page budget.',
    log: 'ocr skipped · native text layer usable',
  },
  {
    code: 'extracting_fields',
    title: 'Structure the fields',
    body: 'A strict schema is extracted from the text as data. Instructions inside the document are never followed.',
    log: 'schema v7 · 6 fields claimed · 2 uncertain',
  },
  {
    code: 'validating',
    title: 'Validate and deduplicate',
    body: 'Dates, currencies and totals are normalised, arithmetic checked, and the document compared with earlier uploads.',
    log: 'arithmetic balanced · no duplicate found',
  },
] as const;

export type PipelineStep = (typeof PIPELINE_STEPS)[number];