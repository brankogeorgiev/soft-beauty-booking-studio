import { createFileRoute } from "@tanstack/react-router";
import { ResetPasswordPage } from "@/components/salon/account";
import { pageHead } from "@/lib/salon";
export const Route = createFileRoute("/reset-password")({
  head: () =>
    pageHead(
      "Нова лозинка",
      "Безбедно поставете нова лозинка за вашата сметка во Soft Beauty Salon.",
    ),
  component: ResetPasswordPage,
});
