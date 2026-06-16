# FIXED13 Student Course Access Ready

修正學員頁一直「載入中」或掃 QR 打不開的問題。

核心修正：
1. `app/student/course/[courseId]/page.tsx`
   - 改用 `useParams()` 讀取 courseId
   - 增加錯誤訊息與重新載入按鈕
   - 不會無限停在載入中

2. `app/api/student/course/[courseId]/route.ts`
   - 相容 Next.js 15 params Promise
   - 支援 courseId 或 courseCode 查詢
   - 回傳 KV 狀態供除錯

3. 新增 `lib/persistent-store.ts`
   - 支援 Upstash KV:
     - KV_REST_API_URL
     - KV_REST_API_TOKEN
   - 建立課程時會儲存：
     - teachflow:course:{courseId}
     - teachflow:course-code:{code}
     - teachflow:case:{caseId}

4. 新增 `/api/storage-status`
   - 可檢查目前是否有偵測到 KV 環境變數

重要：
若部署在 Vercel 且要讓學生跨裝置掃 QR 進入課程，必須設定：
- KV_REST_API_URL
- KV_REST_API_TOKEN

否則 Serverless 記憶體不持久，課程可能只在建立當下的函式記憶體中存在。
