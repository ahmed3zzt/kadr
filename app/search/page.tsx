import { ChevronLeft, ChevronRight, SearchX, UserRound } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { MediaCard } from "@/components/media/MediaCard";
import { MediaImage } from "@/components/media/MediaImage";
import { SearchBox } from "@/components/search/SearchBox";
import { isTmdbConfigured, searchMedia } from "@/services/tmdb/api";
import type { SearchResult, SearchType } from "@/types/media";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "البحث",
  description: "ابحث في كادر عن الأفلام والمسلسلات والممثلين بالعربية أو الإنجليزية.",
  robots: { index: false, follow: true },
};

type SearchSort = "relevance" | "popularity" | "rating" | "newest";

const TYPE_LABELS: { value: SearchType; label: string }[] = [
  { value: "multi", label: "الكل" },
  { value: "movie", label: "أفلام" },
  { value: "tv", label: "مسلسلات" },
  { value: "person", label: "أشخاص" },
];

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function searchHref(query: string, type: SearchType, sort: SearchSort, year?: number, page = 1) {
  const params = new URLSearchParams({ q: query, type, sort });
  if (year) params.set("year", String(year));
  if (page > 1) params.set("page", String(page));
  return `/search?${params.toString()}`;
}

function sortResults(results: SearchResult[], sort: SearchSort): SearchResult[] {
  if (sort === "relevance") return results;
  return [...results].sort((a, b) => {
    if (sort === "popularity") return b.popularity - a.popularity;
    if (sort === "rating") {
      const ratingA = a.resultType === "media" ? a.rating : 0;
      const ratingB = b.resultType === "media" ? b.rating : 0;
      return ratingB - ratingA;
    }
    const yearA = a.resultType === "media" ? (a.year ?? 0) : 0;
    const yearB = b.resultType === "media" ? (b.year ?? 0) : 0;
    return yearB - yearA;
  });
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const query = firstValue(params.q)?.trim() ?? "";
  const typeValue = firstValue(params.type);
  const type: SearchType =
    typeValue === "movie" || typeValue === "tv" || typeValue === "person" ? typeValue : "multi";
  const sortValue = firstValue(params.sort);
  const sort: SearchSort =
    sortValue === "popularity" || sortValue === "rating" || sortValue === "newest"
      ? sortValue
      : "relevance";
  const yearValue = Number.parseInt(firstValue(params.year) ?? "", 10);
  await connection();
  const currentYear = new Date().getFullYear();
  const year =
    Number.isFinite(yearValue) && yearValue >= 1900 && yearValue <= currentYear + 2
      ? yearValue
      : undefined;
  const pageValue = Number.parseInt(firstValue(params.page) ?? "1", 10);
  const page = Number.isFinite(pageValue) ? Math.min(Math.max(pageValue, 1), 500) : 1;
  const years = Array.from({ length: currentYear - 1969 }, (_, index) => currentYear - index);

  let data: Awaited<ReturnType<typeof searchMedia>> | null = null;
  let failed = false;

  if (query && isTmdbConfigured()) {
    try {
      data = await searchMedia({ query, type, page, year: type === "movie" || type === "tv" ? year : undefined });
    } catch {
      failed = true;
    }
  }

  const results = data ? sortResults(data.results, sort) : [];

  return (
    <div className={`page-container ${styles.page}`}>
      <header className={styles.header}>
        <p>بحث كادر</p>
        <h1>{query ? `نتائج «${query}»` : "ابحث عن عمل أو شخص"}</h1>
        <SearchBox large initialQuery={query} />
        <br />
      </header>

      {query ? (
        <>
          <nav className={styles.filters} aria-label="فلاتر البحث">
            <div className={styles.filterGroup}>
              {TYPE_LABELS.map((item) => (
                <Link
                  key={item.value}
                  className={type === item.value ? styles.active : undefined}
                  href={searchHref(query, item.value, sort, year)}
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <form className={styles.selectForm} action="/search">
              <input type="hidden" name="q" value={query} />
              <input type="hidden" name="type" value={type} />
              <label>
                الترتيب
                <select name="sort" defaultValue={sort}>
                  <option value="relevance">الأقرب لبحثك</option>
                  <option value="popularity">الأكثر شعبية</option>
                  <option value="rating">الأعلى تقييمًا</option>
                  <option value="newest">الأحدث</option>
                </select>
              </label>
              {type === "movie" || type === "tv" ? (
                <label>
                  السنة
                  <select name="year" defaultValue={year ?? ""}>
                    <option value="">كل السنوات</option>
                    {years.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>
              ) : null}
              <button type="submit">تطبيق</button>
            </form>
          </nav>

          {!isTmdbConfigured() ? (
            <ErrorState
              title="مصدر البيانات غير مهيأ بعد"
              description="أضف TMDB_READ_ACCESS_TOKEN إلى ملف .env.local ثم أعد تشغيل المشروع."
              action={<Button href="/">تعليمات الإعداد</Button>}
            />
          ) : failed ? (
            <ErrorState description="تعذر تنفيذ البحث الآن. حاول مرة أخرى بعد قليل." />
          ) : results.length === 0 ? (
            <EmptyState
              title="لا توجد نتائج مطابقة"
              description="جرّب كتابة الاسم بالإنجليزية، أو غيّر نوع البحث أو السنة."
              action={<Button href={searchHref(query, "multi", "relevance")}>بحث في الكل</Button>}
            />
          ) : (
            <>
              <p className={styles.count}>
                وجدنا <bdi dir="ltr">{data?.totalResults.toLocaleString("en-US")}</bdi> نتيجة
              </p>
              <div className={styles.grid}>
                {results.map((result) =>
                  result.resultType === "media" ? (
                    <MediaCard key={`${result.mediaType}-${result.id}`} media={result} />
                  ) : (
                    <Link key={`person-${result.id}`} className={styles.person} href={`/person/${result.id}`}>
                      <span className={styles.personImage}>
                        {result.profileUrl ? (
                          <MediaImage
                            src={result.profileUrl}
                            alt={`صورة ${result.name}`}
                            sizes="(max-width: 47.99rem) 42vw, 14rem"
                          />
                        ) : (
                          <UserRound size={42} aria-hidden="true" />
                        )}
                      </span>
                      <strong>{result.name}</strong>
                      <span>{result.knownForDepartment || "شخص"}</span>
                      {result.knownForTitles.length > 0 ? (
                        <small>{result.knownForTitles.join(" · ")}</small>
                      ) : null}
                    </Link>
                  ),
                )}
              </div>

              <nav className={styles.pagination} aria-label="صفحات نتائج البحث">
                {page > 1 ? (
                  <Link href={searchHref(query, type, sort, year, page - 1)}>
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
                  صفحة <bdi dir="ltr">{page}</bdi> من{" "}
                  <bdi dir="ltr">{Math.min(data?.totalPages ?? 1, 500)}</bdi>
                </strong>
                {page < Math.min(data?.totalPages ?? 1, 500) ? (
                  <Link href={searchHref(query, type, sort, year, page + 1)}>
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
        </>
      ) : (
        <EmptyState
          title="ابدأ بكتابة اسم"
          description="ابحث بالعربية أو الإنجليزية عن فيلم أو مسلسل أو ممثل أو مخرج."
        />
      )}

      {!query ? (
        <p className={styles.hint}>
          <SearchX size={18} aria-hidden="true" />
          الاقتراحات بتظهر وانت بتكتب، وعمليات بحثك السابقة بتتحفظ على جهازك بس.
        </p>
      ) : null}
    </div>
  );
}
