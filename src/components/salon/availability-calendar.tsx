import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { format, parseISO, startOfMonth } from "date-fns";
import { enGB, mk } from "date-fns/locale";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { getAvailableDates } from "@/lib/salon.functions";
import { useSalonLanguage } from "./context";

export function AvailabilityCalendar({
  location,
  service,
  employee,
  date,
  today,
  onSelect,
}: {
  location: string;
  service: string;
  employee: string;
  date: string;
  today: string;
  onSelect: (date: string) => void;
}) {
  const { t, lang } = useSalonLanguage();
  const [month, setMonth] = useState(() => startOfMonth(parseISO(date || today)));
  const fetchDates = useServerFn(getAvailableDates);
  const monthDate = format(month, "yyyy-MM-dd");
  const dates = useQuery({
    queryKey: ["availability-dates", location, service, employee, monthDate],
    enabled: Boolean(location && service),
    queryFn: () =>
      fetchDates({ data: { location, service, employee: employee || null, date: monthDate } }),
    staleTime: 0,
  });
  return (
    <div className="min-w-0">
      <span className="field-label">{t("Датум", "Date")}</span>
      <Calendar
        mode="single"
        locale={lang === "mk" ? mk : enGB}
        weekStartsOn={1}
        month={month}
        onMonthChange={setMonth}
        startMonth={startOfMonth(parseISO(today))}
        selected={date ? parseISO(date) : undefined}
        onSelect={(day) => {
          if (day) onSelect(format(day, "yyyy-MM-dd"));
        }}
        disabled={(day) =>
          format(day, "yyyy-MM-dd") < today || !dates.data?.includes(format(day, "yyyy-MM-dd"))
        }
        className="w-full max-w-sm p-0 pt-3 [--cell-size:2.5rem]"
        classNames={{ root: "w-full", months: "w-full", month: "w-full" }}
      />
      <p className="spinner-note" aria-live="polite">
        {!service || !location
          ? t("Избери локација и услуга", "Choose a studio and service")
          : dates.isFetching
            ? t("Ги проверуваме датумите…", "Checking dates…")
            : dates.isError
              ? t("Датумите не може да се вчитаат.", "Dates could not load.")
              : dates.data?.length === 0
                ? t("Нема слободни термини овој месец.", "No available appointments this month.")
                : t("Слободни датуми", "Available dates")}
      </p>
      {dates.isError && (
        <Button variant="outline" onClick={() => dates.refetch()}>
          {t("Обиди се повторно", "Try again")}
        </Button>
      )}
    </div>
  );
}
