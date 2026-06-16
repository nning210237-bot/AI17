# FIXED11 Topic-Aware Engine

修正核心問題：
1. 課程名稱、主題、評核類型必須一致驅動案例內容。
2. 不再使用固定「72歲中風吞嚥」fallback。
3. 新增 `lib/topic-aware-engine.ts`：
   - 兒童語言 → 兒童語言個案、AI家屬、語言評估題目
   - 兒童構音 → 兒童構音個案、AI家屬、構音題目
   - 成人嗓音 → 成人嗓音個案、AI病人、嗓音題目
   - 成人語言/言語 → 中風後語言/言語個案
   - 成人/兒童吞嚥 → 吞嚥個案
4. `/api/course-builder/generate` 改為 Topic-Aware Engine 優先。
5. OpenAI 僅做 enrich，不再決定學生端題目來源，避免教師端/學生端不一致。
6. 建立課程頁會依主題與評核類型自動建議AI角色。
