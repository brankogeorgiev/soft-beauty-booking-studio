import { createFileRoute } from "@tanstack/react-router";
import { GalleryPage } from "@/components/salon/public-pages";
import { pageHead } from "@/lib/salon";
export const Route = createFileRoute("/gallery")({
  head: () => pageHead("Галерија", "Вистински маникири и уникатни дизајни од Soft Beauty Salon."),
  component: GalleryPage,
});
