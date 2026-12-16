import { CalendarDays, MapPin } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { SectionHeader } from "@/components/common/SectionHeader";
import { parseId } from "@/components/details/DetailPage";
import { MediaCard } from "@/components/media/MediaCard";
import { MediaImage } from "@/components/media/MediaImage";
import { getPersonDetails, isTmdbConfigured, TmdbError } from "@/services/tmdb/api";
import { formatDate } from "@/utils/format";
import styles from "./page.module.css";

interface PersonPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PersonPageProps): Promise<Metadata> {
  const { id: idValue } = await params;
  const id = parseId(idValue);
  if (!id || !isTmdbConfigured()) return { title: "شخص" };

  try {
    const person = await getPersonDetails(id);
    if (!person) return { title: "غير موجود" };
    return {
      title: person.name,
      description: person.biography || `أعمال ${person.name} على كادر.`,
      alternates: { canonical: `/person/${person.id}` },
      robots: { index: true, follow: true },
      openGraph: {
        type: "profile",
        locale: "ar_EG",
        siteName: "كادر",
        url: `/person/${person.id}`,
        title: person.name,
        description: person.biography || `أعمال ${person.name} على كادر.`,
        images: person.profileUrl ? [{ url: person.profileUrl }] : undefined,
      },
    };
  } catch {
    return { title: "شخص" };
  }
}

export default async function PersonPage({ params }: PersonPageProps) {
  const { id: idValue } = await params;
  const id = parseId(idValue);
  if (!id) notFound();

  if (!isTmdbConfigured()) {
    return (
      <div className={`page-container ${styles.state}`}>
        <ErrorState
          title="مصدر البيانات غير مهيأ بعد"
          description="أضف TMDB_READ_ACCESS_TOKEN إلى ملف .env.local ثم أعد تشغيل المشروع."
          action={<Button href="/">تعليمات الإعداد</Button>}
        />
      </div>
    );
  }

  let person: Awaited<ReturnType<typeof getPersonDetails>> = null;
  let failed = false;

  try {
    person = await getPersonDetails(id);
  } catch (error) {
    if (error instanceof TmdbError && error.status === 404) notFound();
    failed = true;
  }

  if (!person) {
    if (!failed) notFound();
    return (
      <div className={`page-container ${styles.state}`}>
        <ErrorState title="تعذر تحميل صفحة الشخص" description="أعد المحاولة بعد قليل." />
      </div>
    );
  }

  const department =
    person.knownForDepartment === "Acting"
      ? "تمثيل"
      : person.knownForDepartment === "Directing"
        ? "إخراج"
        : person.knownForDepartment === "Writing"
          ? "كتابة"
          : person.knownForDepartment;

  return (
    <div className={`page-container ${styles.page}`}>
      <section className={styles.profile}>
        <div className={styles.photoWrap}>
          <MediaImage
            src={person.profileUrl}
            alt={person.name}
            sizes="(max-width: 768px) 52vw, 300px"
            priority
            className={styles.photo}
          />
        </div>
        <div>
          <p className={styles.eyebrow}>{department || "شخصية سينمائية"}</p>
          <h1 dir="auto">{person.name}</h1>
          <div className={styles.facts}>
            {person.birthday ? (
              <span>
                <CalendarDays size={17} aria-hidden="true" />
                {formatDate(person.birthday)}
                {person.deathday ? ` — ${formatDate(person.deathday)}` : ""}
              </span>
            ) : null}
            {person.placeOfBirth ? (
              <span>
                <MapPin size={17} aria-hidden="true" />
                <bdi dir="auto">{person.placeOfBirth}</bdi>
              </span>
            ) : null}
          </div>
          {person.biography ? <p className={styles.biography}>{person.biography}</p> : null}
        </div>
      </section>

      <section className={styles.worksSection}>
        <SectionHeader eyebrow="فيلموغرافيا" title="أشهر الأعمال" description="مرتبة حسب شعبية العمل." />
        {person.works.length > 0 ? (
          <div className={styles.worksGrid}>
            {person.works.map((work) => (
              <div key={`${work.mediaType}-${work.id}`} className={styles.work}>
                <MediaCard media={work} />
                {work.role ? <p dir="auto">{work.role}</p> : null}
              </div>
            ))}
          </div>
        ) : (
          <EmptyState title="لا توجد أعمال مسجلة" description="لم ترجع بيانات أعمال لهذا الشخص." />
        )}
      </section>
    </div>
  );
}
