import { queryOptions } from "@tanstack/react-query";
import { getSalon } from "./salon.functions";
import a1 from "@/assets/salon-1.asset.json";
import a2 from "@/assets/salon-2.asset.json";
import a9 from "@/assets/salon-9.asset.json";
import a10 from "@/assets/salon-10.asset.json";
import a12 from "@/assets/salon-12.asset.json";
export const salonQuery = queryOptions({
  queryKey: ["salon"],
  queryFn: () => getSalon(),
  staleTime: 60000,
});
export const photos = [a1.url, a9.url, a10.url, a2.url];
export const logo = a12.url;
export function pageHead(title: string, description: string) {
  return {
    meta: [
      { title: `${title} | Soft Beauty Salon` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} | Soft Beauty Salon` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
export function appointmentTime(value: string, lang = "mk") {
  return new Intl.DateTimeFormat(lang === "mk" ? "mk-MK" : "en-GB", {
    timeZone: "Europe/Skopje",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}
export function timeLabel(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Skopje",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}
