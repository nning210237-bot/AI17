import { id, courseCode } from "@/lib/store";

function extractSection(text: string, heading: string) {
  const pattern = new RegExp(`##\\s*${heading}[\\s\\S]*?(?=\\n##\\s|$)`, "i");
  const match = text.match(pattern);
  return match ? match[0].trim() : "";
}

function extractQuestionsFromLesson(lesson: string, count: number) {
  const base = [
    {
      id: id("q"),
      type: "dialogue",
      stem: "請開始與AI病人或家屬互動，蒐集本案例最重要的病史資料。",
      answer: "應依主題與評核類型詢問主訴、發生時間、功能影響、風險與相關背景。",
      explanation: "評估資料蒐集、溝通與臨床推理起始能力。",
    },
    {
      id: id("q"),
      type: "short",
      stem: "請根據案例資料提出最重要的臨床判斷或安全風險。",
      answer: "需結合案例病史、評估資料與多媒體線索進行判斷。",
      explanation: "評估臨床推理與安全意識。",
    },
    {
      id: id("q"),
      type: "short",
      stem: "請提出初步處置、治療或衛教建議。",
      answer: "建議需具體、可執行，並符合個案狀態與評核情境。",
      explanation: "評估治療規劃與衛教能力。",
    },
    {
      id: id("q"),
      type: "short",
      stem: "請說明哪些表現可支持EPA較高授權等級。",
      answer: "需提出可觀察行為證據、任務完整性、安全性、臨床判斷與反思。",
      explanation: "評估EPA授權判斷能力。",
    },
    {
      id: id("q"),
      type: "short",
      stem: "若本次表現未達標，請提出一項ILP學習目標。",
      answer: "目標需具體、可執行、可追蹤，並連結學員缺漏。",
      explanation: "評估反思與個別化學習規劃能力。",
    },
  ];

  return base.slice(0, count);
}

export function createCaseAndCourseFromLesson(input: any, lesson: string) {
  const now = Date.now();
  const caseId = id("case");
  const courseId = id("course");
  const safeCount = Number(input.questionCount || 5);

  const scenario = extractSection(lesson, "2\\. 評核類型專屬設計") || extractSection(lesson, "3\\. 個案背景");
  const patient = extractSection(lesson, "3\\. 個案背景");
  const clinicalData = extractSection(lesson, "4\\. 評估或臨床資料");
  const persona = extractSection(lesson, "6\\. AI互動角色 Persona");
  const knowledge = extractSection(lesson, "7\\. Knowledge Bank");
  const instructions = extractSection(lesson, "8\\. AI Additional Instructions");
  const checklist = extractSection(lesson, "11\\. Evaluation Checklist");
  const epa = extractSection(lesson, "14\\. EPA Entrustment Rules");
  const feedback = extractSection(lesson, "16\\. AI Feedback Template");

  const content = [
    `【課程名稱】\n${input.title}`,
    `【評核類型】\n${input.assessmentType}`,
    `【主題】\n${input.topic}`,
    `【程度】\n${input.level}`,
    patient,
    clinicalData,
    scenario,
    `【多媒體教材】\n類型：${input.mediaType || "無"}\n說明：${input.mediaDescription || "無"}`,
    checklist,
    epa,
    feedback,
  ].filter(Boolean).join("\n\n");

  const caseItem = {
    id: caseId,
    title: input.title || `${input.topic} ${input.assessmentType} 課程`,
    topic: input.topic || "成人吞嚥評估",
    level: input.level || "PGY",
    mode: input.assessmentType || "OSCE",
    content,
    roleSetting: persona || "AI依案例扮演病人、家屬或考官，依Knowledge Bank回答。",
    aiRole: input.virtualHumanRole || "AI病人",
    voiceGender: String(input.virtualHumanRole || "").includes("家屬") ? "female" : "male",
    openingLine: "您好，我想了解今天這個狀況該怎麼處理。",
    mediaType: input.mediaType || "",
    mediaDescription: input.mediaDescription || "",
    mediaUrl: input.mediaUrl || "",
    rubric: checklist || "依Evaluation Checklist逐項0-2分評分。",
    epaAnchor: epa || "Level 1-5依任務完整性、安全性與獨立性判斷。",
    ilpTemplate: feedback || "依表現缺漏產生ILP學習目標、學習活動與追蹤方式。",
    questions: extractQuestionsFromLesson(lesson, safeCount),
    status: "published",
    publishedAt: now,
    createdAt: now,
    updatedAt: now,
    lesson,
    knowledgeBank: knowledge,
    hiddenInstructions: instructions,
  };

  const courseItem = {
    id: courseId,
    title: input.title || caseItem.title,
    code: courseCode(),
    caseId,
    active: true,
    createdAt: now,
    assessmentType: input.assessmentType,
    topic: input.topic,
    level: input.level,
    joinPath: `/student/course/${courseId}`,
  };

  return { caseItem, courseItem };
}
