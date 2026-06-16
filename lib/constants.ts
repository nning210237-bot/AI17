export const TOPICS = [
  "成人嗓音評估","成人嗓音治療","兒童構音評估","兒童構音治療",
  "兒童語言評估","兒童語言治療","成人語言評估","成人語言治療",
  "成人言語評估","成人言語治療","成人吞嚥評估","成人吞嚥治療",
  "兒童吞嚥評估","兒童吞嚥治療",
] as const;
export const LEVELS = ["UGY", "PGY"] as const;
export const ASSESSMENT_MODES = ["知識測驗","OSCE","DOPS","CbD","Mini-CEX","ad-hoc EPA","AI病人對話"] as const;
export const AI_ROLES = ["AI病人", "AI家屬", "AI考官", "AI教師", "AI評分官"] as const;
export const VOICE_OPTIONS = [{ value: "female", label: "女聲" }, { value: "male", label: "男聲" }] as const;
export const QUESTION_TYPES = [
  { value: "dialogue", label: "情境對話題" },
  { value: "short", label: "簡答題" },
  { value: "single", label: "單選題" },
] as const;
export const QUESTION_COUNTS = [3, 5, 8, 10] as const;
export const MEDIA_TYPES = ["圖片","VFSS影像","FEES影像","嗓音音檔","構音錄音","語言樣本","影片","其他教材"] as const;
export const PROMPT_CATEGORIES = ["OSCE","DOPS","CbD","Mini-CEX","ad-hoc EPA","筆試","ILP","CCC","AI病人","AI家屬","AI考官"] as const;
