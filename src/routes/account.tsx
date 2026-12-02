import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "@/components/salon/account";
import { pageHead } from "@/lib/salon";
export const Route = createFileRoute("/account")({
  head: () =>
    pageHead(
      "Мои термини",
      "Најавете се за да ги прегледате и управувате вашите термини во Soft Beauty Salon.",
    ),
  component: AccountPage,
});
