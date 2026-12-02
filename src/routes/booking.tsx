import { createFileRoute } from "@tanstack/react-router";
import { BookingPage } from "@/components/salon/booking";
import { pageHead } from "@/lib/salon";
export const Route = createFileRoute("/booking")({
  head: () =>
    pageHead(
      "Закажи термин",
      "Резервирајте маникир, педикир или друг третман во Soft Beauty Salon без задолжителна регистрација.",
    ),
  component: BookingPage,
});
