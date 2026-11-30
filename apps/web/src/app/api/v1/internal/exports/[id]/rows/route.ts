import { withInternalService } from '@/lib/http/handler';
import { ok } from '@/lib/http/respond';
import { ApiError } from '@/lib/http/errors';
import { prisma } from '@/lib/prisma';
import { buildExportDatasetPage } from '@/lib/exports/service';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export const GET = withInternalService(async (request, context) => {
  const exportRecord = await prisma.export.findUnique({
    where: { id: context.params.id },
    select: { workspaceId: true, status: true },
  });
  if (!exportRecord) throw ApiError.notFound('Export not found');
  if (exportRecord.status === 'expired') throw ApiError.conflict('Export has expired');

  // Worker requests streamed export in pages to bound memory.
  // Default page size 2000; max 5000 per request.
  const url = new URL(request.url);
  const pageSize = Math.min(parseInt(url.searchParams.get('pageSize') ?? '2000', 10), 5000);
  const cursor = url.searchParams.get('cursor') ?? undefined;

  const dataset = await buildExportDatasetPage(exportRecord.workspaceId, context.params.id, { pageSize, cursor });
  return ok(dataset, { requestId: context.requestId });
});
