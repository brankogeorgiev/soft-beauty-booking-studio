import { useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { CalendarDays, ArrowRight, ArrowLeft, Check, Instagram } from "lucide-react";
import { Button } from "@/components/ui/button";
import { salonQuery, appointmentTime, timeLabel } from "@/lib/salon";
import { bookAppointment, getSlots } from "@/lib/salon.functions";
import { contactSchema } from "@/lib/salon-schema";
import { useSalonLanguage } from "./context";
import { PageHeading } from "./public-pages";
type Slot = { employee_id: string; starts_at: string; ends_at: string };
export function BookingPage() {
  const { data } = useSuspenseQuery(salonQuery);
  const { t, lang } = useSalonLanguage();
  const [step, setStep] = useState(1);
  const [location, setLocation] = useState("");
  const [service, setService] = useState("");
  const [employee, setEmployee] = useState("");
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState<Slot[]>([]);
  const [slot, setSlot] = useState<Slot | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [contact, setContact] = useState({ customer_name: "", email: "", phone: "", notes: "" });
  const [receipt, setReceipt] = useState<{
    reference: string;
    status: string;
    starts_at: string;
    service_name: string;
  } | null>(null);
  const getAvailability = useServerFn(getSlots);
  const book = useServerFn(bookAppointment);
  const services = data.services.filter(
    (s) =>
      s.duration && s.price !== null && data.employees.some((e) => e.service_ids.includes(s.id)),
  );
  const chosen = data.services.find((s) => s.id === service);
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Skopje",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  const status = t("Се чека потврда", "Awaiting confirmation");
  async function loadSlots(d: string, e: string) {
    setDate(d);
    setEmployee(e);
    setSlot(null);
    setSlots([]);
    setError("");
    if (!d || !service || !location) return;
    setBusy(true);
    try {
      setSlots(
        await getAvailability({ data: { location, service, date: d, employee: e || null } }),
      );
    } catch {
      setError(
        t(
          "Не можеме да ги вчитаме термините. Обиди се повторно.",
          "Could not load availability. Please try again.",
        ),
      );
    } finally {
      setBusy(false);
    }
  }
  async function submit() {
    setError("");
    const valid = contactSchema.safeParse(contact);
    if (!valid.success) {
      setError(
        t(
          "Внеси име, валидна е-пошта и телефонски број.",
          "Enter your name, a valid email, and phone number.",
        ),
      );
      return;
    }
    if (!slot) return;
    setBusy(true);
    try {
      setReceipt(
        await book({
          data: {
            ...valid.data,
            location_id: location,
            service_id: service,
            employee_id: slot.employee_id,
            starts_at: slot.starts_at,
          },
        }),
      );
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : t("Терминот не е достапен. Избери друг.", "This slot is unavailable. Choose another."),
      );
      setStep(2);
      setSlot(null);
      await loadSlots(date, employee);
    } finally {
      setBusy(false);
    }
  }
  if (receipt)
    return (
      <section className="section-wrap">
        <div className="booking-success">
          <Check />
          <span className="eyebrow">{status}</span>
          <h2>
            {t("Твојот Soft момент", "Your Soft moment")}
            <br />
            <em>{t("е резервиран.", "is reserved.")}</em>
          </h2>
          <p>
            {receipt.service_name}
            <br />
            {appointmentTime(receipt.starts_at, lang)}
          </p>
          <div className="booking-reference">{receipt.reference}</div>
          <p>
            {t(
              "Зачувај го бројот на резервацијата. Салонот треба да го потврди терминот.",
              "Keep your booking reference. The salon still needs to confirm your appointment.",
            )}
          </p>
          <div className="booking-navigation">
            <Button asChild variant="outline">
              <Link to="/account">{t("Мои термини", "My appointments")}</Link>
            </Button>
            <Button asChild>
              <Link to="/">
                {t("Почетна", "Home")}
                <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    );
  return (
    <section className="section-wrap">
      <PageHeading
        eyebrow="A MOMENT FOR YOU"
        title={t("Твојот следен Soft момент.", "Your next Soft moment.")}
        description={t(
          "Избери нега, избери време. Останатото остави ни го нам.",
          "Choose your care, choose your time. Leave the rest to us.",
        )}
      />
      {services.length === 0 || data.locations.length === 0 ? (
        <div className="empty-state">
          <CalendarDays />
          <h3>{t("Закажи директно со нас", "Book directly with us")}</h3>
          <p>
            {t(
              "Онлајн термините ќе бидат достапни кога ќе се објави распоредот. Во меѓувреме, пишете ни на Instagram.",
              "Online appointments will be available once the schedule is published. Meanwhile, message us on Instagram.",
            )}
          </p>
          <Button asChild>
            <a href={data.settings.instagram} target="_blank" rel="noreferrer">
              <Instagram />
              {t("Пиши ни на Instagram", "Message us on Instagram")}
            </a>
          </Button>
        </div>
      ) : (
        <>
          <div className="booking-steps">
            {[
              t("Услуга", "Service"),
              t("Датум и време", "Date & time"),
              t("Твои детали", "Your details"),
            ].map((s, i) => (
              <span key={i} className={step === i + 1 ? "step-current" : ""}>
                <b>{i + 1}</b>
                {s}
              </span>
            ))}
          </div>
          <div className="booking-layout">
            <div className="booking-form">
              {step === 1 && (
                <>
                  <h3>{t("Што избираш денес?", "What will it be today?")}</h3>
                  <label className="field-label">
                    {t("Локација", "Location")}
                    <select
                      className="form-input"
                      value={location}
                      onChange={(e) => {
                        setLocation(e.target.value);
                        setEmployee("");
                        setDate("");
                        setSlot(null);
                        setSlots([]);
                      }}
                    >
                      <option value="">{t("Избери локација", "Choose a location")}</option>
                      {data.locations.map((l) => (
                        <option value={l.id} key={l.id}>
                          {lang === "mk" ? l.name : l.name_en || l.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="field-label">
                    {t("Услуга", "Service")}
                    <select
                      className="form-input"
                      value={service}
                      onChange={(e) => {
                        setService(e.target.value);
                        setSlot(null);
                        setSlots([]);
                        setDate("");
                      }}
                    >
                      <option value="">{t("Избери услуга", "Choose a service")}</option>
                      {services.map((s) => (
                        <option key={s.id} value={s.id}>
                          {lang === "mk" ? s.name : s.name_en || s.name} — {s.price}{" "}
                          {t("ден.", "MKD")} · {s.duration} {t("мин.", "min.")}
                        </option>
                      ))}
                    </select>
                  </label>
                </>
              )}
              {step === 2 && (
                <>
                  <h3>{t("Твое време за нега", "Your time for care")}</h3>
                  <div className="form-grid">
                    <label className="field-label">
                      {t("Специјалист", "Specialist")}
                      <select
                        className="form-input"
                        value={employee}
                        onChange={(e) => loadSlots(date, e.target.value)}
                      >
                        <option value="">{t("Кој било достапен", "Any available")}</option>
                        {data.employees
                          .filter(
                            (e) =>
                              e.service_ids.includes(service) &&
                              data.hours.some(
                                (h) => h.employee_id === e.id && h.location_id === location,
                              ),
                          )
                          .map((e) => (
                            <option key={e.id} value={e.id}>
                              {e.name}
                            </option>
                          ))}
                      </select>
                    </label>
                    <label className="field-label">
                      {t("Датум", "Date")}
                      <input
                        type="date"
                        className="form-input"
                        min={today}
                        value={date}
                        onChange={(e) => loadSlots(e.target.value, employee)}
                      />
                    </label>
                  </div>
                  {busy ? (
                    <p className="spinner-note">
                      {t("Ги проверуваме термините…", "Checking availability…")}
                    </p>
                  ) : (
                    date && (
                      <>
                        <span className="field-label">
                          {t("Слободни термини", "Available times")}
                        </span>
                        {slots.length === 0 ? (
                          <p className="spinner-note">
                            {t(
                              "Нема слободни термини. Избери друг датум.",
                              "No availability. Please choose another date.",
                            )}
                          </p>
                        ) : (
                          <div className="slot-grid">
                            {slots
                              .filter(
                                (s, i, a) => a.findIndex((v) => v.starts_at === s.starts_at) === i,
                              )
                              .map((s) => (
                                <Button
                                  key={s.starts_at}
                                  variant={slot?.starts_at === s.starts_at ? "default" : "outline"}
                                  onClick={() => setSlot(s)}
                                >
                                  {timeLabel(s.starts_at)}
                                </Button>
                              ))}
                          </div>
                        )}
                      </>
                    )
                  )}
                </>
              )}
              {step === 3 && (
                <>
                  <h3>{t("Уште неколку детали", "Just a few details")}</h3>
                  <div className="form-grid">
                    {[
                      {
                        key: "customer_name",
                        mk: "Име и презиме",
                        en: "Full name",
                        type: "text",
                        max: 100,
                      },
                      { key: "email", mk: "Е-пошта", en: "Email", type: "email", max: 255 },
                      { key: "phone", mk: "Телефон", en: "Phone", type: "tel", max: 30 },
                    ].map((f) => (
                      <label
                        key={f.key}
                        className={`field-label ${f.key === "customer_name" ? "form-full" : ""}`}
                      >
                        {t(f.mk, f.en)}
                        <input
                          className="form-input"
                          type={f.type}
                          maxLength={f.max}
                          value={contact[f.key as keyof typeof contact]}
                          onChange={(e) => setContact({ ...contact, [f.key]: e.target.value })}
                          required
                        />
                      </label>
                    ))}
                    <label className="field-label form-full">
                      {t("Забелешка (опционално)", "Note (optional)")}
                      <textarea
                        className="form-input"
                        rows={3}
                        maxLength={1000}
                        value={contact.notes}
                        onChange={(e) => setContact({ ...contact, notes: e.target.value })}
                      />
                    </label>
                  </div>
                  <p>
                    {t(
                      "Со резервација ги споделуваш контактните детали со салонот за организација на терминот.",
                      "By booking, you share your contact details with the salon to arrange your appointment.",
                    )}
                  </p>
                </>
              )}
              {error && (
                <p role="alert" className="error-note">
                  {error}
                </p>
              )}
              <div className="booking-navigation">
                <Button
                  variant="ghost"
                  disabled={step === 1 || busy}
                  onClick={() => {
                    setError("");
                    setStep(step - 1);
                  }}
                >
                  <ArrowLeft />
                  {t("Назад", "Back")}
                </Button>
                {step < 3 ? (
                  <Button
                    disabled={step === 1 ? !service || !location : !slot || busy}
                    onClick={() => setStep(step + 1)}
                  >
                    {t("Продолжи", "Continue")}
                    <ArrowRight />
                  </Button>
                ) : (
                  <Button disabled={busy} onClick={submit}>
                    {busy
                      ? t("Се резервира…", "Booking…")
                      : t("Потврди резервација", "Reserve appointment")}
                    <Check />
                  </Button>
                )}
              </div>
            </div>
            <aside className="booking-summary">
              <span className="eyebrow">{t("ТВОЈОТ ИЗБОР", "YOUR SELECTION")}</span>
              <h3>{t("Мал момент за тебе.", "A little moment for you.")}</h3>
              <div className="summary-line">
                <span>{t("Локација", "Location")}</span>
                <strong>{data.locations.find((l) => l.id === location)?.name || "—"}</strong>
              </div>
              <div className="summary-line">
                <span>{t("Услуга", "Service")}</span>
                <strong>
                  {chosen ? (lang === "mk" ? chosen.name : chosen.name_en || chosen.name) : "—"}
                </strong>
              </div>
              <div className="summary-line">
                <span>{t("Времетраење", "Duration")}</span>
                <strong>
                  {chosen?.duration ? `${chosen.duration} ${t("мин.", "min.")}` : "—"}
                </strong>
              </div>
              <div className="summary-line">
                <span>{t("Термин", "Appointment")}</span>
                <strong>{slot ? appointmentTime(slot.starts_at, lang) : "—"}</strong>
              </div>
              <div className="summary-line">
                <span>{t("Цена", "Price")}</span>
                <strong>
                  {chosen?.price !== null && chosen?.price !== undefined
                    ? `${chosen.price} ${t("ден.", "MKD")}`
                    : "—"}
                </strong>
              </div>
              <p className="summary-foot">
                {t(
                  "Терминот е резервиран по испраќањето и чека потврда од салонот.",
                  "Your time is reserved after submission and awaits salon confirmation.",
                )}
              </p>
            </aside>
          </div>
        </>
      )}
    </section>
  );
}
