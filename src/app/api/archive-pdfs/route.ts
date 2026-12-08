import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import { requireAdminRequest } from "@/lib/server-auth";

export async function GET(request: NextRequest) {
  const guard = await requireAdminRequest(request);
  if (!guard.ok) return guard.response;

  try {
    const soalDir = path.join(process.cwd(), "soal");
    if (!fs.existsSync(soalDir)) {
      return NextResponse.json({ files: [] });
    }
    const entries = fs
      .readdirSync(soalDir)
      .filter((name) => name.toLowerCase().endsWith(".pdf"))
      .sort((a, b) => a.localeCompare(b));
    return NextResponse.json({ files: entries });
  } catch {
    return NextResponse.json({ files: [] }, { status: 500 });
  }
}
