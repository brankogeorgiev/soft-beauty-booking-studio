import { createFileRoute } from "@tanstack/react-router";
import { AdminPage, AdminError, adminQuery } from "@/components/salon/admin";
import { pageHead } from "@/lib/salon";
export const Route = createFileRoute("/_authenticated/admin")({
  loader: ({ context }) => context.queryClient.ensureQueryData(adminQuery),
  head: () =>
    pageHead(
      "Администрација",
      "Управување со услуги, термини, тим и галерија во Soft Beauty Salon.",
    ),
  component: AdminPage,
  errorComponent: AdminError,
});
