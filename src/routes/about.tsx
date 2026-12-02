import { createFileRoute } from "@tanstack/react-router";
import { AboutPage } from "@/components/salon/public-pages";
import { pageHead } from "@/lib/salon";
export const Route = createFileRoute("/about")({
  head: () =>
    pageHead(
      "За нас",
      "Запознајте го Soft Beauty Salon и нашата посветеност на убавината во деталите.",
    ),
  component: AboutPage,
});
