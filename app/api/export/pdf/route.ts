import { NextRequest } from "next/server";
import { buildSnapshotPdf } from "@/lib/export/pdf";
import type { SnapshotExportPayload } from "@/lib/export/types";

export async function POST(request: NextRequest) {
  const payload = await request.json() as SnapshotExportPayload;
  const pdf = buildSnapshotPdf(payload);
  const filename = `${payload.project.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "proposal"}.pdf`;

  return new Response(pdf, {
    status: 200,
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `attachment; filename="${filename}"`,
      "cache-control": "no-store",
    },
  });
}
