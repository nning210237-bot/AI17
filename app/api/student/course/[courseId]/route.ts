import { NextResponse } from "next/server";
import { getPublishedCourse, kvStatus } from "@/lib/persistent-store";

export async function GET(request: Request, context: any) {
  const rawParams = context?.params;
  const params = typeof rawParams?.then === "function" ? await rawParams : rawParams;
  const courseId = params?.courseId;

  if (!courseId) {
    return NextResponse.json(
      { ok: false, error: "缺少課程代碼或課程ID", kv: kvStatus() },
      { status: 400 }
    );
  }

  const result = await getPublishedCourse(courseId);

  if (!result?.course) {
    return NextResponse.json(
      {
        ok: false,
        error: "找不到課程。若你是在Vercel上使用，請確認已設定 KV_REST_API_URL 與 KV_REST_API_TOKEN，否則課程資料可能無法跨頁保存。",
        kv: kvStatus(),
      },
      { status: 404 }
    );
  }

  if (!result.caseItem) {
    return NextResponse.json(
      { ok: false, error: "找不到案例內容", kv: kvStatus(), course: result.course },
      { status: 404 }
    );
  }

  return NextResponse.json({
    ok: true,
    course: result.course,
    case: result.caseItem,
    kv: kvStatus(),
  });
}
