"use client";

import { Card } from "@/components/Card";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function StudentCoursePage() {
  const params = useParams();
  const courseId = String(params?.courseId || "");

  const [course, setCourse] = useState<any>(null);
  const [caseItem, setCaseItem] = useState<any>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [kv, setKv] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    if (!courseId) return;

    setLoading(true);
    setMessage("");

    try {
      const res = await fetch(`/api/student/course/${courseId}`, {
        cache: "no-store",
      });
      const data = await res.json();

      setKv(data.kv || null);

      if (data.ok) {
        setCourse(data.course);
        setCaseItem(data.case);
      } else {
        setMessage(data.error || "找不到課程");
      }
    } catch (error: any) {
      setMessage(error?.message || "課程載入失敗");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [courseId]);

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 p-8">
        <Card title="學員課程">
          <p className="text-slate-600">載入中...</p>
        </Card>
      </main>
    );
  }

  if (message) {
    return (
      <main className="min-h-screen bg-slate-50 p-8">
        <Card title="學員課程">
          <p className="text-red-600 leading-7">{message}</p>
          {kv ? (
            <pre className="mt-4 rounded-xl bg-slate-900 p-4 text-xs text-white overflow-auto">
              {JSON.stringify(kv, null, 2)}
            </pre>
          ) : null}
          <button
            onClick={load}
            className="mt-4 rounded-xl bg-teach-700 px-4 py-2 text-white"
          >
            重新載入
          </button>
        </Card>
      </main>
    );
  }

  if (!course || !caseItem) {
    return (
      <main className="min-h-screen bg-slate-50 p-8">
        <Card title="學員課程">找不到課程內容。</Card>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="mx-auto max-w-5xl space-y-4">
        <Card title="課程資訊">
          <h1 className="text-3xl font-bold text-teach-700">{course.title}</h1>
          <p className="mt-2 text-slate-600">
            {caseItem.topic}｜{caseItem.level}｜{caseItem.mode}
          </p>
          <p className="mt-2 text-sm text-slate-500">課程代碼：{course.code}</p>
        </Card>

        <Card title="案例背景">
          <div className="whitespace-pre-wrap leading-8 text-slate-700">
            {caseItem.content}
          </div>
        </Card>

        <Card title="作答題目">
          <div className="space-y-4">
            {(caseItem.questions || []).map((q: any, index: number) => (
              <div key={q.id || index} className="rounded-2xl border p-4">
                <div className="font-bold">第 {index + 1} 題</div>
                <p className="mt-2 leading-7">{q.stem}</p>
                <textarea
                  className="mt-3 w-full min-h-28 rounded-xl border p-3"
                  placeholder="請在此作答..."
                  value={answers[q.id || index] || ""}
                  onChange={(event) =>
                    setAnswers({
                      ...answers,
                      [q.id || index]: event.target.value,
                    })
                  }
                />
              </div>
            ))}
          </div>
        </Card>

        <Card title="AI互動練習">
          <p className="text-slate-600 leading-7">
            本課程已建立AI角色與Knowledge Bank。可前往「AI Voice Simulation」選擇此案例進行語音互動練習。
          </p>
          <a
            href="/voice-simulation"
            className="mt-4 inline-block rounded-xl bg-teach-700 px-4 py-2 text-white"
          >
            前往AI語音練習
          </a>
        </Card>
      </div>
    </main>
  );
}
