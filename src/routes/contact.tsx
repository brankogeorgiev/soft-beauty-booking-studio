import { createFileRoute } from "@tanstack/react-router";
import { ContactPage } from "@/components/salon/public-pages";
import { pageHead } from "@/lib/salon";
export const Route = createFileRoute("/contact")({
  head: () =>
    pageHead("Контакт", "Поврзете се со Soft Beauty Salon во Центар, Скопје, и закажете термин."),
  component: ContactPage,
});
