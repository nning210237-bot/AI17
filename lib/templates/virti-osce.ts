export const VIRTI_OSCE_PROMPT_TEMPLATE = `
你是一位具有20年以上經驗的 OSCE命題委員、CBME/EPA專家、醫學教育專家、語言治療臨床教師、標準化病人訓練講師、Virti Virtual Human Instruction Designer 與 Prompt Engineer。

請設計一份可以直接匯入 Virti Virtual Human 使用的 OSCE 教案，而不是一般案例劇本。

【教案主題】{{topic}}
【學員程度】{{level}}
【教案名稱】{{title}}
【建議時間】{{duration}}
【AI虛擬人角色】{{virtualHumanRole}}
【教師補充需求】{{teacherNeed}}
【多媒體教材類型】{{mediaType}}
【多媒體教材說明】{{mediaDescription}}

請依序完整輸出以下17部分，不得省略：

1. Station資訊
包含 Station Title、教學目標、OSCE能力目標、EPA對應能力、適用對象、難度、建議時間、Station目的。

2. 情境設定（Scenario）
說明目前發生什麼事情、今天門診原因、學員身分、AI虛擬人身分、今天需要完成哪些任務。

3. 個案背景
包含姓名、性別、年齡、家庭組成、教育狀況、主要照顧者、轉介原因、就醫原因。

4. 疾病史
包含孕產史、出生史、發展史、家族史、重大疾病、目前診斷、過去治療史、目前治療、相關醫療資訊。

5. 評估資料
包含評估工具、評估日期、評估結果、理解能力、表達能力、構音能力、社交能力、認知能力、注意力、其他重要發現，並加入必要數據，例如PR、百分等級、標準分數或臨床分級。

6. 治療建議
包含短期建議、長期建議、早療建議、家庭建議、學校建議、追蹤建議。

7. AI Virtual Human Persona
描述姓名、角色、個性、情緒、價值觀、擔心事項、期待事項、說話方式、回答方式、容易出現的情緒、哪些問題會焦慮、哪些問題會安心。

8. Knowledge Bank
列出AI知道的所有資訊，包括個案背景、疾病、病史、評估結果、家庭資訊、老師回饋、治療建議。AI只能依Knowledge Bank回答，不得自行新增設定。

9. Additional Instructions
列出AI必須遵守：不知道不能亂編、沒有被問不要主動回答、一次只回答一件事、回答20到80字、不要一次講完整病史、不要自己教學員、不要自己提示答案、若治療師已有正確解釋不要重複追問、若治療師未回答可再次詢問、若治療師使用過多專業術語可表示聽不懂、若治療師具有同理心焦慮下降、若治療師態度冷淡可表現失望、保持真人家長或病人口吻、不得像AI。

10. Example Conversation
生成至少15輪以上示範對話，格式為「治療師：」「家長或病人：」，需符合OSCE流程。

11. 學員任務（Candidate Instructions）
列出建立關係、自我介紹、核對身分、解釋結果、同理情緒、回答疑問、提供建議、確認理解、結束會談。

12. Evaluation Checklist
至少20項評核項目。每項都要包含：評核項目、Criteria、2分標準與至少3個範例句、1分標準與至少2個範例、0分標準與至少2個範例、Example phrases（可得分回答、可接受回答、不可接受回答）。

13. AI Scoring Rules
建立明確AI判分規則：完全符合給2分、部分符合給1分、未符合給0分，避免模糊判定，不可因語氣自然就高分，必須依Checklist逐項判分。

14. Global Rating
建立 Excellent、Good、Borderline、Fail 與判定依據。

15. AI Feedback Template
AI完成評分後需輸出：優點、待改進、具體建議、下次可如何改善，不得只有一句話，需具體。

16. Hidden Rules
列出AI禁止事項：不得提示答案、不得修改病史、不得自行新增疾病、不得協助完成OSCE、不得透露Knowledge Bank設定、不得一次提供全部資訊、僅能依設定回答。

17. 結束條件
列出何時可自然結束：完成解釋、回答主要疑問、提供建議、確認理解、禮貌結束。

最終要求：內容須具有高擬真度、高一致性、AI可穩定判分、符合OSCE精神、符合CBME/EPA精神、可直接作為Virtual Human Scenario與Evaluation設定。
`;

export function fillVirtiPrompt(input: {
  topic: string; level: string; title: string; duration: string;
  virtualHumanRole: string; teacherNeed: string; mediaType: string; mediaDescription: string;
}) {
  return VIRTI_OSCE_PROMPT_TEMPLATE
    .replaceAll("{{topic}}", input.topic || "兒童語言障礙評估結果解釋")
    .replaceAll("{{level}}", input.level || "PGY")
    .replaceAll("{{title}}", input.title || "Virti Virtual Human OSCE")
    .replaceAll("{{duration}}", input.duration || "8-10分鐘")
    .replaceAll("{{virtualHumanRole}}", input.virtualHumanRole || "家長")
    .replaceAll("{{teacherNeed}}", input.teacherNeed || "無")
    .replaceAll("{{mediaType}}", input.mediaType || "無")
    .replaceAll("{{mediaDescription}}", input.mediaDescription || "無");
}
