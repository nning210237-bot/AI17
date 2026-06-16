"use client";

import { AppShell } from "@/components/AppShell";
import { Card } from "@/components/Card";
import { PageHeader } from "@/components/PageHeader";
import { ASSESSMENT_MODES, LEVELS, MEDIA_TYPES, QUESTION_COUNTS, TOPICS } from "@/lib/constants";
import { useState } from "react";

export default function AssessmentTemplatePage() {
  const [assessmentType, setAssessmentType] = useState("OSCE");
  const [title, setTitle] = useState("成人吞嚥評估 OSCE 教案");
  const [topic, setTopic] = useState("成人吞嚥評估");
  const [level, setLevel] = useState("PGY");
  const [duration, setDuration] = useState("8-10分鐘");
  const [virtualHumanRole, setVirtualHumanRole] = useState("AI病人");
  const [questionCount, setQuestionCount] = useState(5);
  const [teacherNeed, setTeacherNeed] = useState("");
  const [mediaType, setMediaType] = useState("VFSS影像");
  const [mediaDescription, setMediaDescription] = useState("");
  const [lesson, setLesson] = useState("");
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function generateLesson() {
    setLoading(true);
    setMessage("");
    const res = await fetch("/api/assessment-template/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ assessmentType, title, topic, level, duration, virtualHumanRole, questionCount, teacherNeed, mediaType, mediaDescription }),
    });
    const data = await res.json();
    setLesson(data.lesson || "");
    setPrompt(data.prompt || "");
    setLoading(false);
    setMessage(data.source === "openai" ? "已使用 OpenAI 生成通用評核教案。" : "目前使用備用教案。若要完整AI生成，請設定 OPENAI_API_KEY。");
  }

  function copyLesson() {
    navigator.clipboard.writeText(lesson);
    setMessage("已複製教案內容。");
  }

  function downloadLesson() {
    const blob = new Blob([lesson], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title || "assessment-template"}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <AppShell>
      <PageHeader
        title="通用評核教案模板"
        description="將完整教案模板套用到 OSCE、DOPS、CbD、Mini-CEX、ad-hoc EPA、知識測驗與AI病人對話。"
      />

      <div className="grid gap-4 xl:grid-cols-[430px_1fr]">
        <div className="space-y-4">
          <Card title="教案設定">
            <label className="text-sm font-bold">評核類型</label>
            <select className="w-full border rounded-xl p-2 mt-1 mb-3" value={assessmentType} onChange={(e) => setAssessmentType(e.target.value)}>
              {ASSESSMENT_MODES.map((item) => <option key={item}>{item}</option>)}
            </select>

            <label className="text-sm font-bold">教案名稱</label>
            <input className="w-full border rounded-xl p-2 mt-1 mb-3" value={title} onChange={(e) => setTitle(e.target.value)} />

            <label className="text-sm font-bold">主題</label>
            <select className="w-full border rounded-xl p-2 mt-1 mb-3" value={topic} onChange={(e) => setTopic(e.target.value)}>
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
              <option>AI病人</option>
              <option>AI家屬</option>
              <option>AI考官</option>
              <option>AI教師</option>
              <option>AI評分官</option>
            </select>

            <label className="text-sm font-bold">多媒體教材類型</label>
            <select className="w-full border rounded-xl p-2 mt-1 mb-3" value={mediaType} onChange={(e) => setMediaType(e.target.value)}>
              {MEDIA_TYPES.map((item) => <option key={item}>{item}</option>)}
            </select>

            <label className="text-sm font-bold">多媒體教材說明</label>
            <textarea className="w-full border rounded-xl p-2 mt-1 mb-3 min-h-20" value={mediaDescription} onChange={(e) => setMediaDescription(e.target.value)} placeholder="例如：VFSS顯示薄液吞嚥時有aspiration，請學員判讀安全風險與補償策略。" />

            <label className="text-sm font-bold">教師補充需求</label>
            <textarea className="w-full border rounded-xl p-2 mt-1 min-h-28" value={teacherNeed} onChange={(e) => setTeacherNeed(e.target.value)} placeholder="例如：希望加強EPA Level 4授權判斷、家屬衛教、ILP回饋。" />

            <button onClick={generateLesson} disabled={loading} className="mt-4 rounded-xl bg-teach-700 text-white px-4 py-2 disabled:opacity-50">
              {loading ? "生成中..." : "生成通用評核教案"}
            </button>

            {message ? <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{message}</p> : null}
          </Card>

          <Card title="匯出">
            <div className="flex flex-wrap gap-2">
              <button onClick={copyLesson} disabled={!lesson} className="rounded-xl bg-teach-50 text-teach-700 px-4 py-2 disabled:opacity-50">複製教案</button>
              <button onClick={downloadLesson} disabled={!lesson} className="rounded-xl bg-slate-100 text-slate-700 px-4 py-2 disabled:opacity-50">下載 Markdown</button>
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card title="平台通用評核教案">
            {lesson ? (
              <textarea className="w-full min-h-[760px] rounded-xl border p-4 leading-7 font-mono text-sm" value={lesson} onChange={(e) => setLesson(e.target.value)} />
            ) : (
              <p className="text-slate-500">請先設定評核類型與主題，再按「生成通用評核教案」。</p>
            )}
          </Card>

          <Card title="實際送出的Prompt">
            {prompt ? (
              <textarea className="w-full min-h-80 rounded-xl border p-4 leading-7 font-mono text-xs" value={prompt} onChange={(e) => setPrompt(e.target.value)} />
            ) : (
              <p className="text-slate-500">尚未生成。</p>
            )}
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
