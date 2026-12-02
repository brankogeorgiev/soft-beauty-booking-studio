import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "@/components/salon/account";
import { pageHead } from "@/lib/salon";
export const Route = createFileRoute("/auth")({
  head: () => pageHead("Најава", "Најавете се или создајте сметка во Soft Beauty Salon."),
  component: AccountPage,
});
