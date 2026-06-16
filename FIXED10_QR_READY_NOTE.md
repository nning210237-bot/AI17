# FIXED10 QR Ready

新增：
1. `components/CourseQRCode.tsx`
2. 建立課程後直接顯示：
   - 課程代碼
   - 學員加入連結
   - QR Code
   - 複製課程代碼＋連結
   - 下載QR Code
   - 開啟學員練習頁
3. 課程庫 `/courses` 也會顯示每一門課的 QR Code。
4. 學員掃 QR Code 後會進入：
   `/student/course/[courseId]`
