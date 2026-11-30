import type { Prisma } from '@prisma/client';
import { prisma } from '../prisma';
import { ApiError } from '../http/errors';
import { recordAudit } from '../audit';
import { createJob } from '../jobs/service';
import { listWorkspaceExtractionRows } from '../documents/repository';
import { FIELD_DEFINITIONS, resolveFieldValue } from '../documents/fields';
import { planSupportsFormat } from '../billing/plans';
import { getStorage } from '../storage';
import { retentionConfig } from '../../config/retention';
import { logger } from '../logger';
import { recordExportRows } from '../billing/usage';

/** Filter shape used for exports — matches document list filters. */
export interface ExportFilters {
  status?: string;
  kind?: string;
  dateFrom?: string; // ISO date string
  dateTo?: string; // ISO date string
}

/**
 * Exports are generated asynchronously by the processing worker and stored in
 * private object storage. The API never builds files inside the request cycle.
 */

export const EXPORT_BASE_COLUMNS = [
  'document_id',
  'file_name',
  'status',
  'kind',
  'page_count',
  'duplicate_of',
  'uploaded_at',
  'extraction_version',
] as const;

export type ExportRow = Record<string, string | number | null>;

/** Shared format gate for snapshot and live exports. */
export async function assertFormatAllowed(workspaceId: string, format: 'csv' | 'xlsx'): Promise<void> {
  const workspace = await prisma.workspace.findUnique({ where: { id: workspaceId }, select: { planCode: true } });
  if (!workspace) throw ApiError.notFound('Workspace not found');
  const plan = await prisma.plan.findUnique({ where: { code: workspace.planCode } });
  if (!plan) throw ApiError.internal('Plan configuration missing');
  if (!planSupportsFormat(plan, format)) {
    throw ApiError.forbidden(`${format.toUpperCase()} exports are not included in your plan`);
  }
}

function validateExportFilters(filters: Record<string, unknown>): ExportFilters {
  const validated: ExportFilters = {};
  if (filters.status !== undefined) {
    if (typeof filters.status !== 'string') throw new Error('filters.status must be a string');
    validated.status = filters.status;
  }
  if (filters.kind !== undefined) {
    if (typeof filters.kind !== 'string') throw new Error('filters.kind must be a string');
    validated.kind = filters.kind;
  }
  if (filters.dateFrom !== undefined) {
    if (typeof filters.dateFrom !== 'string' || isNaN(Date.parse(filters.dateFrom))) {
      throw new Error('filters.dateFrom must be a valid ISO date string');
    }
    validated.dateFrom = filters.dateFrom;
  }
  if (filters.dateTo !== undefined) {
    if (typeof filters.dateTo !== 'string' || isNaN(Date.parse(filters.dateTo))) {
      throw new Error('filters.dateTo must be a valid ISO date string');
    }
    validated.dateTo = filters.dateTo;
  }
  return validated;
}

export async function createExport(input: {
  workspaceId: string;
  userId: string;
  format: 'csv' | 'xlsx';
  filters?: Record<string, unknown>;
  correlationId: string;
}) {
  await assertFormatAllowed(input.workspaceId, input.format);

  const validatedFilters = input.filters ? validateExportFilters(input.filters) : {};

  const exportRecord = await prisma.export.create({
    data: {
      workspaceId: input.workspaceId,
      requestedById: input.userId,
      format: input.format,
      filters: validatedFilters as Prisma.InputJsonValue,
    },
  });

  const job = await createJob({
    workspaceId: input.workspaceId,
    type: 'export_generate',
    exportId: exportRecord.id,
    idempotencyKey: `export:${exportRecord.id}`,
    correlationId: input.correlationId,
  });

  await recordAudit({
    action: 'export.created',
    workspaceId: input.workspaceId,
    actorId: input.userId,
    targetType: 'export',
    targetId: exportRecord.id,
    metadata: { format: input.format, jobId: job.id },
  });
  return { export: exportRecord, job };
}

export async function listExports(workspaceId: string, take = 50) {
  return prisma.export.findMany({
    where: { workspaceId },
    orderBy: { createdAt: 'desc' },
    take,
    select: {
      id: true,
      format: true,
      status: true,
      rowCount: true,
      sizeBytes: true,
      expiresAt: true,
      createdAt: true,
      completedAt: true,
      errorMessage: true,
      requestedBy: { select: { email: true } },
    },
  });
}

export async function getExport(workspaceId: string, exportId: string) {
  const record = await prisma.export.findFirst({ where: { id: exportId, workspaceId } });
  if (!record) throw ApiError.notFound('Export not found');
  return record;
}

/** Builds a single page of export dataset rows for the worker. */
export async function buildExportDatasetPage(
  workspaceId: string,
  exportId: string,
  options: { pageSize?: number; cursor?: string | null } = {}
) {
  const record = await getExport(workspaceId, exportId);
  if (record.status === 'expired') throw ApiError.conflict('This export has expired');

  const filters = (record.filters as ExportFilters) ?? {};
  const pageSize = Math.min(options.pageSize ?? 2000, 5000);
  const cursor = options.cursor ?? undefined;

  const result = await listWorkspaceExtractionRows(workspaceId, { limit: pageSize, cursor });
  const fieldKeys = new Set<string>(FIELD_DEFINITIONS.map((definition) => definition.key));

  const rows: ExportRow[] = [];
  for (const document of result.documents) {
    // Apply stored filters
    if (filters.status && document.status !== filters.status) continue;
    if (filters.kind && document.kind !== filters.kind) continue;
    if (filters.dateFrom && document.createdAt < new Date(filters.dateFrom)) continue;
    if (filters.dateTo && document.createdAt > new Date(filters.dateTo)) continue;

    const fields = document.extractionRuns[0]?.fields ?? [];
    for (const field of fields) fieldKeys.add(field.fieldKey);

    const row: ExportRow = {
      document_id: document.id,
      file_name: document.originalName,
      status: document.status,
      kind: document.kind,
      page_count: document.pageCount ?? null,
      duplicate_of: document.duplicateOfId ?? null,
      uploaded_at: document.createdAt.toISOString(),
      extraction_version: document.extractionRuns[0]?.version ?? null,
    };
    for (const key of fieldKeys) {
      const field = fields.find((entry: { fieldKey: string }) => entry.fieldKey === key);
      if (!field) {
        row[key] = null;
        continue;
      }
      const resolved = resolveFieldValue(field);
      row[key] = key === 'line_items' && resolved ? resolved.slice(0, 8_000) : resolved;
    }
    rows.push(row);
  }

  const columns = [...EXPORT_BASE_COLUMNS, ...Array.from(fieldKeys)];
  return {
    exportId: record.id,
    workspaceId,
    format: record.format,
    columns,
    rows,
    nextCursor: result.nextCursor,
    hasMore: result.hasMore,
    generatedFor: record.requestedById,
  };
}

export async function completeExport(
  exportId: string,
  data: { storageKey: string; sizeBytes: number; rowCount: number },
) {
  const record = await prisma.export.findUnique({ where: { id: exportId } });
  if (!record) throw ApiError.notFound('Export not found');
  if (record.status === 'completed') return record;

  const expiresAt = new Date(Date.now() + retentionConfig.exportDays * 24 * 60 * 60 * 1000);
  const updated = await prisma.export.update({
    where: { id: exportId },
    data: {
      status: 'completed',
      storageKey: data.storageKey,
      sizeBytes: data.sizeBytes,
      rowCount: data.rowCount,
      expiresAt,
      completedAt: new Date(),
      errorCode: null,
      errorMessage: null,
    },
  });
  await recordExportRows(record.workspaceId, data.rowCount);
  await recordAudit({
    action: 'export.created',
    workspaceId: record.workspaceId,
    targetType: 'export',
    targetId: record.id,
    metadata: { completed: true, rowCount: data.rowCount, format: record.format },
  });
  logger.info('export_completed', { exportId, rowCount: data.rowCount, format: record.format });
  return updated;
}

export async function buildDownloadUrl(workspaceId: string, exportId: string, actorId: string) {
  const record = await getExport(workspaceId, exportId);
  if (record.status !== 'completed' || !record.storageKey) {
    throw ApiError.conflict('This export is not ready for download');
  }
  if (record.expiresAt && record.expiresAt.getTime() <= Date.now()) {
    throw ApiError.conflict('This export has expired');
  }
  const storage = getStorage();
  const contentType = record.format === 'csv' ? 'text/csv' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  const url = await storage.createDownloadUrl(
    record.storageKey,
    retentionConfig.signedUrlSeconds,
    `parsepilot-export-${record.createdAt.toISOString().slice(0, 10)}.${record.format}`,
    contentType,
  );
  await recordAudit({
    action: 'export.downloaded',
    workspaceId,
    actorId,
    targetType: 'export',
    targetId: record.id,
  });
  return { url, expiresInSeconds: retentionConfig.signedUrlSeconds, format: record.format };
}

/** Marks stale exports expired; object removal happens in the retention sweep. */
export async function expireStaleExports(): Promise<number> {
  const stale = await prisma.export.findMany({
    where: { status: 'completed', expiresAt: { lt: new Date() } },
    select: { id: true, workspaceId: true },
    take: 200,
  });
  if (stale.length === 0) return 0;
  await prisma.export.updateMany({
    where: { id: { in: stale.map((entry) => entry.id) } },
    data: { status: 'expired' },
  });
  for (const entry of stale) {
    await recordAudit({
      action: 'export.expired',
      workspaceId: entry.workspaceId,
      targetType: 'export',
      targetId: entry.id,
    });
  }
  return stale.length;
}
