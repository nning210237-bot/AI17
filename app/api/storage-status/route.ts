import { NextResponse } from "next/server";
import { kvStatus } from "@/lib/persistent-store";
import { store } from "@/lib/store";

export async function GET() {
  return NextResponse.json({
    ok: true,
    storage: kvStatus(),
    memory: {
      courses: store.courses.length,
      cases: store.cases.length,
      records: store.records.length,
    },
  });
}
