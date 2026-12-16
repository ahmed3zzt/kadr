import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { SectionHeader } from "@/components/common/SectionHeader";
import type { PaginatedMedia } from "@/types/media";
import { MediaCard, type MediaCardVariant } from "./MediaCard";
import { MediaCarousel } from "./MediaCarousel";
import styles from "./MediaSection.module.css";

interface MediaSectionProps {
  id: string;
  eyebrow?: string;
  title: string;
  description?: string;
  href: string;
  variant?: MediaCardVariant;
  load: () => Promise<PaginatedMedia>;
}

export async function MediaSection({
  id,
  eyebrow,
  title,
  description,
  href,
  variant = "poster",
  load,
}: MediaSectionProps) {
  let page: PaginatedMedia | null = null;

  try {
    page = await load();
  } catch {
    page = null;
  }

  return (
    <section id={id} className={`page-container ${styles.section}`}>
      <SectionHeader eyebrow={eyebrow} title={title} description={description} href={href} />
      {!page ? (
        <ErrorState description="تعذر جلب هذا القسم الآن. بقية الصفحة ما زالت متاحة." />
      ) : page.results.length === 0 ? (
        <EmptyState title="لا توجد أعمال في هذا القسم الآن" description="جرّب قسمًا آخر أو عد لاحقًا." />
      ) : (
        <MediaCarousel label={title} variant={variant === "backdrop" ? "backdrop" : "poster"}>
          {page.results.slice(0, 18).map((media, index) => (
            <MediaCard key={`${media.mediaType}-${media.id}`} media={media} variant={variant} rank={index + 1} />
          ))}
        </MediaCarousel>
      )}
    </section>
  );
}
