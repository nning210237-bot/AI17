# FIXED8 Course Ready

重構：
1. 刪除左側 Virti OSCE 選項。
2. 新增 `/course-builder` 建立課程。
3. 通用評核模板生成後，會直接轉成：
   - Published Case
   - Course
   - Course Code
   - Student Practice URL
4. 新增 `/student/course/[courseId]` 學員練習頁。
5. 學員看到的案例與題目直接來自同一份 published case，避免教師草稿與學員題目不同步。
6. 支援評核類型：
   - OSCE
   - DOPS
   - CbD
   - Mini-CEX
   - ad-hoc EPA
   - 知識測驗
   - AI病人對話
