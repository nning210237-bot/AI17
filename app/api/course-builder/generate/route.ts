import { NextRequest, NextResponse } from "next/server";
import { callOpenAIText } from "@/lib/openai";
import { fillUniversalAssessmentPrompt } from "@/lib/templates/universal-assessment";
import { createTopicAwareCaseAndCourse, buildTopicAwareLesson } from "@/lib/topic-aware-engine";
import { savePublishedCourse, kvStatus } from "@/lib/persistent-store";

export async function POST(req: NextRequest) {
  const input = await req.json();

  // Always build a topic-aware local lesson first so topic/case/questions/checklist are aligned.
  let { caseItem, courseItem, lesson } = createTopicAwareCaseAndCourse(input);
  let source = "topic-aware";

  // If OpenAI is available, use it only to enrich the full lesson text.
  // Student-facing questions, persona, role, and checklist remain topic-aware to avoid mismatch.
  try {
    const prompt = fillUniversalAssessmentPrompt(input);
    const text = await callOpenAIText(prompt, 0.2);

    if (text) {
      const local = buildTopicAwareLesson(input);

      const alignedQuestions = local.questions
        .map((q: any, i: number) => {
          return `${i + 1}. ${q.stem}\n參考答案：${q.answer}`;
        })
        .join("\n\n");

      lesson = `${text}

---

# TeachFlow AI Topic-Aware Alignment

以下為平台鎖定之學員練習題目、AI角色與Knowledge Bank，確保教師端與學員端一致。

## 學員練習題目
${alignedQuestions}

## AI角色
${local.role}

## Knowledge Bank
${local.profile.knowledge}
`;

      caseItem = {
        ...caseItem,
        content: lesson,
        lesson,
      };

      source = "openai+topic-aware";
    }
  } catch {
    // Keep topic-aware fallback. Do not fail runtime if OpenAI errors.
  }

  const persistence = await savePublishedCourse(courseItem, caseItem);

  return NextResponse.json({
    ok: true,
    source,
    persistence,
    kv: kvStatus(),
    lesson,
    prompt: "Topic-Aware Engine used. OpenAI enrichment optional.",
    case: caseItem,
    course: courseItem,
    studentPracticeUrl: `/student/course/${courseItem.id}`,
  });
}
