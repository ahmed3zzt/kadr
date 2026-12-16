import type { Metadata } from "next";
import { DetailPage, mediaMetadata } from "@/components/details/DetailPage";

interface TvPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: TvPageProps): Promise<Metadata> {
  const { id } = await params;
  return mediaMetadata("tv", id);
}

export default async function TvPage({ params }: TvPageProps) {
  const { id } = await params;
  return <DetailPage mediaType="tv" idValue={id} />;
}
