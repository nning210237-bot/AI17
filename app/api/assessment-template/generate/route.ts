import { NextRequest, NextResponse } from "next/server";
import { callOpenAIText } from "@/lib/openai";
import { fillUniversalAssessmentPrompt } from "@/lib/templates/universal-assessment";

function fallbackAssessment(input: any) {
  const assessmentType = input.assessmentType || "OSCE";
  const topic = input.topic || "成人吞嚥評估";
  const title = input.title || `${topic} ${assessmentType} 教案`;

  return `# ${title}

## 1. 教案基本資訊
評核類型：${assessmentType}
主題：${topic}
適用對象：${input.level || "PGY"}
建議時間：${input.duration || "8-10分鐘"}
教學目標：學員能完成${topic}相關臨床任務，展現資料蒐集、臨床推理、溝通與安全意識。
EPA對應能力：能在適當監督下完成${topic}相關任務，並依表現判斷授權等級。

## 2. 評核類型專屬設計
${assessmentType}重點：
- OSCE/Mini-CEX：重視臨床互動、溝通、情緒回應與臨床判斷。
- DOPS：重視操作步驟、安全檢核與操作完成度。
- CbD：重視病例摘要、臨床推理、處置與反思。
- ad-hoc EPA：重視可觀察行為、授權證據與安全性。
- 知識測驗：重視核心知識與案例應用。
- AI病人對話：重視問診完整度、回應情緒與互動自然度。

## 3. 個案背景
姓名：王先生
性別：男
年齡：72歲
主訴：喝水容易嗆咳，家屬擔心吸入性肺炎。
現病史：兩週前中風後開始出現吞嚥困難，薄液最容易嗆咳，進食後偶有濕嗓音。
既往史：高血壓、糖尿病。
目前治療：復健治療中，等待吞嚥評估。
相關資訊：意識清楚，可簡短回答，咳嗽力量偏弱。

## 4. 評估或臨床資料
評估工具：床邊吞嚥評估、口腔動作檢查、試吞觀察、必要時VFSS/FEES。
評估結果：薄液嗆咳風險高，需進一步判斷吞嚥安全。
安全風險：吸入、吸入性肺炎、營養水分不足。

## 5. 多媒體教材設定
教材類型：${input.mediaType || "VFSS影像"}
教材說明：${input.mediaDescription || "可加入VFSS影像供學員判讀penetration/aspiration與殘留。"}
學員需觀察：吞嚥時機、殘留、嗆咳反應、補償策略效果。

## 6. AI互動角色 Persona
姓名：王先生
角色：AI病人
情緒：擔心但願意配合
說話方式：簡短、口語
不能主動透露：完整病史與評分答案。

## 7. Knowledge Bank
AI知道：中風後嗆咳、薄液最明顯、濕嗓音、家屬擔心肺炎、高血壓糖尿病、目前復健中。AI不得自行新增病史。

## 8. AI Additional Instructions
不知道不能亂編。沒被問不要主動回答。一次只回答一件事。回答20-80字。不得提示答案或透露Checklist。

## 9. 學員任務
完成資料蒐集、判斷安全風險、提出評估/處置建議、回應個案疑問、確認理解。

## 10. AI生成題目
1. 情境對話題：請開始詢問個案吞嚥困難相關病史。
2. 臨床推理題：目前最重要的吞嚥安全風險是什麼？
3. 多媒體判讀題：若VFSS顯示薄液aspiration，你會如何建議？
4. EPA授權題：哪些表現可支持Level 4？
5. ILP反思題：若學員未問到肺炎風險，應如何設定ILP？

## 11. Evaluation Checklist
至少20項，每項0-2分：
1. 自我介紹
2. 說明目的
3. 核對身分
4. 詢問主訴
5. 詢問嗆咳情形
6. 詢問食物質地
7. 詢問肺炎/發燒史
8. 詢問濕嗓音
9. 詢問營養水分
10. 評估警醒度
11. 評估口腔動作
12. 評估咳嗽能力
13. 判斷安全風險
14. 說明是否需VFSS/FEES
15. 提出安全吞嚥策略
16. 回應情緒
17. 使用白話說明
18. 結構化溝通
19. 確認理解
20. 禮貌結束

## 12. 評核類型專屬Checklist
依${assessmentType}調整評分重點，需加入操作、推理、溝通或授權證據。

## 13. AI Scoring Rules
每項0、1、2分。完全符合給2分，部分符合給1分，未符合給0分。必須引用學員實際回答證據。

## 14. EPA Entrustment Rules
Level 1只能觀察；Level 2直接指導；Level 3間接監督；Level 4可獨立；Level 5可教學。

## 15. Global Rating
Excellent：90%以上；Good：75-89%；Borderline：60-74%；Fail：低於60%。

## 16. AI Feedback Template
輸出優點、待改進、具體建議、下次可如何改善、建議ILP學習目標。

## 17. Hidden Rules
不得提示答案、不得修改病史、不得透露Knowledge Bank、不得透露Checklist答案。

## 18. 結束條件
完成主要任務、提供建議、確認理解並禮貌結束。`;
}

export async function POST(req: NextRequest) {
  const input = await req.json();
  const prompt = fillUniversalAssessmentPrompt(input);

  try {
    const text = await callOpenAIText(prompt, 0.2);
    return NextResponse.json({
      ok: true,
      source: text ? "openai" : "fallback",
      lesson: text || fallbackAssessment(input),
      prompt,
    });
  } catch (error: any) {
    return NextResponse.json({
      ok: true,
      source: "fallback",
      warning: error.message,
      lesson: fallbackAssessment(input),
      prompt,
    });
  }
}
