import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get("content-type") ?? "";
    let bytes: Uint8Array | null = null;
    let sourceName = "dokumen.pdf";

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file");
      if (!(file instanceof File)) {
        return NextResponse.json(
          { error: "File PDF tidak ditemukan pada permintaan." },
          { status: 400 }
        );
      }
      sourceName = file.name;
      bytes = new Uint8Array(await file.arrayBuffer());
    } else {
      const body = (await request.json()) as { archiveFilename?: string };
      const rawName = body.archiveFilename ?? "";
      const safeName = path.basename(rawName);
      if (!safeName || !safeName.toLowerCase().endsWith(".pdf")) {
        return NextResponse.json(
          { error: "Nama file arsip PDF tidak valid." },
          { status: 400 }
        );
      }
      const soalDir = path.join(process.cwd(), "soal");
      const fullPath = path.join(soalDir, safeName);
      if (!fullPath.startsWith(soalDir) || !fs.existsSync(fullPath)) {
        return NextResponse.json(
          { error: "File arsip PDF tidak ditemukan." },
          { status: 404 }
        );
      }
      sourceName = safeName;
      bytes = new Uint8Array(fs.readFileSync(fullPath));
    }

    const { extractText, getDocumentProxy } = await import("unpdf");
    const pdf = await getDocumentProxy(bytes);
    const { totalPages, text } = await extractText(pdf, { mergePages: true });

    return NextResponse.json({
      sourceName,
      totalPages,
      text,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal mengekstrak teks dari PDF.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
