# كادر — KADR

منصة عربية RTL لاكتشاف الأفلام والمسلسلات باستخدام TMDB، دون حسابات مستخدمين أو قاعدة بيانات.

## الحالة الحالية

المرحلة 3: صفحات تفاصيل الأفلام والمسلسلات والأشخاص والمواسم، مع التريلر والممثلين وWatch Providers لمصر. تحتاج إضافة TMDB Read Access Token في `.env.local` لعرض البيانات الحية.

الخطة الكاملة موجودة في:

- `docs/ARCHITECTURE_PLAN.md`
- `docs/DESIGN_SYSTEM_PLAN.md`
- `docs/IMPLEMENTATION_ROADMAP.md`

## التشغيل محليًا

```bash
bun install
bun run dev
```

ثم افتح `http://localhost:3000`.

## الفحوصات

```bash
bun run test
bun run lint
bun run typecheck
bun run build
```

## متغيرات البيئة

انسخ `.env.example` إلى `.env.local`، وضع TMDB Read Access Token في `TMDB_READ_ACCESS_TOKEN`، ثم أعد تشغيل `bun run dev`.

لا تضع Token في أي متغير يبدأ بـ`NEXT_PUBLIC_`، ولا ترسله في المحادثات أو تضعه في Git.

## قواعد المشروع

راجع `AGENTS.md` قبل أي تعديل. أهم القواعد:

- لا Tailwind CSS.
- لا Mock Data في الإنتاج.
- لا أزرار أو روابط لا تعمل.
- لا خدمات مدفوعة إجبارية.
- الإعلانات معطلة افتراضيًا حتى حسم ترخيص TMDB التجاري.
