# FIXED9 Build Ready

修正 Vercel / Next.js 15 build error：

錯誤：
`Type 'typeof import(.../app/api/student/course/[courseId]/route)' does not satisfy the constraint...`

修正：
1. `app/api/student/course/[courseId]/route.ts`
   - 將第二參數型別改為 `context: any`
   - 避免 Next.js 14/15 動態路由型別差異造成 build fail

2. `app/student/course/[courseId]/page.tsx`
   - 將 props 型別改為 any
   - 避免 Next.js 15 PageProps params Promise 型別錯誤

此版本請完整覆蓋 GitHub 後重新 Deploy。
