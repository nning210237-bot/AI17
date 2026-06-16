"use client";

import { AppShell } from "@/components/AppShell";
import { Card } from "@/components/Card";
import { CourseQRCode } from "@/components/CourseQRCode";
import { PageHeader } from "@/components/PageHeader";
import { ASSESSMENT_MODES, LEVELS, MEDIA_TYPES, QUESTION_COUNTS, TOPICS } from "@/lib/constants";
import { useMemo, useState } from "react";

function suggestedRole(topic: string, assessmentType: string) {
  if (topic.includes("兒童")) return "AI家屬";
  if (assessmentType === "CbD" || assessmentType.includes("EPA")) return "AI考官";
  if (assessmentType === "知識測驗") return "AI教師";
  return "AI病人";
}

export default function CourseBuilderPage() {
  const [assessmentType, setAssessmentType] = useState("OSCE");
  const [title, setTitle] = useState("成人吞嚥評估 OSCE 課程");
  const [topic, setTopic] = useState("成人吞嚥評估");
  const [level, setLevel] = useState("PGY");
  const [duration, setDuration] = useState("8-10分鐘");
  const [virtualHumanRole, setVirtualHumanRole] = useState("AI病人");
  const [questionCount, setQuestionCount] = useState(5);
  const [teacherNeed, setTeacherNeed] = useState("");
  const [mediaType, setMediaType] = useState("VFSS影像");
  const [mediaDescription, setMediaDescription] = useState("");
  const [lesson, setLesson] = useState("");
  const [course, setCourse] = useState<any>(null);
  const [caseItem, setCaseItem] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const joinUrl = useMemo(() => {
    if (!course?.id) return "";
    if (typeof window === "undefined") return `/student/course/${course.id}`;
    return `${window.location.origin}/student/course/${course.id}`;
  }, [course]);

  async function generateAndPublishCourse() {
    setLoading(true);
    setMessage("");
    const res = await fetch("/api/course-builder/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ assessmentType, title, topic, level, duration, virtualHumanRole, questionCount, teacherNeed, mediaType, mediaDescription }),
    });
    const data = await res.json();
    setLesson(data.lesson || "");
    setCourse(data.course || null);
    setCaseItem(data.case || null);
    setLoading(false);
    setMessage(
      data.persistence?.hasKV
        ? "已生成教案並發布成學員可練習課程，並已儲存到Upstash KV。"
        : "已生成教案並發布成課程，但目前未偵測到Upstash KV；Vercel上跨裝置掃QR可能無法讀取，請設定KV_REST_API_URL與KV_REST_API_TOKEN。"
    );
  }

  async function copyJoinInfo() {
    if (!course) return;
    await navigator.clipboard.writeText(`課程名稱：${course.title}\n課程代碼：${course.code}\n學員加入連結：${joinUrl}`);
    setMessage("已複製課程代碼與學員加入連結。");
  }

  async function copyJoinUrl() {
    if (!joinUrl) return;
    await navigator.clipboard.writeText(joinUrl);
    setMessage("已複製學員加入連結。");
  }

  return (
    <AppShell>
      <PageHeader
        title="建立課程"
        description="生成後直接發布為學員可練習課程，並自動產生課程代碼、學員加入連結與QR Code。"
      />

      <div className="grid gap-4 xl:grid-cols-[430px_1fr]">
        <div className="space-y-4">
          <Card title="課程設定">
            <p className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm leading-6 text-emerald-800">FIXED11：案例、題目、AI角色、Checklist 會依「主題＋評核類型」同步生成，避免兒童語言課程出現成人吞嚥案例。</p>
            <label className="text-sm font-bold">評核類型</label>
            <select className="w-full border rounded-xl p-2 mt-1 mb-3" value={assessmentType} onChange={(e) => { const nextType = e.target.value; setAssessmentType(nextType); setVirtualHumanRole(suggestedRole(topic, nextType)); }}>
              {ASSESSMENT_MODES.map((item) => <option key={item}>{item}</option>)}
            </select>

            <label className="text-sm font-bold">課程名稱</label>
            <input className="w-full border rounded-xl p-2 mt-1 mb-3" value={title} onChange={(e) => setTitle(e.target.value)} />

            <label className="text-sm font-bold">主題</label>
            <select className="w-full border rounded-xl p-2 mt-1 mb-3" value={topic} onChange={(e) => { const nextTopic = e.target.value; setTopic(nextTopic); setVirtualHumanRole(suggestedRole(nextTopic, assessmentType)); }}>
              {TOPICS.map((item) => <option key={item}>{item}</option>)}
            </select>

            <label className="text-sm font-bold">學員程度</label>
            <select className="w-full border rounded-xl p-2 mt-1 mb-3" value={level} onChange={(e) => setLevel(e.target.value)}>
              {LEVELS.map((item) => <option key={item}>{item}</option>)}
            </select>

            <label className="text-sm font-bold">AI出題數量</label>
            <select className="w-full border rounded-xl p-2 mt-1 mb-3" value={questionCount} onChange={(e) => setQuestionCount(Number(e.target.value))}>
              {QUESTION_COUNTS.map((item) => <option key={item} value={item}>{item} 題</option>)}
            </select>

            <label className="text-sm font-bold">建議時間</label>
            <input className="w-full border rounded-xl p-2 mt-1 mb-3" value={duration} onChange={(e) => setDuration(e.target.value)} />

            <label className="text-sm font-bold">AI互動角色</label>
            <select className="w-full border rounded-xl p-2 mt-1 mb-3" value={virtualHumanRole} onChange={(e) => setVirtualHumanRole(e.target.value)}>
              <option>AI病人</option><option>AI家屬</option><option>AI考官</option><option>AI教師</option><option>AI評分官</option>
            </select>

            <label className="text-sm font-bold">多媒體教材類型</label>
            <select className="w-full border rounded-xl p-2 mt-1 mb-3" value={mediaType} onChange={(e) => setMediaType(e.target.value)}>
              {MEDIA_TYPES.map((item) => <option key={item}>{item}</option>)}
            </select>

            <label className="text-sm font-bold">多媒體教材說明</label>
            <textarea className="w-full border rounded-xl p-2 mt-1 mb-3 min-h-20" value={mediaDescription} onChange={(e) => setMediaDescription(e.target.value)} placeholder="例如：VFSS顯示薄液吞嚥時有aspiration，請學員判讀安全風險與補償策略。" />

            <label className="text-sm font-bold">教師補充需求</label>
            <textarea className="w-full border rounded-xl p-2 mt-1 min-h-28" value={teacherNeed} onChange={(e) => setTeacherNeed(e.target.value)} placeholder="例如：希望加強EPA Level 4授權判斷、家屬衛教、ILP回饋。" />

            <button onClick={generateAndPublishCourse} disabled={loading} className="mt-4 rounded-xl bg-teach-700 text-white px-4 py-2 disabled:opacity-50">
              {loading ? "生成並發布中..." : "AI生成教案並發布課程"}
            </button>

            {message ? <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{message}</p> : null}
          </Card>

          {course ? (
            <Card title="已發布課程">
              <div className="rounded-2xl bg-teach-50 p-4">
                <div className="text-sm text-slate-500">課程代碼</div>
                <div className="text-4xl font-bold text-teach-700">{course.code}</div>

                <div className="mt-4 text-sm text-slate-500">學員加入連結</div>
                <div className="mt-1 break-all rounded-xl bg-white p-3 text-sm text-slate-700 border">
                  {joinUrl}
                </div>
              </div>

              <div className="mt-4">
                <CourseQRCode url={joinUrl} title={course.title || "teachflow-course"} />
              </div>

              <div className="mt-4 grid grid-cols-1 gap-2">
                <button onClick={copyJoinInfo} className="rounded-xl bg-teach-700 text-white px-4 py-2">
                  複製課程代碼＋連結
                </button>
                <button onClick={copyJoinUrl} className="rounded-xl bg-teach-50 text-teach-700 px-4 py-2">
                  只複製學員加入連結
                </button>
                <a href={joinUrl} target="_blank" className="rounded-xl bg-slate-100 text-slate-700 px-4 py-2 text-center">
                  開啟學員練習頁
                </a>
              </div>
            </Card>
          ) : null}
        </div>

        <div className="space-y-4">
          <Card title="學員練習預覽">
            {caseItem ? (
              <div className="space-y-4">
                <div className="rounded-xl border p-4">
                  <div className="font-bold text-xl">{caseItem.title}</div>
                  <div className="text-sm text-slate-500 mt-1">{caseItem.topic}｜{caseItem.level}｜{caseItem.mode}</div>
                </div>
                <textarea className="w-full min-h-80 rounded-xl border p-4 leading-7 text-sm" value={caseItem.content || ""} readOnly />
                <div className="space-y-3">
                  {(caseItem.questions || []).map((q: any, index: number) => (
                    <div key={q.id || index} className="rounded-xl border p-4">
                      <div className="font-bold">第 {index + 1} 題</div>
                      <div className="mt-2 text-slate-700">{q.stem}</div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-slate-500">發布後會在這裡預覽學員看到的案例與題目。</p>
            )}
          </Card>

          <Card title="完整教案內容">
            {lesson ? (
              <textarea className="w-full min-h-[520px] rounded-xl border p-4 leading-7 font-mono text-sm" value={lesson} onChange={(e) => setLesson(e.target.value)} />
            ) : (
              <p className="text-slate-500">尚未生成。</p>
            )}
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
