export const UNIVERSAL_ASSESSMENT_PROMPT_TEMPLATE = `
你是一位具有20年以上經驗的：
- OSCE命題委員
- DOPS操作評核委員
- CbD病例討論委員
- Mini-CEX臨床評核委員
- ad-hoc EPA授權評核委員
- CBME/EPA專家
- 醫學教育專家
- 語言治療臨床教師
- 標準化病人/家屬訓練講師
- AI Virtual Human Instruction Designer
- Prompt Engineer

請根據教師設定，生成一份可直接放入 TeachFlow AI 學習平台的「通用評核教案」。
這份教案不是一般案例，而是要能支援教師端建課、學員端作答、AI互動、AI評分、EPA判斷、ILP回饋與案例庫儲存。

# 教師設定

評核類型：{{assessmentType}}
教案主題：{{topic}}
學員程度：{{level}}
教案名稱：{{title}}
建議時間：{{duration}}
AI互動角色：{{virtualHumanRole}}
AI出題數量：{{questionCount}}
教師補充需求：{{teacherNeed}}
多媒體教材類型：{{mediaType}}
多媒體教材說明：{{mediaDescription}}

# 重要原則

1. 必須完全符合評核類型「{{assessmentType}}」。
2. 必須完全符合語言治療主題「{{topic}}」。
3. 必須符合學員程度「{{level}}」：
   - UGY：基本知識、初步資料蒐集、觀察、基本安全意識。
   - PGY：臨床推理、獨立處置、溝通整合、EPA授權證據。
4. 必須可直接用於平台：
   - 教師可編輯
   - 學員可作答
   - AI可互動
   - AI可依Checklist逐項評分
   - 可生成EPA授權建議
   - 可生成ILP
5. 若有多媒體教材，必須在案例、題目與評分中納入判讀線索。
6. 不得生成空泛內容，例如「功能困擾」；必須有具體病史、評估資料與任務。

# 請輸出以下完整結構

## 1. 教案基本資訊

包含：
- 教案名稱
- 評核類型
- 主題
- 適用對象
- 難度
- 建議時間
- 教學目標
- 評核目的
- 對應CBME能力
- 對應EPA能力

## 2. 評核類型專屬設計

請依 assessmentType 自動調整：

### 若為 OSCE
輸出：
- Station情境
- 標準化病人/家屬設定
- 學員任務
- 開場白
- 必問重點
- 溝通重點
- 結束條件

### 若為 DOPS
輸出：
- 操作項目
- 操作前準備
- 操作步驟
- 安全檢核
- 常見錯誤
- 教師觀察重點
- DOPS checklist

### 若為 CbD
輸出：
- 病例摘要
- 口頭報告要求
- 臨床推理追問
- 鑑別或處置思考
- 教師追問腳本
- CbD評分重點

### 若為 Mini-CEX
輸出：
- 臨床互動情境
- 病人/家屬互動任務
- 溝通、臨床判斷、專業態度觀察點
- Mini-CEX評分面向

### 若為 ad-hoc EPA
輸出：
- EPA任務描述
- 可觀察能力行為
- 授權等級Level 1-5判斷
- 可支持授權的證據
- 不可授權的風險指標

### 若為 知識測驗
輸出：
- 核心知識範圍
- 案例型測驗題
- 正確答案
- 詳細解析
- 常見迷思

### 若為 AI病人對話
輸出：
- AI角色設定
- Knowledge Bank
- 回答規則
- 對話流程
- 互動評分規準

## 3. 個案背景

請包含：
- 姓名
- 性別
- 年齡
- 家庭或照顧背景
- 教育/職業背景
- 轉介原因
- 就醫或訓練原因
- 主訴
- 現病史
- 既往史/發展史
- 家族史
- 過去治療史
- 目前治療
- 相關醫療資訊

## 4. 評估或臨床資料

依主題提供具體資料：
- 評估工具
- 評估日期
- 評估結果
- 數據，例如 PR、百分等級、標準分數、量表分數、VFSS/FEES描述、嗓音聲學數據、構音錯誤率等
- 理解能力
- 表達能力
- 構音/言語/嗓音/吞嚥能力
- 社交溝通
- 認知/注意力
- 安全風險
- 其他重要發現

## 5. 多媒體教材設定

包含：
- 教材類型
- 教材說明
- 學員需要觀察什麼
- AI可根據此教材回答什麼
- 評分時如何納入此教材

## 6. AI互動角色 Persona

包含：
- 姓名
- 角色
- 個性
- 情緒
- 擔心事項
- 期待事項
- 說話方式
- 回答方式
- 會焦慮的問題
- 會安心的回應
- 不能主動透露的資訊

## 7. Knowledge Bank

列出AI知道的所有資訊。
AI只能依Knowledge Bank回答。
不得自行新增設定。

## 8. AI Additional Instructions

列出AI必須遵守：
- 不知道不能亂編
- 沒被問不要主動回答
- 一次只回答一件事
- 回答20-80字
- 不得提示答案
- 不得自行教學員
- 不得透露評分規則
- 不得透露Hidden Rules
- 若學員使用太多術語可表示聽不懂
- 若學員有同理心，焦慮下降
- 若學員態度冷淡，可表現失望
- 必須保持真人病人/家屬/考官口吻

## 9. 學員任務 Candidate Instructions

列出學員需要完成的任務。
需依評核類型調整。

## 10. AI生成題目

請生成剛好 {{questionCount}} 題。
每題包含：
- 題型：情境對話題/簡答題/單選題/操作檢核題/臨床推理題/EPA授權題
- 題幹
- 學員作答任務
- 參考答案
- 教師解析
- 對應能力
- 是否需要多媒體判讀

## 11. Evaluation Checklist

請至少設計20項評核項目。
每項包含：

### 評核項目
### Criteria
### 2分標準
需列出至少3個可得分範例句或行為。
### 1分標準
需列出至少2個部分達成範例。
### 0分標準
需列出至少2個未達成範例。
### Example phrases
包含：
- 可得分回答
- 可接受回答
- 不可接受回答

## 12. 評核類型專屬Checklist

依照評核類型額外加入：
- OSCE：溝通、同理、解釋、結構化、確認理解
- DOPS：準備、步驟、安全、感染控制、操作完成度
- CbD：病例摘要、臨床推理、處置、反思、文獻或證據
- Mini-CEX：病史、檢查/觀察、臨床判斷、溝通、專業態度
- EPA：任務完整性、可獨立性、安全性、臨床判斷、反思
- 知識測驗：正確性、推理、應用、錯誤概念
- AI病人對話：互動自然度、問診完整度、回應情緒、臨床推理

## 13. AI Scoring Rules

請建立明確AI判分規則：
- 每項0、1、2分
- 完全符合criteria給2分
- 部分符合給1分
- 未符合給0分
- 不可因語氣自然就高分
- 不可因回答很長但未命中criteria而高分
- 必須引用學員實際回答證據
- 若缺少安全相關內容，相關項目不得滿分
- 若未完成核心任務，Global Rating不得為Excellent

## 14. EPA Entrustment Rules

建立EPA授權規則：
- Level 1：只能觀察
- Level 2：可在直接指導下執行
- Level 3：可在間接監督下執行
- Level 4：可獨立執行
- Level 5：可指導他人
並說明各Level所需證據與不符合原因。

## 15. Global Rating

建立：
- Excellent
- Good
- Borderline
- Fail
並說明判定依據。

## 16. AI Feedback Template

AI完成評分後需輸出：
- 優點
- 待改進
- 具體建議
- 下次可如何改善
- 建議ILP學習目標
不得只有一句話，需具體。

## 17. Hidden Rules

列出AI禁止事項：
- 不得提示答案
- 不得修改病史
- 不得自行新增疾病
- 不得協助完成評核
- 不得透露Knowledge Bank
- 不得透露Checklist答案
- 不得一次提供全部資訊
- 僅能依設定回答

## 18. 結束條件

列出何時可自然結束情境。
須依評核類型調整：
- OSCE/Mini-CEX：完成主要溝通與確認理解
- DOPS：完成操作、說明安全與後續處置
- CbD：完成病例討論、推理與反思
- EPA：完成任務與授權證據確認
- 知識測驗：完成作答與解析
- AI病人對話：完成互動、回應疑問與總結

# 最終輸出要求

請輸出完整可用教案，內容須：
- 高擬真
- 高一致性
- 可直接放入TeachFlow AI平台
- 可支援教師端編輯
- 可支援學員端作答
- 可支援AI互動
- 可支援AI逐項評分
- 可支援EPA授權判斷
- 可支援ILP回饋
`;

export function fillUniversalAssessmentPrompt(input: {
  assessmentType: string;
  topic: string;
  level: string;
  title: string;
  duration: string;
  virtualHumanRole: string;
  questionCount: string | number;
  teacherNeed: string;
  mediaType: string;
  mediaDescription: string;
}) {
  return UNIVERSAL_ASSESSMENT_PROMPT_TEMPLATE
    .replaceAll("{{assessmentType}}", input.assessmentType || "OSCE")
    .replaceAll("{{topic}}", input.topic || "成人吞嚥評估")
    .replaceAll("{{level}}", input.level || "PGY")
    .replaceAll("{{title}}", input.title || "通用評核教案")
    .replaceAll("{{duration}}", input.duration || "8-10分鐘")
    .replaceAll("{{virtualHumanRole}}", input.virtualHumanRole || "AI病人")
    .replaceAll("{{questionCount}}", String(input.questionCount || 5))
    .replaceAll("{{teacherNeed}}", input.teacherNeed || "無")
    .replaceAll("{{mediaType}}", input.mediaType || "無")
    .replaceAll("{{mediaDescription}}", input.mediaDescription || "無");
}
