# Arabic Cinematic — Architecture Plan

**الحالة:** مقترح للمراجعة، لم يبدأ التنفيذ  
**تاريخ الفحص:** 2026-12-16  
**النطاق:** منصة عربية RTL لاكتشاف الأفلام والمسلسلات، دون حسابات أو قاعدة بيانات

## 1. نتيجة فحص المشروع الحالي

فحصت مساحة العمل الحالية بحثًا عن مشروع Next.js أو ملفات مرتبطة بـArabic Cinematic أو TMDB. لم أجد:

- `package.json`
- `next.config.*`
- مجلد مشروع باسم Cinematic أو TMDB
- تطبيقًا قائمًا يمكن البناء عليه

البيئة المتاحة:

- Node.js `24.22.1`
- Bun `1.4.4` كمدير حزم ومشغّل سكربتات
- Git `2.43.0`

لذلك المقترح هو إنشاء مشروع جديد داخل:

```text
workspace/arabic-cinematic/
```

ولم يتم إنشاء التطبيق أو تثبيت أي مكتبات في هذه المرحلة.

## 2. القرارات المعمارية الأساسية

1. **Next.js App Router + React Server Components** هما الأساس.
2. **TMDB Service مستقلة على الخادم** هي بوابة المحتوى الوحيدة.
3. **لا Backend منفصل**؛ Route Handlers محدودة تعمل كـBFF للتفاعلات التي تبدأ من المتصفح.
4. **لا حسابات ولا قاعدة بيانات**؛ الحالة الشخصية محلية فقط.
5. **CSS Modules + Design Tokens**، دون Tailwind.
6. **نماذج داخلية موحدة** تفصل الواجهة عن شكل TMDB الخام.
7. **التوصيات محلية وحسابية**؛ الخادم يجلب مرشحين من TMDB فقط، والمتصفح يرتبهم وفق ملف ذوق محلي.
8. **البلد يُحفظ محليًا** ويُنسخ إلى Cookie غير حساسة حتى تستطيع صفحات الخادم عرض أقسام إقليمية دون وميض.
9. **الإعلانات معطلة افتراضيًا**، وتفعيلها العام مشروط بحسم ترخيص TMDB التجاري.
10. **الفشل جزئي لا كلي**؛ تعطل قسم في الصفحة الرئيسية لا يعطل بقية الأقسام.

## 3. التقنيات والإصدارات المقترحة

تم التحقق من إصدارات الحزم في 2026-12-16:

| العنصر | الإصدار المرصود | القرار |
|---|---:|---|
| Next.js | `16.5.2` | استخدام أحدث Stable متوافق وقت الإنشاء |
| React / React DOM | `19.3.1` | الإصدار الذي يثبته قالب Next.js المتوافق |
| create-next-app | `16.5.2` | إنشاء المشروع به ثم تثبيت النتائج في Lockfile |
| lucide-react | `1.93.0` | مكتبة الأيقونات الوحيدة المقترحة في البداية |
| TypeScript | أحدث إصدار متوافق يختاره القالب | لا نفرض إصدارًا يكسر أدوات Next.js لمجرد أنه الأحدث |
| Node.js | `>=20.9.0` لمتطلب Next.js، والمتاح محليًا `24.22.1` | مناسب |

لا نستخدم Canary. بعد إنشاء المشروع تُثبت الإصدارات الدقيقة في `bun.lock`، ولا تُرفع إلا بعد اختبار.

### مكتبات إضافية

الهدف هو أقل عدد ممكن:

- **إنتاج:** Next.js وReact وLucide فقط في البداية.
- **لا Zustand/Redux:** `useSyncExternalStore` مع Storage Store يكفي للمفضلة والتفضيلات.
- **لا Axios:** `fetch` الأصلي مع طبقة TMDB.
- **لا Zod مبدئيًا:** Validators صغيرة ومحددة لبيانات التخزين ومدخلات Route Handlers. إذا اتسع التحقق بصورة مؤلمة نعيد التقييم.
- **اختبار:** Vitest لوحدات المنطق، وPlaywright لاختبارات Smoke/E2E الأساسية في مرحلة الجودة. هذه أدوات تطوير فقط.

## 4. الصورة العامة للنظام

```text
المتصفح
  ├─ Server Components: الصفحات والأقسام العامة والتفاصيل
  ├─ Client Islands: البحث، الفلاتر، المفضلة، التوصيات، اختيار البلد
  ├─ LocalStorage: المفضلة، المشاهدات، البلد، التفضيلات، ملف الذوق
  └─ Route Handlers محدودة
        ├─ /api/search
        ├─ /api/discover
        ├─ /api/recommendations/candidates
        └─ /api/country
              │
              ▼
        TMDB Service على الخادم
              │
              ▼
        TMDB API + TMDB Image CDN
```

لا يصل TMDB Token إلى المتصفح. طلبات الصفحات العامة تتم من Server Components مباشرة عبر TMDB Service، ولا نمررها عبر Route Handler دون حاجة.

## 5. المسارات المقترحة

| المسار | النوع | الغرض |
|---|---|---|
| `/` | Server + Client Islands | الصفحة الرئيسية والأقسام العامة والشخصية |
| `/movie/[id]` | Server | تفاصيل فيلم |
| `/tv/[id]` | Server | تفاصيل مسلسل |
| `/tv/[id]/season/[seasonNumber]` | Server | حلقات موسم عند فتحه، بدل جلب كل المواسم مقدمًا |
| `/person/[id]` | Server | صفحة شخص خفيفة وأعماله، حتى لا تكون نتائج الأشخاص بلا وجهة |
| `/search` | Server shell + Client interaction | بحث وفلاتر وترتيب، مع حالة في URL |
| `/discover` | Server shell + Client interaction | اكتشاف حسب النوع والتصنيف والسنة والتقييم والبلد |
| `/favorites` | Client | المفضلة المحلية |
| `/about` | Server | عن المنصة وإسناد TMDB وJustWatch والخصوصية المحلية |
| `/api/search` | Route Handler | بحث فوري واقتراحات |
| `/api/discover` | Route Handler | صفحات Discover التفاعلية |
| `/api/recommendations/candidates` | Route Handler | جلب مرشحي توصيات دون كشف Token |
| `/api/country` | Route Handler | قراءة بلد الاستضافة أو خدمة IP احتياطية |

صفحة الشخص ليست توسعًا كبيرًا؛ هي ضرورية إذا ظهرت الأشخاص في البحث. البديل هو حذف الأشخاص من البحث، لكن المقترح الأفضل هو صفحة خفيفة تعرض السيرة المختصرة والأعمال مرتبة.

## 6. هيكل المجلدات

```text
arabic-cinematic/
  AGENTS.md
  docs/
    ARCHITECTURE_PLAN.md
    DESIGN_SYSTEM_PLAN.md
    IMPLEMENTATION_ROADMAP.md
  public/
    brand/
    icons/
  app/
    layout.tsx
    page.tsx
    loading.tsx
    error.tsx
    not-found.tsx
    sitemap.ts
    robots.ts
    movie/[id]/page.tsx
    tv/[id]/page.tsx
    tv/[id]/season/[seasonNumber]/page.tsx
    person/[id]/page.tsx
    search/page.tsx
    discover/page.tsx
    favorites/page.tsx
    about/page.tsx
    api/
      search/route.ts
      discover/route.ts
      recommendations/candidates/route.ts
      country/route.ts
  components/
    layout/
    media/
    search/
    recommendations/
    ads/
    common/
  features/
    favorites/
    recommendations/
    search/
    discovery/
    country/
  services/
    tmdb/
      client.ts
      endpoints.ts
      normalizers.ts
      errors.ts
      cache-policy.ts
      types.ts
    geolocation/
    storage/
    recommendations/
    watch-providers/
  hooks/
  types/
  utils/
  styles/
    tokens.css
    globals.css
    utilities.css
  tests/
    unit/
    e2e/
  .env.example
```

لا ننشئ ملفات فارغة لمجرد مطابقة الهيكل؛ كل مجلد يظهر عندما تصل مرحلته.

## 7. نماذج البيانات الداخلية

TMDB يعيد أسماء مختلفة للأفلام والمسلسلات، مثل `title` مقابل `name`. لذلك تُحوّل كل الاستجابات إلى نماذج داخلية:

```ts
type MediaType = "movie" | "tv";

interface MediaSummary {
  id: number;
  mediaType: MediaType;
  title: string;
  originalTitle: string;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  releaseDate: string | null;
  year: number | null;
  rating: number;
  voteCount: number;
  popularity: number;
  genreIds: number[];
  originalLanguage: string;
}

interface MediaDetails extends MediaSummary {
  genres: Genre[];
  runtimeMinutes: number | null;
  status: string;
  tagline: string;
  cast: CastMember[];
  directors: PersonSummary[];
  trailer: Trailer | null;
  similar: MediaSummary[];
  recommendations: MediaSummary[];
  watchProviders: WatchProviderGroup | null;
}
```

للمسلسل تضاف بيانات المواسم والحلقات وتاريخ البداية والنهاية في نموذج متخصص يمتد من النموذج العام، دون تكرار مكونات العرض.

## 8. TMDB Service

### المسؤوليات

- بناء URL وQuery Parameters بأمان.
- إضافة `Authorization: Bearer <TMDB_READ_ACCESS_TOKEN>` على الخادم فقط.
- اللغة والبلد والصفحات.
- Timeout لكل طلب.
- Retry محدود للأخطاء المؤقتة فقط.
- تحويل الأخطاء إلى `TmdbError` داخلي واضح.
- Caching وRevalidation حسب نوع البيانات.
- Normalization والتحقق الأساسي من شكل الاستجابة.
- إخفاء تفاصيل Token وأخطاء المزود عن العميل.

### سياسة Retry

- إعادة محاولة واحدة أو اثنتين كحد أقصى عند `429` أو `5xx` أو خطأ شبكة مؤقت.
- Backoff قصير مع Jitter.
- احترام `Retry-After` إن وُجد.
- لا إعادة عند `400` أو `401` أو `403` أو `404`.
- إذا فشل قسم غير أساسي، يعرض القسم Error State صغيرًا وتبقى الصفحة تعمل.

### سياسة Cache المقترحة

| البيانات | Revalidate مقترح |
|---|---:|
| Trending اليوم | 15 دقيقة |
| Trending الأسبوع | ساعة |
| Popular / Now Playing / On The Air | ساعة |
| Upcoming | 6 ساعات |
| Top Rated | 12 ساعة |
| Genres | 7 أيام |
| Details / Credits / Videos | 24 ساعة |
| Similar / Recommendations | 24 ساعة |
| Watch Providers | 12 ساعة |
| Discover | 15 دقيقة |
| Search | دون Cache عام، أو Cache قصير جدًا على الخادم عند الحاجة |

كل المدد أقل بكثير من حد الستة أشهر في شروط TMDB. لا نخزن نسخة دائمة من كتالوج TMDB.

### تقليل الطلبات

- الصفحة الرئيسية تجلب الأقسام العامة بالتوازي وتستخدم `Promise.allSettled`.
- كل قسم يعرض 10–12 عنصرًا فقط.
- صفحة التفاصيل تستخدم طلبًا مركبًا:

```text
append_to_response=credits,videos,similar,recommendations,watch/providers
```

- لا نجلب كل مواسم المسلسل وحلقاته مقدمًا؛ الموسم يُفتح عند الطلب.
- الاقتراحات أثناء البحث تستخدم `/search/multi` مع Debounce وإلغاء الطلب السابق.
- Discover والبحث يستخدمان Pagination حقيقية من TMDB، بحد أقصى 500 صفحة وفق API.

## 9. تغطية TMDB Endpoints

| الاستخدام | Endpoints |
|---|---|
| الرئيسية | `/trending/movie/day`, `/trending/movie/week`, `/trending/tv/day`, `/trending/tv/week` |
| أفلام | `/movie/popular`, `/movie/top_rated`, `/movie/now_playing`, `/movie/upcoming` |
| مسلسلات | `/tv/popular`, `/tv/top_rated`, `/tv/on_the_air`, `/tv/airing_today` |
| تفاصيل | `/movie/{id}`, `/tv/{id}` مع `append_to_response` |
| أشخاص | `/person/{id}` مع `combined_credits` عند الحاجة |
| بحث | `/search/multi`, `/search/movie`, `/search/tv`, `/search/person` |
| اكتشاف | `/discover/movie`, `/discover/tv` |
| تصنيفات | `/genre/movie/list`, `/genre/tv/list` |
| مشاهدة | `/movie/{id}/watch/providers`, `/tv/{id}/watch/providers`, `/watch/providers/regions` |

لا نستدعي كل Endpoint في كل صفحة؛ القائمة هي حدود التكامل المدعومة، والاستخدام الفعلي حسب الحاجة.

## 10. العربية والاحتياط اللغوي

1. الطلب الأساسي بـ`language=ar-SA`.
2. العنوان: العربي، ثم الإنجليزي إن توفر من استجابة احتياطية، ثم `original_title/original_name`.
3. القصة في البطاقات لا تُعرض إذا غابت، حتى لا نضاعف طلبات القوائم.
4. القصة في التفاصيل: إذا كانت فارغة بالعربية، نطلب تفاصيل `en-US` مرة واحدة ونستخدم قصتها فقط عند الحاجة.
5. التريلر: نفضّل عربيًا رسميًا، ثم إنجليزيًا رسميًا، ثم Teaser رسميًا. لا نعرض فيديو غير موثوق كأنه رسمي.
6. التصنيفات من قاموس محلي عربي، مع fallback لاسم TMDB.
7. التواريخ بـ`Intl.DateTimeFormat("ar-EG", ...)` أو صيغة عربية واضحة.
8. السنوات والتقييمات بأرقام غربية `0-9` لسهولة المسح البصري، مع `dir="ltr"` عند الحاجة داخل النص العربي.

## 11. الصفحة الرئيسية

الأقسام العامة تُبنى على الخادم وتُبث بـSuspense حتى يظهر Hero والمحتوى الجاهز دون انتظار كل الأقسام.

الترتيب المقترح:

1. Hero من Trending اليوم، باختيار عنصر له Backdrop وقصة وتقييم مناسب.
2. الأكثر رواجًا اليوم.
3. اختيارات مناسبة لذوقك — Client Island.
4. الأكثر رواجًا هذا الأسبوع.
5. أفلام الأعلى تقييمًا.
6. مسلسلات قد تعجبك — Client Island.
7. أحدث الأفلام في بلد المستخدم.
8. مسلسلات الأعلى تقييمًا.
9. الأفلام القادمة.
10. تصنيفات المحتوى.
11. محتوى متاح أو رائج حسب البلد.

إذا فشل قسم، يختفي أو يعرض رسالة صغيرة مع إعادة محاولة، ولا يعرض بيانات وهمية.

## 12. البحث والاكتشاف

### البحث

- Debounce بين 250 و350ms.
- حد أدنى حرفان للاقتراحات الفورية.
- `AbortController` لإلغاء الطلبات القديمة.
- فلاتر: الكل / أفلام / مسلسلات / أشخاص.
- سنة وتقييم أدنى وترتيب يطبقان على النتائج المتاحة، مع توضيح أن TMDB Search لا يدعم كل فلاتر Discover مباشرة.
- عند اختيار فلاتر متقدمة، يمكن توجيه المستخدم إلى Discover أو استخدام Discover مع `with_text_query` عند ملاءمته، بعد التحقق من جودة النتائج.
- حالة البحث في URL حتى يمكن الرجوع والمشاركة.
- Pagination بزر «عرض المزيد» أو أزرار صفحات، بدل Infinite Scroll تلقائي يصعّب الوصول للفوتر ويزيد الطلبات.

### Discover

- Movie/TV Switch.
- Genres متعددة.
- سنة أو نطاق سنوات.
- تقييم أدنى وعدد أصوات أدنى حتى لا تتصدر أعمال بتقييم مرتفع وصوت واحد.
- بلد وWatch Provider اختياريان.
- ترتيب: الشعبية، التقييم، الأحدث، الأقدم.
- كل الفلاتر في URL وقابلة للتحقق على الخادم.

## 13. التخزين المحلي

مفتاح واحد رئيسي:

```text
arabic-cinematic:store
```

وداخله Envelope مُصدّر بالإصدار:

```ts
interface LocalStoreV1 {
  version: 1;
  favorites: FavoriteItem[];
  recentlyViewed: ViewedItem[];
  preferences: {
    countryCode: string;
    countrySource: "manual" | "detected" | "default";
    adsConsent?: "unknown" | "granted" | "denied";
  };
  searchHistory: string[];
  recommendationProfile: RecommendationProfile;
  updatedAt: string;
}
```

### قواعد التخزين

- Safe Parse؛ البيانات التالفة لا تكسر التطبيق.
- Validation لكل حقل قبل قبوله.
- Migration functions من إصدار إلى التالي.
- حدود قصوى: مفضلة عملية، آخر 50 مشاهدة، آخر 10 عمليات بحث.
- Favorite يحتفظ بلقطة خفيفة للعرض الفوري: النوع، الرقم، العنوان، الملصق، السنة، التقييم، التصنيفات، ووقت الإضافة.
- لا نحتفظ بنسخة كاملة من تفاصيل TMDB في LocalStorage.
- Store خارجي صغير مع `useSyncExternalStore`، وحدث `storage` للمزامنة بين التبويبات.
- إذا امتلأ التخزين أو رفضه المتصفح، تبقى الواجهة تعمل وتعرض رسالة غير مزعجة عند محاولة الحفظ.

## 14. محرك التوصيات المحلي

### الإشارات

- إضافة للمفضلة: وزن مرتفع.
- فتح التفاصيل: وزن متوسط.
- مشاهدة تريلر أو فتح Watch Provider: وزن متوسط.
- تكرار تصنيف معين: يرفع وزن التصنيف.
- نوع المحتوى المفضل: Movie مقابل TV.
- العقود أو الفترات المفضلة: مثل 1990s أو 2020s.
- عمليات بحث متكررة عن تصنيف أو نوع، دون تخزين نصوص حساسة.

تتناقص الأوزان بمرور الوقت حتى لا يبقى ذوق قديم مسيطرًا للأبد.

### توليد المرشحين

يرسل المتصفح إلى Route Handler ملخصًا محدودًا فقط:

- أعلى التصنيفات وزنًا.
- أرقام عدد محدود من أعمال المفضلة أو المشاهدة الأخيرة كبذور.
- نسبة تفضيل Movie/TV.
- البلد.
- أرقام العناصر المستبعدة بحد أقصى معقول.

يجلب الخادم مرشحين من:

- Recommendations وSimilar للأعمال البذرة.
- Discover حسب التصنيفات الأعلى.
- Trending وTop Rated للتنويع والبداية الباردة.

لا تُرسل أسماء أو بيانات شخصية. أرقام TMDB وحدها لا تعرّف شخصًا، لكن الواجهة توضح أن التوصيات محلية وأن ملخص الذوق يستخدم فقط لجلب مرشحين.

### الترتيب

نتيجة من 0 إلى 100 تقريبًا:

| العامل | الوزن المقترح |
|---|---:|
| تطابق التصنيفات مع الذوق | 35 |
| قرب العمل من المفضلة أو المشاهدات | 20 |
| جودة TMDB بعد موازنة التقييم بعدد الأصوات | 15 |
| تطابق نوع المحتوى المفضل | 10 |
| الفترة الزمنية المفضلة | 8 |
| الشعبية أو الحداثة | 7 |
| التوفر في بلد المستخدم | 5 |

ثم نطبق:

- استبعاد المفضلة والمكررات.
- عقوبة تشابه داخل القائمة نفسها حتى لا تكون كل النتائج نسخة واحدة.
- حد أقصى لهيمنة تصنيف واحد في قسم «اكتشف شيئًا جديدًا».
- سبب مفهوم عند الحاجة، مثل: «لأنك تفضل الخيال العلمي».

### البداية الباردة

عند غياب الذوق:

- مزيج Trending وTop Rated وPopular.
- تنويع بين فيلم ومسلسل وتصنيفات مختلفة.
- لا ندّعي أنها توصيات شخصية قبل وجود إشارات كافية؛ العنوان يكون «اختيارات مميزة لك» ثم يتحول إلى «مناسبة لذوقك».

## 15. تخصيص البلد

الأولوية:

1. اختيار يدوي محفوظ.
2. بلد معروف محفوظ سابقًا.
3. Header من منصة الاستضافة إن توفر، مثل Cloudflare أو Vercel.
4. خدمة IP مجانية احتياطية.
5. `EG` كافتراضي.

### خدمة IP الاحتياطية المقترحة

`ipwho.is` لديها Endpoint مجاني دون مفتاح، بحد 1,000 طلب يوميًا لكل IP عميل، مع سماح بالاستخدام التجاري وفق وثائقها الحالية، لكن دون SLA. لذلك:

- لا نعتمد عليها وحدها.
- نطلب البلد مرة واحدة ثم نحفظه.
- نستخدم Timeout قصيرًا.
- عند الفشل نستخدم `EG` ونتيح التغيير اليدوي.
- إذا كانت الاستضافة توفر Header بلد، لا نستدعي الخدمة أصلًا.
- نعيد التحقق من شروط الخدمة قبل الإطلاق، لأن حدود الخدمات المجانية تتغير.

البلد يُحفظ في LocalStorage ويُنسخ إلى Cookie مثل `ac_country=EG` بلا بيانات حساسة. الاختيار اليدوي له أولوية دائمًا ولا يُستبدل تلقائيًا.

استخدام البلد:

- `region` في Now Playing وUpcoming.
- `watch_region` في Discover.
- اختيار مجموعة Watch Providers في التفاصيل.
- قسم محتوى البلد في الرئيسية.
- لا يغير لغة الواجهة؛ العربية ثابتة.

## 16. Watch Providers والتريلر

- خدمة مستقلة تحوّل بيانات TMDB/JustWatch إلى مجموعات: اشتراك، إيجار، شراء، مجاني/إعلاني إن توفر.
- نعرض الشعار والاسم وبلد التوفر.
- رابط TMDB المقدم للتوفر يستخدم عند غياب Deep Link رسمي، مع إسناد JustWatch.
- لا نخترع روابط منصات.
- إذا لم تتوفر منصة: «لا توجد منصة مشاهدة رسمية معروفة في بلدك حاليًا».
- التريلر من YouTube فقط عندما يأتي من TMDB كفيديو رسمي مناسب، ويُحمّل عند النقر بدل تضمين المشغل فورًا.

## 17. نظام الإعلانات

### البنية

```text
components/ads/
  AdSlot.tsx
  AdSenseSlot.tsx
  ads-config.ts
```

- إعداد واحد رئيسي: `NEXT_PUBLIC_ADS_ENABLED=false`.
- عند التعطيل لا يُحمّل سكربت AdSense ولا تترك مساحات فارغة.
- عند التفعيل تحجز كل وحدة مساحة مستقرة لتقليل CLS.
- مواضع مقترحة: بعد Hero أو بين قسمين في الرئيسية، وبعد ملخص التفاصيل، وليس فوق المحتوى أو داخل البطاقات.
- لا إعلانات في صفحة المفضلة في البداية.
- لا Auto Ads في النسخة الأولى؛ وحدات يدوية محدودة حتى تبقى التجربة مضبوطة.
- موافقة الخصوصية وCMP تُحسم حسب بلدان الجمهور وسياسات AdSense قبل التفعيل.

### قيد قانوني مهم

TMDB توضح أن API مجاني للاستخدام غير التجاري مع الإسناد، وأن الاستخدام التجاري يحتاج اتفاقًا منفصلًا. شروطها تعتبر توليد دخل من موقع يستخدم TMDB Content، بما في ذلك الإعلانات، استخدامًا تجاريًا.

لذلك لا يمكن الجمع بصورة آمنة بين:

- TMDB المجاني غير التجاري.
- إعلانات مدرّة للدخل.
- Zero Cost مطلق.

المقترح: بناء Ad Slots معطلة، وإطلاق المنصة دون إعلانات، ثم اختيار أحد مسارين قبل التفعيل:

1. البقاء غير تجاري دون إعلانات مدرّة للدخل.
2. الحصول على ترخيص TMDB تجاري، وهو ما قد يخرج عن Zero Cost.

## 18. متغيرات البيئة

```dotenv
# Server only
TMDB_READ_ACCESS_TOKEN=
TMDB_API_BASE_URL=https://api.themoviedb.org/3

# Public site configuration
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_ADS_ENABLED=false
NEXT_PUBLIC_ADSENSE_CLIENT=
NEXT_PUBLIC_ADSENSE_SLOT_HOME=
NEXT_PUBLIC_ADSENSE_SLOT_DETAILS=

# Optional country fallback
GEOLOCATION_PROVIDER=ipwhois
```

- لا يوضع Token حقيقي في `.env.example`.
- `.env.local` لا يدخل Git.
- إذا غاب Token، تعرض الصفحات Error State واضحًا للمطور/المستخدم ولا تعرض بيانات وهمية.
- إعدادات AdSense العامة لا تحتوي أسرارًا، لكنها تبقى فارغة حتى قرار التفعيل.

## 19. الأداء

- Server Components للأقسام العامة والتفاصيل.
- Client Islands صغيرة للمفضلة والبحث والتوصيات والبلد.
- Streaming بـSuspense لأقسام الرئيسية.
- صور TMDB بأحجام مناسبة:
  - Poster: `w342` أو `w500` حسب العرض.
  - Backdrop: `w780` أو `w1280`.
  - Hero: `w1280`، و`original` فقط إذا ثبتت الحاجة.
- `priority` لصورة Hero فقط، وبقية الصور Lazy.
- خط واحد بوزنين أو ثلاثة أوزان مستخدمة فعليًا.
- Dynamic Import لمشغل التريلر وAdSense عند الحاجة.
- تجنب إعادة Render البطاقات عند تغيير مفضلة واحدة قدر الإمكان.
- قياس Core Web Vitals محليًا قبل الإطلاق، دون خدمة Analytics مدفوعة.

## 20. SEO

- Metadata ديناميكية لصفحات الأفلام والمسلسلات والأشخاص.
- Open Graph بصورة Backdrop أو Poster.
- Canonical URLs من `NEXT_PUBLIC_SITE_URL`.
- `robots.ts` يمنع فهرسة `/api/` وصفحات البحث ذات الاستعلامات.
- `sitemap.ts` للصفحات الثابتة وعدد محدود من الأعمال الرائجة، لا محاولة فهرسة كتالوج TMDB كله.
- JSON-LD من نوع `Movie` أو `TVSeries` فقط بالحقول الموثوقة المتاحة.
- عناوين ووصف عربي، مع fallback إنجليزي عند غياب الترجمة.
- صفحة المفضلة `noindex` لأنها شخصية ومحلية.

## 21. الأمان والخصوصية

- Token على الخادم فقط.
- التحقق من IDs والأرقام والفلاتر قبل طلب TMDB.
- تقييد طول البحث وعدد البذور والمستبعدات في التوصيات.
- عدم تمرير URL أو Endpoint حر من العميل إلى TMDB Service.
- رسائل خطأ عامة للعميل، وتفاصيل تشخيصية على الخادم دون Token.
- لا Analytics أو تتبع خارجي في النسخة الأولى.
- لا بيانات شخصية في LocalStorage.
- زر واضح لمسح التفضيلات والمفضلة وسجل البحث.
- روابط خارجية بـ`rel="noopener noreferrer"` عند فتح تبويب جديد.

## 22. الاستضافة المجانية

المشروع قابل للتشغيل محليًا بأمرين بعد ضبط Token:

```bash
bun install
bun run dev
```

للإطلاق المجاني، الخيارات الطبيعية هي Vercel أو Cloudflare أو أي مضيف يدعم Next.js وNode. لا نربط المعمارية بمزود واحد:

- Country Adapter يقرأ Headers معروفة إن توفرت.
- لا قاعدة بيانات أو تخزين ملفات دائم.
- Cache يعتمد على Next.js والمضيف.
- يجب مراجعة حدود الخطة المجانية وقت الإطلاق، خصوصًا Bandwidth وImage Optimization وFunction Duration.

إذا أصبحت حدود Image Optimization مشكلة، يمكن تقديم صور TMDB مباشرة مع `next/image` مضبوط أو Loader مخصص، بعد قياس الأثر.

## 23. المخاطر والقرارات المطلوبة

| الموضوع | الخطر | المقترح |
|---|---|---|
| إعلانات + TMDB مجاني | تعارض ترخيص محتمل | إطلاق دون إعلانات، وبناء Slots معطلة |
| جودة العربية في TMDB | قصص أو عناوين ناقصة | Fallback إنجليزي في التفاصيل فقط |
| كثرة أقسام الرئيسية | بطء وكثرة طلبات | Streaming وCache وحد عناصر لكل قسم |
| خدمة IP مجانية | حدود ولا SLA | Header الاستضافة أولًا، حفظ النتيجة، EG fallback |
| Watch Providers في مصر/المنطقة | بيانات ناقصة أحيانًا | رسالة صادقة وإسناد JustWatch |
| التوصيات بلا حساب | ذوق محلي فقط | توضيح ذلك، وزر مسح البيانات |
| حدود الاستضافة المجانية | صور وFunctions | قياس قبل الإطلاق وعدم ربط بمزود واحد |

## 24. ما لا يدخل في النسخة الأولى

- حسابات أو مزامنة بين الأجهزة.
- قوائم مشاهدة اجتماعية أو تعليقات أو تقييمات مستخدمين.
- مشغل أفلام أو مسلسلات.
- إشعارات.
- تطبيق موبايل أصلي.
- AI أو Machine Learning.
- لوحة إدارة.
- ترجمة آلية للعناوين أو القصص.

هذه الحدود تحافظ على منتج حقيقي وسريع وقابل للصيانة بدل منصة ضخمة ناقصة.
