import { KeyRound } from "lucide-react";
import { Suspense } from "react";
import { ErrorState } from "@/components/common/ErrorState";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { PersonalSections } from "@/components/library/PersonalSections";
import { GenreTiles } from "@/components/media/GenreTiles";
import { HomeHero } from "@/components/media/HomeHero";
import { MediaSection } from "@/components/media/MediaSection";
import { MediaSectionSkeleton } from "@/components/media/MediaSectionSkeleton";
import {
  getEgyptClassics,
  getEgyptFamousMovies,
  getEgyptFamousTv,
  getEgyptianFamousMovies,
  getHeroMedia,
  getMovieList,
  getWorldFamousMovies,
  isTmdbConfigured,
} from "@/services/tmdb/api";
import styles from "./page.module.css";

function TmdbSetupState() {
  return (
    <section className={`page-container ${styles.setup}`}>
      <div className={styles.setupMark} aria-hidden="true">
        <BrandLogo size={72} />
      </div>
      <p className={styles.eyebrow}>كادر جاهز للانطلاق</p>
      <h1>أضف مفتاح مصدر البيانات لعرض الأفلام والمسلسلات</h1>
      <p>
        أنشئ ملف <code dir="ltr">.env.local</code> في جذر المشروع، ثم ضع فيه Read Access Token الخاص بك.
        لا ترسل التوكن في المحادثة ولا تضعه في أي متغير يبدأ بـ<code dir="ltr">NEXT_PUBLIC_</code>.
      </p>
      <pre dir="ltr">
        <code>TMDB_READ_ACCESS_TOKEN=your_token_here</code>
      </pre>
      <p className={styles.setupNote}>
        <KeyRound size={18} aria-hidden="true" />
        بعد الحفظ أعد تشغيل <code dir="ltr">bun run dev</code> وستظهر الصفحة الرئيسية الحقيقية.
      </p>
    </section>
  );
}

async function HeroSection() {
  let hero: Awaited<ReturnType<typeof getHeroMedia>> = null;
  let failed = false;

  try {
    hero = await getHeroMedia();
  } catch {
    failed = true;
  }

  if (hero) return <HomeHero media={hero} />;

  return (
    <section className={`page-container ${styles.heroError}`}>
      <ErrorState
        title={failed ? "تعذر تحميل العمل المميز" : "لا يوجد عمل مميز الآن"}
        description={
          failed
            ? "تحقق من مفتاح مصدر البيانات واتصالك، ثم أعد تحميل الصفحة."
            : "لم يرجع مصدر البيانات عملًا مناسبًا للواجهة الرئيسية."
        }
      />
    </section>
  );
}

export default function Home() {
  if (!isTmdbConfigured()) {
    return <TmdbSetupState />;
  }

  return (
    <div id="top">
      <Suspense fallback={<MediaSectionSkeleton variant="backdrop" />}>
        <HeroSection />
      </Suspense>

      <PersonalSections />

      <Suspense fallback={<MediaSectionSkeleton />}>
        <MediaSection
          id="famous-in-egypt"
          eyebrow="مصر"
          title="الأفلام المشهورة في مصر"
          description="أعمال معروفة ومتاحة للمشاهدة في مصر، جديدة وقديمة، من غير عناوين غريبة."
          href="/discover?type=movie&sort=popularity&rating=7"
          variant="ranked"
          load={getEgyptFamousMovies}
        />
      </Suspense>

      <Suspense fallback={<MediaSectionSkeleton />}>
        <MediaSection
          id="egyptian-famous"
          eyebrow="سينما مصرية"
          title="أفلام مصرية مشهورة"
          description="أشهر الأفلام المصرية عبر السنين، من الكلاسيكيات لحد النهاردة."
          href="/discover?type=movie&sort=popularity&language=ar&country=EG"
          load={getEgyptianFamousMovies}
        />
      </Suspense>

      <Suspense fallback={<MediaSectionSkeleton variant="backdrop" />}>
        <MediaSection
          id="egypt-classics"
          eyebrow="كلاسيكيات"
          title="أفلام قديمة كلنا عارفينها"
          description="أعمال خالدة قبل 2010 ولسه متاحة في مصر."
          href="/discover?type=movie&sort=popularity&yearTo=2010&rating=7"
          variant="backdrop"
          load={getEgyptClassics}
        />
      </Suspense>

      <Suspense fallback={<MediaSectionSkeleton variant="backdrop" />}>
        <MediaSection
          id="famous-tv-egypt"
          eyebrow="مسلسلات"
          title="مسلسلات مشهورة في مصر"
          description="مسلسلات معروفة ومتاحة للمشاهدة في مصر."
          href="/discover?type=tv&sort=popularity&rating=7"
          variant="backdrop"
          load={getEgyptFamousTv}
        />
      </Suspense>

      <Suspense fallback={<MediaSectionSkeleton />}>
        <MediaSection
          id="world-famous"
          eyebrow="الأعلى تقييمًا"
          title="أشهر أفلام العالم"
          description="أعمال بتقييمات وعدد أصوات ضخم، يعني معروفة فعلًا مش مجرد رائجة النهاردة."
          href="/discover?type=movie&sort=rating&rating=8"
          load={getWorldFamousMovies}
        />
      </Suspense>

      <Suspense fallback={<MediaSectionSkeleton />}>
        <MediaSection
          id="now-playing-eg"
          eyebrow="سينما"
          title="يعرض الآن في مصر"
          description="أحدث الأفلام المعروضة وفق منطقة مصر."
          href="/discover?type=movie&sort=newest"
          load={() => getMovieList("now_playing", "EG")}
        />
      </Suspense>

      <Suspense fallback={<MediaSectionSkeleton variant="backdrop" />}>
        <MediaSection
          id="upcoming-eg"
          eyebrow="قريبًا"
          title="أفلام قادمة"
          description="إصدارات قريبة وفق منطقة مصر."
          href="/discover?type=movie&sort=newest"
          variant="backdrop"
          load={() => getMovieList("upcoming", "EG")}
        />
      </Suspense>

      <Suspense fallback={<MediaSectionSkeleton />}>
        <GenreTiles />
      </Suspense>
    </div>
  );
}
