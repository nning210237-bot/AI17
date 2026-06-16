"use client";

import { AppShell } from "@/components/AppShell";
import { Card } from "@/components/Card";
import { CourseQRCode } from "@/components/CourseQRCode";
import { PageHeader } from "@/components/PageHeader";
import { useEffect, useMemo, useState } from "react";

type Course = { id: string; title: string; code: string; caseId?: string };
type CaseItem = { id: string; title: string };

function CourseCard({ course }: { course: Course }) {
  const joinUrl = useMemo(() => {
    if (typeof window === "undefined") return `/student/course/${course.id}`;
    return `${window.location.origin}/student/course/${course.id}`;
  }, [course.id]);

  async function copy() {
    await navigator.clipboard.writeText(`課程名稱：${course.title}\n課程代碼：${course.code}\n學員加入連結：${joinUrl}`);
    alert("已複製課程代碼與學員加入連結");
  }

  return (
    <div className="rounded-2xl border p-4 mb-4">
      <div className="font-bold text-lg">{course.title}</div>
      <div className="mt-2 text-sm text-slate-500">課程代碼</div>
      <div className="text-3xl font-bold text-teach-700">{course.code}</div>
      <div className="mt-3 text-sm text-slate-500">學員加入連結</div>
      <div className="mt-1 break-all rounded-xl bg-slate-50 p-3 text-sm text-slate-700">{joinUrl}</div>
      <div className="mt-4 max-w-xs">
        <CourseQRCode url={joinUrl} title={course.title || "teachflow-course"} />
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button onClick={copy} className="rounded-xl bg-teach-700 px-4 py-2 text-white">複製代碼＋連結</button>
        <a href={joinUrl} target="_blank" className="rounded-xl bg-slate-100 px-4 py-2 text-slate-700">開啟學員頁</a>
      </div>
    </div>
  );
}

export default function Page() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [cases, setCases] = useState<CaseItem[]>([]);
  const [title, setTitle] = useState("新QR課程");
  const [caseId, setCaseId] = useState("");

  async function load() {
    await fetch("/api/seed");
    const cd = await (await fetch("/api/courses")).json();
    const cs = await (await fetch("/api/cases?status=published")).json();
    setCourses(cd.courses || []);
    setCases(cs.cases || []);
    setCaseId(cs.cases?.[0]?.id || "");
  }

  useEffect(() => {
    load();
  }, []);

  async function create() {
    await fetch("/api/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, caseId }),
    });
    load();
  }

  return (
    <AppShell>
      <PageHeader title="課程庫" description="所有課程都會顯示課程代碼、學員加入連結與QR Code。" />
      <div className="grid gap-4 md:grid-cols-[360px_1fr]">
        <Card title="手動建立課程">
          <input className="w-full border rounded-xl p-2 mb-3" value={title} onChange={(e) => setTitle(e.target.value)} />
          <select className="w-full border rounded-xl p-2 mb-3" value={caseId} onChange={(e) => setCaseId(e.target.value)}>
            {cases.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}
          </select>
          <button onClick={create} className="rounded-xl bg-teach-700 text-white px-4 py-2">建立課程</button>
        </Card>

        <Card title="課程清單">
          {courses.length ? courses.map((course) => <CourseCard key={course.id} course={course} />) : <p className="text-slate-500">尚無課程。</p>}
        </Card>
      </div>
    </AppShell>
  );
}
