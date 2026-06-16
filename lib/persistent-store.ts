import { store } from "@/lib/store";

const KV_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "";
const KV_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "";

function hasKV() {
  return Boolean(KV_URL && KV_TOKEN);
}

async function kvRequest(command: string[]) {
  if (!hasKV()) return null;

  const res = await fetch(`${KV_URL}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${KV_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify([command]),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`KV request failed: ${res.status}`);
  }

  const data = await res.json();
  return data?.[0]?.result ?? null;
}

export async function savePublishedCourse(course: any, caseItem: any) {
  // Always save to in-memory fallback for local dev.
  const existingCourseIndex = store.courses.findIndex((item: any) => item.id === course.id);
  if (existingCourseIndex >= 0) store.courses[existingCourseIndex] = course;
  else store.courses.unshift(course);

  const existingCaseIndex = store.cases.findIndex((item: any) => item.id === caseItem.id);
  if (existingCaseIndex >= 0) store.cases[existingCaseIndex] = caseItem;
  else store.cases.unshift(caseItem);

  if (!hasKV()) {
    return { using: "memory", hasKV: false };
  }

  await kvRequest(["SET", `teachflow:course:${course.id}`, JSON.stringify(course)]);
  await kvRequest(["SET", `teachflow:course-code:${course.code}`, course.id]);
  await kvRequest(["SET", `teachflow:case:${caseItem.id}`, JSON.stringify(caseItem)]);

  return { using: "upstash-kv", hasKV: true };
}

export async function getPublishedCourse(courseIdOrCode: string) {
  // First try memory store.
  let course: any = store.courses.find(
    (item: any) => item.id === courseIdOrCode || item.code === courseIdOrCode
  );

  if (!course && hasKV()) {
    let courseId = courseIdOrCode;

    // If user passed course code, resolve it to course id.
    const resolved = await kvRequest(["GET", `teachflow:course-code:${courseIdOrCode}`]);
    if (resolved) courseId = String(resolved);

    const courseRaw = await kvRequest(["GET", `teachflow:course:${courseId}`]);
    if (courseRaw) {
      try {
        course = JSON.parse(courseRaw);
      } catch {
        course = null;
      }
    }
  }

  if (!course) return null;

  let caseItem: any = store.cases.find((item: any) => item.id === course.caseId);

  if (!caseItem && hasKV()) {
    const caseRaw = await kvRequest(["GET", `teachflow:case:${course.caseId}`]);
    if (caseRaw) {
      try {
        caseItem = JSON.parse(caseRaw);
      } catch {
        caseItem = null;
      }
    }
  }

  if (!caseItem) return { course, caseItem: null };

  return { course, caseItem };
}

export function kvStatus() {
  return {
    hasKV: hasKV(),
    hasUrl: Boolean(KV_URL),
    hasToken: Boolean(KV_TOKEN),
  };
}
