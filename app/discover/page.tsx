import { ChevronLeft, ChevronRight, RotateCcw, SlidersHorizontal } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { MediaCard } from "@/components/media/MediaCard";
import {
  discoverMedia,
  getGenres,
  getWatchProviders,
  isTmdbConfigured,
  type DiscoverSort,
} from "@/services/tmdb/api";
import type { MediaType } from "@/types/media";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "اكتشف",
  description: "اكتشف أفلامًا ومسلسلات مشهورة حسب التصنيف والسنة والتقييم واللغة والبلد ومنصة المشاهدة في مصر.",
  alternates: { canonical: "/discover" },
  robots: { index: true, follow: true },
};

interface DiscoverFilters {
  type: MediaType;
  sort: DiscoverSort;
  genre?: number;
  yearFrom?: number;
  yearTo?: number;
  rating?: number;
  language?: string;
  country?: string;
  provider?: number;
  runtime?: number;
  page: number;
}

const LANGUAGES = [
  { value: "ar", label: "العربية" },
  { value: "en", label: "الإنجليزية" },
  { value: "fr", label: "الفرنسية" },
  { value: "es", label: "الإسبانية" },
  { value: "de", label: "الألمانية" },
  { value: "it", label: "الإيطالية" },
  { value: "tr", label: "التركية" },
  { value: "hi", label: "الهندية" },
  { value: "ko", label: "الكورية" },
  { value: "ja", label: "اليابانية" },
];

const COUNTRIES = [
  { value: "EG", label: "مصر" },
  { value: "SA", label: "السعودية" },
  { value: "AE", label: "الإمارات" },
  { value: "MA", label: "المغرب" },
  { value: "LB", label: "لبنان" },
  { value: "US", label: "أمريكا" },
  { value: "GB", label: "بريطانيا" },
  { value: "FR", label: "فرنسا" },
  { value: "IN", label: "الهند" },
  { value: "KR", label: "كوريا الجنوبية" },
  { value: "JP", label: "اليابان" },
  { value: "TR", label: "تركيا" },
];

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parsePositiveInt(value: string | undefined, max = 100000): number | undefined {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isFinite(parsed) && parsed > 0 && parsed <= max ? parsed : undefined;
}

function discoverHref(filters: DiscoverFilters, overrides: Partial<DiscoverFilters> = {}): string {
  const next = { ...filters, ...overrides };
  const params = new URLSearchParams({ type: next.type, sort: next.sort });
  if (next.genre) params.set("genre", String(next.genre));
  if (next.yearFrom) params.set("yearFrom", String(next.yearFrom));
  if (next.yearTo) params.set("yearTo", String(next.yearTo));
  if (next.rating) params.set("rating", String(next.rating));
  if (next.language) params.set("language", next.language);
  if (next.country) params.set("country", next.country);
  if (next.provider) params.set("provider", String(next.provider));
  if (next.type === "movie" && next.runtime) params.set("runtime", String(next.runtime));
  if (next.page > 1) params.set("page", String(next.page));
  return `/discover?${params.toString()}`;
}

export default async function DiscoverPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  await connection();
  const currentYear = new Date().getFullYear();
  const type: MediaType = firstValue(params.type) === "tv" ? "tv" : "movie";
  const sortValue = firstValue(params.sort);
  const sort: DiscoverSort =
    sortValue === "rating" || sortValue === "newest" ? sortValue : "popularity";
  const yearFromValue = parsePositiveInt(firstValue(params.yearFrom), currentYear + 2);
  const yearToValue = parsePositiveInt(firstValue(params.yearTo), currentYear + 2);
  const filters: DiscoverFilters = {
    type,
    sort,
    genre: parsePositiveInt(firstValue(params.genre)),
    yearFrom: yearFromValue && yearFromValue >= 1900 ? yearFromValue : undefined,
    yearTo: yearToValue && yearToValue >= 1900 ? yearToValue : undefined,
    rating: [5, 6, 7, 8, 9].includes(Number(firstValue(params.rating)))
      ? Number(firstValue(params.rating))
      : undefined,
    language: LANGUAGES.some((item) => item.value === firstValue(params.language))
      ? firstValue(params.language)
      : undefined,
    country: COUNTRIES.some((item) => item.value === firstValue(params.country))
      ? firstValue(params.country)
      : undefined,
    provider: parsePositiveInt(firstValue(params.provider)),
    runtime: [60, 90, 120, 150, 180].includes(Number(firstValue(params.runtime)))
      ? Number(firstValue(params.runtime))
      : undefined,
    page: Math.min(parsePositiveInt(firstValue(params.page), 500) ?? 1, 500),
  };
  const years = Array.from({ length: currentYear - 1969 }, (_, index) => currentYear - index);
  const hasAdvancedFilters = Boolean(
    filters.yearFrom ||
      filters.yearTo ||
      filters.rating ||
      filters.language ||
      filters.country ||
      filters.provider ||
      filters.runtime,
  );

  if (!isTmdbConfigured()) {
    return (
      <div className={`page-container ${styles.page}`}>
        <ErrorState
          title="مصدر البيانات غير مهيأ بعد"
          description="أضف TMDB_READ_ACCESS_TOKEN إلى ملف .env.local ثم أعد تشغيل المشروع."
          action={<Button href="/">تعليمات الإعداد</Button>}
        />
      </div>
    );
  }

  let genres: Awaited<ReturnType<typeof getGenres>> = [];
  let providers: Awaited<ReturnType<typeof getWatchProviders>> = [];
  let results: Awaited<ReturnType<typeof discoverMedia>> | null = null;

  try {
    [genres, providers, results] = await Promise.all([
      getGenres(type),
      getWatchProviders(type).catch(() => []),
      discoverMedia({
        mediaType: type,
        genreId: filters.genre,
        sort,
        page: filters.page,
        yearFrom: filters.yearFrom,
        yearTo: filters.yearTo,
        minRating: filters.rating,
        language: filters.language,
        originCountry: filters.country,
        providerId: filters.provider,
        maxRuntime: filters.runtime,
      }),
    ]);
  } catch {
    results = null;
  }

  const selectedGenre = genres.find((genre) => genre.id === filters.genre);

  return (
    <div className={`page-container ${styles.page}`}>
      <header className={styles.header}>
        <p>اكتشف على ذوقك</p>
        <h1>{type === "movie" ? "اكتشف الأفلام" : "اكتشف المسلسلات"}</h1>
        {selectedGenre ? <span>تصنيف: {selectedGenre.name}</span> : null}
      </header>

      <nav className={styles.filters} aria-label="فلاتر الاكتشاف">
        <div className={styles.filterGroup} aria-label="النوع">
          <Link
            className={type === "movie" ? styles.active : undefined}
            href={discoverHref(filters, { type: "movie", genre: undefined, provider: undefined, page: 1 })}
          >
            أفلام
          </Link>
          <Link
            className={type === "tv" ? styles.active : undefined}
            href={discoverHref(filters, {
              type: "tv",
              genre: undefined,
              provider: undefined,
              runtime: undefined,
              page: 1,
            })}
          >
            مسلسلات
          </Link>
        </div>

        <div className={styles.filterGroup} aria-label="الترتيب">
          <Link
            className={sort === "popularity" ? styles.active : undefined}
            href={discoverHref(filters, { sort: "popularity", page: 1 })}
          >
            الأكثر شعبية
          </Link>
          <Link
            className={sort === "rating" ? styles.active : undefined}
            href={discoverHref(filters, { sort: "rating", page: 1 })}
          >
            الأعلى تقييمًا
          </Link>
          <Link
            className={sort === "newest" ? styles.active : undefined}
            href={discoverHref(filters, { sort: "newest", page: 1 })}
          >
            الأحدث
          </Link>
        </div>
      </nav>

      {genres.length > 0 ? (
        <nav className={styles.genres} aria-label="التصنيفات">
          <Link
            className={!filters.genre ? styles.active : undefined}
            href={discoverHref(filters, { genre: undefined, page: 1 })}
          >
            الكل
          </Link>
          {genres.map((genre) => (
            <Link
              key={genre.id}
              className={filters.genre === genre.id ? styles.active : undefined}
              href={discoverHref(filters, { genre: genre.id, page: 1 })}
            >
              {genre.name}
            </Link>
          ))}
        </nav>
      ) : null}

      <details className={styles.advanced} open={hasAdvancedFilters}>
        <summary>
          <SlidersHorizontal size={19} aria-hidden="true" />
          فلاتر متقدمة
          {hasAdvancedFilters ? <span>مفعّلة</span> : null}
        </summary>
        <form className={styles.advancedForm} action="/discover">
          <input type="hidden" name="type" value={type} />
          <input type="hidden" name="sort" value={sort} />
          {filters.genre ? <input type="hidden" name="genre" value={filters.genre} /> : null}

          <label>
            من سنة
            <select name="yearFrom" defaultValue={filters.yearFrom ?? ""}>
              <option value="">أي سنة</option>
              {years.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </label>
          <label>
            إلى سنة
            <select name="yearTo" defaultValue={filters.yearTo ?? ""}>
              <option value="">أي سنة</option>
              {years.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </label>
          <label>
            أقل تقييم
            <select name="rating" defaultValue={filters.rating ?? ""}>
              <option value="">أي تقييم</option>
              {[5, 6, 7, 8, 9].map((rating) => (
                <option key={rating} value={rating}>
                  {rating} فأكثر
                </option>
              ))}
            </select>
          </label>
          <label>
            اللغة الأصلية
            <select name="language" defaultValue={filters.language ?? ""}>
              <option value="">كل اللغات</option>
              {LANGUAGES.map((language) => (
                <option key={language.value} value={language.value}>
                  {language.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            بلد الإنتاج
            <select name="country" defaultValue={filters.country ?? ""}>
              <option value="">كل البلدان</option>
              {COUNTRIES.map((country) => (
                <option key={country.value} value={country.value}>
                  {country.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            منصة المشاهدة في مصر
            <select name="provider" defaultValue={filters.provider ?? ""}>
              <option value="">كل المنصات</option>
              {providers.map((provider) => (
                <option key={provider.id} value={provider.id}>
                  {provider.name}
                </option>
              ))}
            </select>
          </label>
          {type === "movie" ? (
            <label>
              أقصى مدة
              <select name="runtime" defaultValue={filters.runtime ?? ""}>
                <option value="">أي مدة</option>
                {[60, 90, 120, 150, 180].map((runtime) => (
                  <option key={runtime} value={runtime}>
                    {runtime} دقيقة
                  </option>
                ))}
              </select>
            </label>
          ) : null}

          <div className={styles.advancedActions}>
            <button type="submit">تطبيق الفلاتر</button>
            <Link href={discoverHref({ type, sort, genre: filters.genre, page: 1 })}>
              <RotateCcw size={16} aria-hidden="true" />
              إعادة ضبط
            </Link>
          </div>
        </form>
      </details>

      {!results ? (
        <ErrorState description="تعذر جلب نتائج الاكتشاف الآن." />
      ) : results.results.length === 0 ? (
        <EmptyState
          title="لا توجد نتائج مطابقة"
          description="قلّل الفلاتر أو غيّر السنة أو المنصة وجرّب مرة أخرى."
          action={<Button href={discoverHref({ type, sort, page: 1 })}>إعادة ضبط الفلاتر</Button>}
        />
      ) : (
        <>
          <p className={styles.count}>
            وجدنا <bdi dir="ltr">{results.totalResults.toLocaleString("en-US")}</bdi> نتيجة
          </p>
          <div className={styles.grid}>
            {results.results.map((media) => (
              <MediaCard key={`${media.mediaType}-${media.id}`} media={media} />
            ))}
          </div>

          <nav className={styles.pagination} aria-label="صفحات النتائج">
            {filters.page > 1 ? (
              <Link href={discoverHref(filters, { page: filters.page - 1 })}>
                <ChevronRight size={19} aria-hidden="true" />
                السابق
              </Link>
            ) : (
              <span aria-disabled="true">
                <ChevronRight size={19} aria-hidden="true" />
                السابق
              </span>
            )}
            <strong>
              صفحة <bdi dir="ltr">{filters.page}</bdi> من{" "}
              <bdi dir="ltr">{Math.min(results.totalPages, 500)}</bdi>
            </strong>
            {filters.page < Math.min(results.totalPages, 500) ? (
              <Link href={discoverHref(filters, { page: filters.page + 1 })}>
                التالي
                <ChevronLeft size={19} aria-hidden="true" />
              </Link>
            ) : (
              <span aria-disabled="true">
                التالي
                <ChevronLeft size={19} aria-hidden="true" />
              </span>
            )}
          </nav>
        </>
      )}
    </div>
  );
}
