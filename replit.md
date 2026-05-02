# نداء-غرام — مساعد تليجرام الرقمي الذكي

## نظرة عامة
تطبيق ويب متكامل يعمل كـ Digital Twin على تليجرام — يرد على الرسائل بلهجتك وأسلوبك الشخصي.

## المكدس التقني
- **Frontend**: React + Vite + Wouter + TanStack Query + shadcn/ui + Tailwind CSS
- **Backend**: Express 5 + TypeScript
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod + drizzle-zod
- **API codegen**: Orval (OpenAPI spec → React Query hooks + Zod schemas)
- **Auth**: بدون تسجيل دخول — تطبيق أحادي المستخدم (userId=1 ثابت)

## البنية
```
artifacts/
  nidaa-gram/          ← واجهة React (port 20232, path /)
  api-server/          ← Express API (port 8080, path /api)
lib/
  api-client-react/    ← Generated React Query hooks
  api-zod/             ← Generated Zod schemas
  db/                  ← Drizzle ORM schema + migrations
  api-spec/            ← OpenAPI spec (source of truth)
```

## الصفحات
- `/dashboard` — لوحة القيادة + بطاقة ربط تليجرام + إيقاف طوارئ
- `/profile` — إعداد الشخصية الرقمية (لهجة، نبرة، قواعد)
- `/contacts` — إدارة جهات الاتصال
- `/contacts/:id` — تفاصيل وتعديل جهة اتصال
- `/logs` — سجل ردود المساعد
- `/daily-update` — حالة اليوم
- `/settings` — إعدادات المساعد (رد تلقائي، إشعارات، ذاكرة)

## ملاحظات مهمة
- **No Auth**: authMiddleware دائماً يضع userId=1 (بدون JWT)
- **Demo user**: email `demo@nidaa.app`, userId=1
- **api-zod/src/index.ts**: يجب أن يحتوي فقط `export * from "./generated/api"` — orval يعيد كتابته عند codegen
- **lib/api-client-react/package.json**: يصدّر `"./src/custom-fetch"` بشكل صريح

## أوامر مهمة
- `pnpm --filter @workspace/api-spec run codegen` — إعادة توليد hooks و schemas
- `pnpm --filter @workspace/db run push` — تطبيق تغييرات DB schema
- `pnpm run typecheck` — فحص TypeScript شامل
