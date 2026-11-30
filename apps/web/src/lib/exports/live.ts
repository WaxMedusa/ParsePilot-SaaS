import { listWorkspaceExtractionRows } from '../documents/repository';
import { FIELD_DEFINITIONS, resolveFieldValue } from '../documents/fields';
import { EXPORT_BASE_COLUMNS, type ExportRow } from './service';
import { buildXlsx } from './xlsx';

const NUMERIC_BASE_COLUMNS = new Set(['page_count', 'extraction_version']);
const NUMERIC_FIELD_TYPES = new Set(['decimal', 'integer']);

interface LiveExportPageResult {
  columns: string[];
  rows: ExportRow[];
  numericColumns: Set<string>;
  nextCursor: string | null;
  hasMore: boolean;
  generatedAt: Date;
}

/**
 * Builds the current tabular view of a workspace: every completed and
 * needs-review document with its latest extraction and any manual edits.
 * Nothing here is stored, so the browser view and the workbook always match
 * the database at the moment they are requested.
 * Uses cursor-based pagination (max 2000 per page) to bound memory.
 */
export async function buildLiveExportData(
  workspaceId: string,
  options: { pageSize?: number; cursor?: string | null } = {}
): Promise<LiveExportPageResult> {
  const pageSize = Math.min(options.pageSize ?? 2000, 5000);
  const cursor = options.cursor ?? undefined;

  const result = await listWorkspaceExtractionRows(workspaceId, { limit: pageSize, cursor });
  const fieldKeys = new Set<string>(FIELD_DEFINITIONS.map((definition) => definition.key));
  for (const document of result.documents) {
    for (const field of document.extractionRuns[0]?.fields ?? []) fieldKeys.add(field.fieldKey);
  }
  for (const baseColumn of EXPORT_BASE_COLUMNS) fieldKeys.delete(baseColumn);

  const rows: ExportRow[] = result.documents.map((document) => {
    const fields = document.extractionRuns[0]?.fields ?? [];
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
    return row;
  });

  const columns = [...EXPORT_BASE_COLUMNS, ...Array.from(fieldKeys)];
  const numericColumns = new Set<string>(NUMERIC_BASE_COLUMNS);
  for (const definition of FIELD_DEFINITIONS) {
    if (NUMERIC_FIELD_TYPES.has(definition.type)) numericColumns.add(definition.key);
  }

  return {
    columns,
    rows,
    numericColumns,
    nextCursor: result.nextCursor,
    hasMore: result.hasMore,
    generatedAt: new Date(),
  };
}

/** Builds the .xlsx workbook from the current data (paginated). */
export async function buildLiveExport(
  workspaceId: string,
  options: { pageSize?: number; cursor?: string | null } = {}
) {
  const data = await buildLiveExportData(workspaceId, options);
  const buffer = buildXlsx({
    columns: data.columns,
    rows: data.rows,
    numericColumns: data.numericColumns,
    sheetName: 'Documents',
    title: 'ParsePilot live export',
    generatedAt: data.generatedAt,
  });

  return {
    buffer,
    rowCount: data.rows.length,
    columnCount: data.columns.length,
    nextCursor: data.nextCursor,
    hasMore: data.hasMore,
    generatedAt: data.generatedAt,
  };
}
