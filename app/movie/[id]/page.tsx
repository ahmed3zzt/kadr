import type { Metadata } from "next";
import { DetailPage, mediaMetadata } from "@/components/details/DetailPage";

interface MoviePageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: MoviePageProps): Promise<Metadata> {
  const { id } = await params;
  return mediaMetadata("movie", id);
}

export default async function MoviePage({ params }: MoviePageProps) {
  const { id } = await params;
  return <DetailPage mediaType="movie" idValue={id} />;
}
