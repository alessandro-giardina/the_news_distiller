import { renderToStream } from "@react-pdf/renderer";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DistillPDFDocument } from "@/components/pdf/DistillPDFDocument";
import type { DistillResult } from "@/lib/claude";
import { createElement } from "react";

function italianDate(date: Date): string {
  const days = ["Domenica", "Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato"];
  const months = [
    "Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno",
    "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre",
  ];
  return `${days[date.getDay()]}, ${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return new Response("Non autenticato.", { status: 401 });
  }

  const { id } = await params;

  const job = await prisma.distillJob.findUnique({
    where: { id },
  });

  if (!job || job.userId !== user.id || job.status !== "DONE") {
    return new Response("Non trovato.", { status: 404 });
  }

  const result = job.result as unknown as DistillResult;
  const generatedAt = italianDate(job.updatedAt);
  const filename = `distillato-${slugify(job.topic)}.pdf`;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const stream = await renderToStream(createElement(DistillPDFDocument, { result, topic: job.topic, tone: job.tone, generatedAt }) as any);

  // ReadableStream.from is available in Node 18+ — cast for TypeScript compatibility
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const webStream = (ReadableStream as any).from(stream as AsyncIterable<Uint8Array>);

  return new Response(webStream, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
