import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/components/salon/public-pages";
import { pageHead } from "@/lib/salon";
export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Маникир и педикир во Скопје",
      "Soft Beauty Salon — твојот мал ритуал за убавина, маникир и педикир во Скопје.",
    ),
  component: HomePage,
});
