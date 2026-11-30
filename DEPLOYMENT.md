# دليل نشر متجر عطور نجد (Cloud Deployment Guide)

تم تجهيز المشروع بالكامل للنشر السحابي (الخيار الثاني).

---

## 1. رفع المشروع على حسابك في GitHub

1. افتح [GitHub.com](https://github.com) وسجل الدخول، ثم اضغط على **New Repository**.
2. سمّ المستودع مثلاً: `atour-najd` واجعله **Private** أو **Public** (بدون إضافة README لأننا أنشأناه بالفعل).
3. في جهازك، افتح PowerShell ونفذ الأوامر التالية لرفع المشروع:

```powershell
cd "d:\مشروع نجد\najd\najd"
git branch -M main
git remote add origin https://github.com/USERNAME/atour-najd.git
git push -u origin main
```
*(استبدل `USERNAME` باسم حسابك في GitHub)*

---

## 2. نشر الخادم الخلفي وقاعدة البيانات (Backend & Database)

### الخيار الأسهل: MonsterASP.net (مخصص لـ .NET و SQL Server)
1. سجل في [MonsterASP.net](https://www.monsterasp.net/) (يقدم تجربة مجانية).
2. أنشئ موقع جديد واطلب إنشاء **MS SQL Database**.
3. احصل على نص الاتصال `Connection String`.
4. ارفع ملفات النشر عبر **Web Deploy** أو **FTP** أو GitHub.

### أو الخيار البديل: Render.com (عبر Dockerfile الجاهز)
1. سجل في [Render.com](https://render.com).
2. أنشئ **Web Service** واربطه بمستودع GitHub الخاص بك.
3. حدد مسار الـ Root Directory إلى: `backend`.
4. اختر بيئة التشغيل: `Docker` (حيث قمنا بإنشاء ملف `Dockerfile` تلقائياً).
5. في قسم **Environment Variables**، أضف:
   - `ConnectionStrings__DefaultConnection`: نص اتصال قاعدة بيانات SQL Server الخاصة بك.
6. اضغط **Create Web Service**، وستحصل على رابط الباك إند: `https://your-backend.onrender.com`.

---

## 3. نشر المتجر والواجهة الأمامية (Frontend) مجاناً على Vercel

1. افتح [Vercel.com](https://vercel.com) وسجل الدخول بحساب GitHub الخاص بك.
2. اضغط على **Add New Project** واختر مستودع `atour-najd`.
3. في إعدادات المشروع:
   - **Root Directory**: اضغط `Edit` واختر مجلد `frontend`.
   - **Framework Preset**: سيختاره تلقائياً `Vite`.
4. في قسم **Environment Variables**، أضف المتغير التالي:
   - الاسم: `VITE_API_URL`
   - القيمة: رابط الباك إند الخاص بك (مثلاً: `https://your-backend.onrender.com` أو رابط MonsterASP).
5. اضغط **Deploy**.

خلال دقيقة واحدة سيكون متجرك متاحاً أونلاين على رابط مباشر مثل:
`https://atour-najd.vercel.app`

---

## ملفات الدعم الجاهزة المضافة في المشروع:
- [vercel.json](file:///d:/مشروع%20نجد/najd/najd/frontend/vercel.json): لضمان عمل جميع المسارات والروابط الداخلية (SPA Rewrites) بدون أخطاء 404.
- [Dockerfile](file:///d:/مشروع%20نجد/najd/najd/backend/Dockerfile): لنشر الباك إند كحاوية سحابية Docker جاهزة على أي منصة سحابية.
- [.gitignore](file:///d:/مشروع%20نجد/najd/najd/.gitignore): لاستبعاد الملفات المؤقتة وحماية معلوماتك.
- [api.ts](file:///d:/مشروع%20نجد/najd/najd/frontend/src/services/api.ts): يدعم قراءة رابط السيرفر السحابي تلقائياً عبر `VITE_API_URL`.
