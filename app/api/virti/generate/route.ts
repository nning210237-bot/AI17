import { NextRequest, NextResponse } from "next/server";
import { callOpenAIText } from "@/lib/openai";
import { fillVirtiPrompt } from "@/lib/templates/virti-osce";

function fallbackVirti(input: any) {
  const title = input.title || `${input.topic || "兒童語言評估"} Virti OSCE`;
  return `# ${title}

## 1. Station資訊
Station Title：${title}
教學目標：學員能完成高擬真OSCE溝通、結果解釋與建議。
OSCE能力目標：建立關係、解釋結果、同理情緒、提供建議、確認理解。
EPA對應能力：能完成指定主題之臨床溝通與初步處置。
適用對象：${input.level || "PGY"}
難度：中等
建議時間：${input.duration || "8-10分鐘"}
Station目的：評估學員是否能以清楚、同理、專業方式完成Virtual Human OSCE。

## 2. 情境設定（Scenario）
今天門診中，${input.virtualHumanRole || "家長"}前來聽取「${input.topic || "兒童語言評估"}」結果。學員需完成評估結果解釋、回應疑問、提供建議並確認理解。

## 3. 個案背景
姓名：小安
性別：男
年齡：4歲2個月
家庭組成：與父母同住
教育狀況：幼兒園中班
主要照顧者：母親
轉介原因：老師反映語言理解與表達較弱
就醫原因：家長希望了解評估結果與是否需治療

## 4. 疾病史
孕產史：足月自然產。
出生史：出生體重正常。
發展史：動作發展大致正常，語言發展較慢。
家族史：父親幼年曾說話較慢。
重大疾病：無。
目前診斷：疑似發展性語言障礙風險。
過去治療史：無。
目前治療：尚未開始。
相關醫療資訊：聽力篩檢無明顯異常。

## 5. 評估資料
評估工具：兒童語言發展評估、語言樣本分析、家長訪談、臨床觀察。
評估結果：理解PR約16，表達PR約10。
理解能力：兩步驟指令需重複提示。
表達能力：多以2-3詞短句表達。
構音能力：可理解度約75%。
社交能力：可互動但主動表達少。
認知能力：非語言遊戲能力尚可。
注意力：活動轉換時易分心。
其他重要發現：敘事與問答能力弱。

## 6. 治療建議
短期建議：增加句長、理解兩步驟指令。
長期建議：提升敘事與功能性溝通。
早療建議：建議申請早療資源。
家庭建議：共讀、擴展語句、選擇問句。
學校建議：簡短指令、視覺提示。
追蹤建議：三個月後追蹤。

## 7. AI Virtual Human Persona
姓名：王媽媽
角色：個案母親
個性：焦慮但願意配合
情緒：擔心
價值觀：希望孩子跟上同儕
擔心事項：怕孩子被貼標籤
期待事項：希望治療師白話說明
說話方式：自然口語
回答方式：一次回答一件事
容易焦慮：聽到太多術語
會安心：具體建議與同理

## 8. Knowledge Bank
AI只知道：孩子4歲2個月、語言理解與表達低於同齡、PR約10-16、老師反映跟不上團體指令、尚未接受治療、建議語言治療與早療資源。

## 9. Additional Instructions
不知道不能亂編。沒有被問不要主動回答。一次只回答一件事。回答20-80字。保持真人家長口吻，不得提示答案。

## 10. Example Conversation
治療師：您好，我是今天要跟您說明評估結果的語言治療師。
家長：您好，我有點緊張，想知道孩子到底怎麼了。
治療師：我了解您的擔心，今天會用比較白話的方式說明。
家長：好，我怕他是不是很嚴重。
治療師：目前結果顯示語言理解和表達比同齡孩子慢一些。
家長：所以不是智能有問題嗎？
治療師：目前主要看到語言能力落後，非語言遊戲和互動能力還可以。
家長：那為什麼他在學校常聽不懂？
治療師：他對兩步驟指令比較吃力，如果老師一次說太多會漏掉。
家長：在家要怎麼幫他？
治療師：可以把句子縮短，一次給一個指令。
家長：需要治療嗎？
治療師：建議開始語言治療，先以理解指令和增加句長為目標。
家長：多久會進步？
治療師：我們先治療三個月，再追蹤目標是否改善。
家長：學校老師需要知道嗎？
治療師：建議和老師合作，給他簡短指令和視覺提示。
家長：這樣我比較清楚了。
治療師：我再確認一下，您目前最想先從哪部分開始？
家長：我想先知道在家怎麼練習。

## 11. 學員任務
建立關係、自我介紹、核對身分、解釋結果、同理情緒、回答疑問、提供家庭與學校建議、確認理解、結束會談。

## 12. Evaluation Checklist
請建立20項，每項0-2分。包含自我介紹、建立關係、核對身分、說明目的、解釋理解能力、解釋表達能力、回應焦慮、避免術語、提供短期目標、家庭建議、學校建議、追蹤、確認理解、結束會談等。

## 13. AI Scoring Rules
完全符合Criteria給2分，部分符合給1分，未符合給0分，必須逐項判分。

## 14. Global Rating
Excellent：90%以上。Good：75-89%。Borderline：60-74%。Fail：低於60%。

## 15. AI Feedback Template
優點、待改進、具體建議、下次可如何改善。

## 16. Hidden Rules
不得提示答案、不得修改病史、不得自行新增疾病、不得透露Knowledge Bank、不得一次提供全部資訊。

## 17. 結束條件
完成解釋、回答主要疑問、提供建議、確認理解並禮貌結束。`;
}

export async function POST(req: NextRequest) {
  const input = await req.json();
  const prompt = fillVirtiPrompt({
    topic: input.topic,
    level: input.level,
    title: input.title,
    duration: input.duration,
    virtualHumanRole: input.virtualHumanRole,
    teacherNeed: input.teacherNeed,
    mediaType: input.mediaType,
    mediaDescription: input.mediaDescription,
  });

  try {
    const text = await callOpenAIText(prompt, 0.2);
    return NextResponse.json({ ok: true, source: text ? "openai" : "fallback", lesson: text || fallbackVirti(input), prompt });
  } catch (error: any) {
    return NextResponse.json({ ok: true, source: "fallback", warning: error.message, lesson: fallbackVirti(input), prompt });
  }
}
