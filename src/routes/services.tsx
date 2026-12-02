import { createFileRoute } from "@tanstack/react-router";
import { ServicesPage } from "@/components/salon/public-pages";
import { pageHead } from "@/lib/salon";
export const Route = createFileRoute("/services")({
  head: () =>
    pageHead("Услуги и цени", "Разгледајте маникир, педикир и дизајн на нокти, со цени во денари."),
  component: ServicesPage,
});
