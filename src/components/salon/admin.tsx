import { useState, type FormEvent } from "react";
import { useSuspenseQuery, useQueryClient, queryOptions } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link, useRouter } from "@tanstack/react-router";
import { formatInTimeZone, fromZonedTime } from "date-fns-tz";
import {
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
  LayoutDashboard,
  CalendarDays,
  Scissors,
  Users,
  Clock,
  Image,
  Settings,
  Tag,
  Folder,
  LogOut,
  Search,
  ArrowUpRight,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import {
  getAdminData,
  saveAdminItem,
  deleteAdminItem,
  updateAppointment,
} from "@/lib/salon.functions";
import { fields, entityLabels, type Entity } from "@/lib/admin-fields";
import { entitySchemas } from "@/lib/salon-schema";
import { appointmentTime, salonQuery } from "@/lib/salon";
import { useSalonLanguage } from "./context";
export const adminQuery = queryOptions({
  queryKey: ["admin"],
  queryFn: () => getAdminData(),
  staleTime: 10000,
});
type Row = Record<string, unknown>;
type Tab = Entity | "overview" | "appointments";
const icons = {
  locations: Folder,
  overview: LayoutDashboard,
  appointments: CalendarDays,
  services: Scissors,
  categories: Folder,
  employees: Users,
  working_hours: Clock,
  extra_availability: CalendarDays,
  time_off: CalendarDays,
  offers: Tag,
  gallery: Image,
  salon_settings: Settings,
};
export function AdminError() {
  const { t } = useSalonLanguage();
  return (
    <section className="section-wrap">
      <div className="empty-state">
        <ShieldCheck />
        <h3>{t("Потребен е администраторски пристап", "Administrator access required")}</h3>
        <p>
          {t(
            "Оваа сметка нема дозвола за управување со салонот.",
            "This account does not have permission to manage the salon.",
          )}
        </p>
        <Button asChild variant="outline">
          <Link to="/account">{t("Моја сметка", "My account")}</Link>
        </Button>
      </div>
    </section>
  );
}
export function AdminPage() {
  const { data } = useSuspenseQuery(adminQuery);
  const { t, lang } = useSalonLanguage();
  const query = useQueryClient();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("overview");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [editing, setEditing] = useState<{ entity: Entity; row: Row } | null>(null);
  const [appointment, setAppointment] = useState<(typeof data.appointments)[number] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const remove = useServerFn(deleteAdminItem);
  const saveAppointment = useServerFn(updateAppointment);
  const label = (v: Tab) =>
    v === "overview"
      ? t("Преглед", "Overview")
      : v === "appointments"
        ? t("Термини", "Appointments")
        : t(...entityLabels[v]);
  async function refresh() {
    await query.invalidateQueries({ queryKey: ["admin"] });
    await query.invalidateQueries({ queryKey: ["salon"] });
    router.invalidate();
  }
  const now = new Date();
  const upcoming = data.appointments
    .filter((a) => new Date(a.starts_at) > now && ["pending", "confirmed"].includes(a.status))
    .sort((a, b) => a.starts_at.localeCompare(b.starts_at));
  const pending = data.appointments.filter((a) => a.status === "pending").length;
  const completed = data.appointments.filter((a) => a.status === "completed");
  const filtered = data.appointments.filter(
    (a) =>
      (status === "all" || a.status === status) &&
      `${a.customer_name} ${a.email} ${a.service_name} ${a.reference}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  function appointmentList(rows: typeof data.appointments) {
    return rows.length === 0 ? (
      <div className="empty-state">
        <CalendarDays />
        <h3>{t("Нема термини", "No appointments")}</h3>
      </div>
    ) : (
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>{t("Клиент", "Customer")}</th>
              <th>{t("Услуга", "Service")}</th>
              <th>{t("Термин", "Appointment")}</th>
              <th>{t("Специјалист", "Specialist")}</th>
              <th>{t("Статус", "Status")}</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((a) => (
              <tr key={a.id}>
                <td>
                  <strong>{a.customer_name}</strong>
                  <small>{a.phone}</small>
                  <small>{a.email}</small>
                </td>
                <td>
                  {a.service_name}
                  <small>
                    {a.price} {t("ден.", "MKD")} · {a.duration} {t("мин.", "min.")}
                  </small>
                </td>
                <td>
                  {appointmentTime(a.starts_at, lang)}
                  <small>{a.reference}</small>
                </td>
                <td>{data.employees.find((e) => e.id === a.employee_id)?.name}</td>
                <td>
                  <span className="status-tag">
                    {t(
                      (
                        {
                          pending: "На чекање",
                          confirmed: "Потврден",
                          cancelled: "Откажан",
                          completed: "Завршен",
                        } as Record<string, string>
                      )[a.status] ?? a.status,
                      a.status,
                    )}
                  </span>
                </td>
                <td>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={t("Измени термин", "Edit appointment")}
                    onClick={() => setAppointment(a)}
                  >
                    <Pencil />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  return (
    <section className="admin-layout">
      <aside className="admin-sidebar">
        <span className="eyebrow">SOFT STUDIO</span>
        <h3>{t("Администрација", "Administration")}</h3>
        <nav>
          {(
            [
              "overview",
              "appointments",
              "services",
              "categories",
              "employees",
              "working_hours",
              "extra_availability",
              "time_off",
              "offers",
              "gallery",
              "salon_settings",
              "locations",
            ] as Tab[]
          ).map((v) => {
            const Icon = icons[v];
            return (
              <Button
                variant={tab === v ? "secondary" : "ghost"}
                key={v}
                onClick={() => {
                  setTab(v);
                  setSearch("");
                  setError("");
                }}
              >
                <Icon />
                {label(v)}
                {v === "appointments" && pending > 0 && (
                  <span className="admin-count">{pending}</span>
                )}
              </Button>
            );
          })}
        </nav>
        <Button
          variant="ghost"
          onClick={async () => {
            await supabase.auth.signOut();
            router.invalidate();
          }}
        >
          <LogOut />
          {t("Одјави се", "Sign out")}
        </Button>
      </aside>
      <div className="admin-main">
        <div className="admin-title">
          <div>
            <span className="eyebrow">
              {t("ДОБРЕДОЈДЕ ВО ТВОЕТО СТУДИО", "WELCOME TO YOUR STUDIO")}
            </span>
            <h1>{label(tab)}</h1>
          </div>
          <Button variant="outline" asChild>
            <Link to="/">
              {t("Веб-страница", "Website")}
              <ArrowUpRight />
            </Link>
          </Button>
        </div>
        {tab === "salon_settings" && (
          <div className="setup-links">
            <Button variant="outline" onClick={() => setTab("locations")}>
              {t("Локации и контакти", "Locations & contacts")}
            </Button>
            <Button variant="outline" onClick={() => setTab("employees")}>
              {t("Постави тим", "Set up team")}
            </Button>
            <Button variant="outline" onClick={() => setTab("services")}>
              {t("Цени и времетраење", "Prices & durations")}
            </Button>
            <Button variant="outline" onClick={() => setTab("working_hours")}>
              {t("Постави распоред", "Set up schedule")}
            </Button>
            <Button variant="outline" onClick={() => setTab("extra_availability")}>
              {t("Додај слободни термини", "Add available times")}
            </Button>
          </div>
        )}
        {error && (
          <p className="error-note" role="alert">
            {error}
          </p>
        )}
        {tab === "overview" ? (
          <>
            <div className="admin-stats">
              <div>
                <span>{t("Претстојни термини", "Upcoming appointments")}</span>
                <strong>{upcoming.length}</strong>
                <CalendarDays />
              </div>
              <div>
                <span>{t("Чекаат потврда", "Awaiting confirmation")}</span>
                <strong>{pending}</strong>
                <Clock />
              </div>
              <div>
                <span>{t("Завршени термини", "Completed visits")}</span>
                <strong>{completed.length}</strong>
                <CheckIcon />
              </div>
              <div>
                <span>{t("Вредност на завршени", "Completed value")}</span>
                <strong>
                  {completed.reduce((n, a) => n + a.price, 0)} <small>{t("ден.", "MKD")}</small>
                </strong>
                <Tag />
              </div>
            </div>
            <div className="admin-section-title">
              <h3>{t("Следни термини", "Next appointments")}</h3>
              <Button variant="link" onClick={() => setTab("appointments")}>
                {t("Сите термини", "All appointments")}
              </Button>
            </div>
            {appointmentList(upcoming.slice(0, 8))}
          </>
        ) : tab === "appointments" ? (
          <>
            <div className="admin-toolbar">
              <label className="search-field">
                <Search size={16} />
                <input
                  aria-label={t("Пребарај термини", "Search appointments")}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </label>
              <select
                className="form-input"
                aria-label={t("Статус", "Status")}
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="all">{t("Сите статуси", "All statuses")}</option>
                {["pending", "confirmed", "cancelled", "completed"].map((v) => (
                  <option key={v} value={v}>
                    {t(
                      (
                        {
                          pending: "На чекање",
                          confirmed: "Потврден",
                          cancelled: "Откажан",
                          completed: "Завршен",
                        } as Record<string, string>
                      )[v] ?? v,
                      v,
                    )}
                  </option>
                ))}
              </select>
            </div>
            {appointmentList(filtered)}
          </>
        ) : (
          <>
            <div className="admin-toolbar">
              <span>
                {data[tab].length} {t("записи", "items")}
              </span>
              <Button
                onClick={() =>
                  setEditing({
                    entity: tab,
                    row: tab === "salon_settings" ? (data.salon_settings[0] ?? {}) : {},
                  })
                }
              >
                <Plus />
                {tab === "salon_settings"
                  ? t("Измени поставки", "Edit settings")
                  : t("Додај", "Add")}
              </Button>
            </div>
            <div className="admin-items">
              {data[tab].map((item) => {
                const row: Row = item;
                const id = String(row["id"]);
                const title = String(
                  row["name"] ??
                    row["title"] ??
                    row["brand_name"] ??
                    data.employees.find((e) => e.id === row["employee_id"])?.name ??
                    label(tab),
                );
                return (
                  <div className="admin-item" key={id}>
                    <div>
                      <h3>{title}</h3>
                      {tab === "services" && (
                        <p>
                          {row["price"] === null ? "—" : String(row["price"])} {t("ден.", "MKD")} ·{" "}
                          {row["duration"] === null ? "—" : String(row["duration"])}{" "}
                          {t("мин.", "min.")}
                        </p>
                      )}
                      {tab === "working_hours" && (
                        <p>
                          {data.locations.find((l) => l.id === row["location_id"])?.name} ·{" "}
                          {
                            (lang === "mk"
                              ? ["НЕД", "ПОН", "ВТО", "СРЕ", "ЧЕТ", "ПЕТ", "САБ"]
                              : ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"])[
                              Number(row["weekday"])
                            ]
                          }{" "}
                          · {String(row["start_time"]).slice(0, 5)} –{" "}
                          {String(row["end_time"]).slice(0, 5)}
                        </p>
                      )}
                      {(tab === "time_off" || tab === "extra_availability") && (
                        <p>
                          {tab === "extra_availability" && (
                            <>{data.locations.find((l) => l.id === row["location_id"])?.name} · </>
                          )}
                          {appointmentTime(String(row["starts_at"]), lang)} —{" "}
                          {appointmentTime(String(row["ends_at"]), lang)}
                        </p>
                      )}
                      {typeof row["active"] === "boolean" && (
                        <span className="status-tag">
                          {row["active"] ? t("Активно", "Active") : t("Неактивно", "Inactive")}
                        </span>
                      )}
                      {tab === "gallery" && (
                        <p>
                          {String(row["category"])} ·{" "}
                          {row["published"] ? t("Објавено", "Published") : t("Нацрт", "Draft")}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label={t("Измени", "Edit")}
                        onClick={() => setEditing({ entity: tab, row })}
                      >
                        <Pencil />
                      </Button>
                      {tab !== "salon_settings" && (
                        <Button
                          size="icon"
                          variant="ghost"
                          disabled={busy}
                          aria-label={t("Избриши", "Delete")}
                          onClick={async () => {
                            if (
                              !window.confirm(
                                t(`Да го избришеме „${title}“?`, `Delete “${title}”?`),
                              )
                            )
                              return;
                            setBusy(true);
                            try {
                              await remove({ data: { entity: tab, id } });
                              if (tab === "gallery" && row["storage_path"])
                                await supabase.storage
                                  .from("salon-gallery")
                                  .remove([String(row["storage_path"])]);
                              await refresh();
                            } catch (e) {
                              setError(e instanceof Error ? e.message : "Could not delete");
                            } finally {
                              setBusy(false);
                            }
                          }}
                        >
                          <Trash2 />
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
              {data[tab].length === 0 && (
                <div className="empty-state">
                  <h3>{t("Сè започнува со првиот детал.", "It starts with the first detail.")}</h3>
                </div>
              )}
            </div>
          </>
        )}
        {editing && (
          <AdminEditor
            key={`${editing.entity}-${String(editing.row["id"] ?? "new")}`}
            entity={editing.entity}
            row={editing.row}
            data={data}
            close={() => setEditing(null)}
            saved={async () => {
              setEditing(null);
              await refresh();
            }}
          />
        )}
        {appointment && (
          <div className="editor-backdrop">
            <div
              className="editor-panel"
              role="dialog"
              aria-modal="true"
              aria-label={t("Измени термин", "Edit appointment")}
            >
              <div className="editor-heading">
                <h3>{appointment.customer_name}</h3>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Close"
                  onClick={() => {
                    setAppointment(null);
                    setError("");
                  }}
                >
                  <X />
                </Button>
              </div>
              <p>
                {appointment.service_name} · {appointment.reference}
              </p>
              <p>{appointment.notes}</p>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const f = new FormData(e.currentTarget);
                  setBusy(true);
                  setError("");
                  try {
                    await saveAppointment({
                      data: {
                        id: appointment.id,
                        status: String(f.get("status")) as
                          "pending" | "confirmed" | "cancelled" | "completed",
                        employee_id: String(f.get("employee_id")),
                        starts_at: fromZonedTime(
                          String(f.get("starts_at")),
                          "Europe/Skopje",
                        ).toISOString(),
                      },
                    });
                    setAppointment(null);
                    await refresh();
                  } catch (e) {
                    setError(e instanceof Error ? e.message : "Could not save");
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                <label className="field-label">
                  {t("Статус", "Status")}
                  <select name="status" className="form-input" defaultValue={appointment.status}>
                    {["pending", "confirmed", "cancelled", "completed"].map((v) => (
                      <option value={v} key={v}>
                        {t(
                          (
                            {
                              pending: "На чекање",
                              confirmed: "Потврден",
                              cancelled: "Откажан",
                              completed: "Завршен",
                            } as Record<string, string>
                          )[v] ?? v,
                          v,
                        )}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field-label">
                  {t("Специјалист", "Specialist")}
                  <select
                    name="employee_id"
                    className="form-input"
                    defaultValue={appointment.employee_id}
                  >
                    {data.employees.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field-label">
                  {t("Датум и време (Скопје)", "Date & time (Skopje)")}
                  <input
                    name="starts_at"
                    type="datetime-local"
                    className="form-input"
                    defaultValue={formatInTimeZone(
                      appointment.starts_at,
                      "Europe/Skopje",
                      "yyyy-MM-dd'T'HH:mm",
                    )}
                    required
                  />
                </label>
                {error && (
                  <p className="error-note" role="alert">
                    {error}
                  </p>
                )}
                <Button type="submit" disabled={busy}>
                  <Save />
                  {t("Зачувај", "Save")}
                </Button>
              </form>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
function CheckIcon() {
  return <ShieldCheck />;
}
function AdminEditor({
  entity,
  row,
  data,
  close,
  saved,
}: {
  entity: Entity;
  row: Row;
  data: Awaited<ReturnType<typeof getAdminData>>;
  close: () => void;
  saved: () => Promise<void>;
}) {
  const { t } = useSalonLanguage();
  const [form, setForm] = useState<Row>(() =>
    Object.fromEntries(
      fields[entity].map((f) => [
        f.key,
        row[f.key] ??
          (f.type === "checkbox"
            ? true
            : f.type === "services"
              ? []
              : f.type === "number" || f.type === "weekday"
                ? f.nullable
                  ? ""
                  : 0
                : ""),
      ]),
    ),
  );
  const [storagePath, setStoragePath] = useState(String(row["storage_path"] ?? ""));
  const [upload, setUpload] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const save = useServerFn(saveAdminItem);
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    let uploaded = "";
    try {
      const payload: Row = { ...form };
      for (const f of fields[entity]) {
        const v = payload[f.key];
        if (f.nullable && v === "") payload[f.key] = null;
        else if (f.type === "number" || f.type === "weekday") payload[f.key] = Number(v);
        else if (f.type === "datetime")
          payload[f.key] = fromZonedTime(String(v), "Europe/Skopje").toISOString();
      }
      if (entity === "gallery") {
        if (upload) {
          if (
            !["image/jpeg", "image/png", "image/webp"].includes(upload.type) ||
            upload.size > 10 * 1024 * 1024
          )
            throw new Error(
              t("Избери JPG, PNG или WebP до 10 MB.", "Choose JPG, PNG or WebP up to 10 MB."),
            );
          uploaded = `${crypto.randomUUID()}.${upload.type === "image/png" ? "png" : upload.type === "image/webp" ? "webp" : "jpg"}`;
          const r = await supabase.storage.from("salon-gallery").upload(uploaded, upload);
          if (r.error) throw new Error("Upload failed");
          payload["storage_path"] = uploaded;
          payload["url"] = null;
        } else payload["storage_path"] = storagePath || null;
        if (!payload["url"] && !payload["storage_path"])
          throw new Error(t("Додај фотографија.", "Add a photo."));
      }
      const parsed = entitySchemas[entity].safeParse(payload);
      if (!parsed.success)
        throw new Error(
          t("Провери ги полињата: ", "Check fields: ") +
            parsed.error.issues.map((i) => i.path.join(".")).join(", "),
        );
      await save({
        data: { entity, ...(typeof row["id"] === "string" ? { id: row["id"] } : {}), payload },
      });
      if (upload && storagePath) await supabase.storage.from("salon-gallery").remove([storagePath]);
      await saved();
    } catch (e) {
      if (uploaded) await supabase.storage.from("salon-gallery").remove([uploaded]);
      setError(e instanceof Error ? e.message : "Could not save");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="editor-backdrop">
      <div
        className="editor-panel"
        role="dialog"
        aria-modal="true"
        aria-label={t(...entityLabels[entity])}
      >
        <div className="editor-heading">
          <h3>{t(...entityLabels[entity])}</h3>
          <Button variant="ghost" size="icon" aria-label="Close" onClick={close}>
            <X />
          </Button>
        </div>
        <form onSubmit={submit}>
          <div className="form-grid">
            {fields[entity].map((f) => {
              const v = form[f.key];
              const value = typeof v === "string" || typeof v === "number" ? v : "";
              const set = (value: unknown) => setForm({ ...form, [f.key]: value });
              return (
                <label
                  className={`field-label ${f.type === "textarea" || f.type === "services" ? "form-full" : ""}`}
                  key={f.key}
                >
                  {f.type === "checkbox" ? (
                    <span className="checkbox-field">
                      <input
                        type="checkbox"
                        checked={Boolean(v)}
                        onChange={(e) => set(e.target.checked)}
                      />
                      {t(f.mk, f.en)}
                    </span>
                  ) : (
                    <>
                      {t(f.mk, f.en)}
                      {f.type === "textarea" ? (
                        <textarea
                          rows={3}
                          maxLength={5000}
                          className="form-input"
                          value={value}
                          onChange={(e) => set(e.target.value)}
                        />
                      ) : ["category", "employee", "weekday", "location"].includes(f.type) ? (
                        <select
                          className="form-input"
                          value={value}
                          onChange={(e) => set(e.target.value)}
                        >
                          <option value="">—</option>
                          {f.type === "weekday"
                            ? [
                                "Недела",
                                "Понеделник",
                                "Вторник",
                                "Среда",
                                "Четврток",
                                "Петок",
                                "Сабота",
                              ].map((d, i) => (
                                <option key={d} value={i}>
                                  {t(
                                    d,
                                    [
                                      "Sunday",
                                      "Monday",
                                      "Tuesday",
                                      "Wednesday",
                                      "Thursday",
                                      "Friday",
                                      "Saturday",
                                    ][i] ?? d,
                                  )}
                                </option>
                              ))
                            : (f.type === "category"
                                ? data.categories
                                : f.type === "location"
                                  ? data.locations
                                  : data.employees
                              ).map((c) => (
                                <option value={c.id} key={c.id}>
                                  {c.name}
                                </option>
                              ))}
                        </select>
                      ) : f.type === "services" ? (
                        <div className="checkbox-group">
                          {data.services.map((s) => (
                            <span className="checkbox-field" key={s.id}>
                              <input
                                type="checkbox"
                                checked={Array.isArray(v) && v.includes(s.id)}
                                onChange={(e) =>
                                  set(
                                    e.target.checked
                                      ? [...(Array.isArray(v) ? v : []), s.id]
                                      : (Array.isArray(v) ? v : []).filter((id) => id !== s.id),
                                  )
                                }
                              />
                              {s.name}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <input
                          className="form-input"
                          type={f.type === "datetime" ? "datetime-local" : f.type}
                          maxLength={2000}
                          value={
                            f.type === "datetime" && value
                              ? formatInTimeZone(
                                  String(value).includes("Z")
                                    ? String(value)
                                    : fromZonedTime(String(value), "Europe/Skopje"),
                                  "Europe/Skopje",
                                  "yyyy-MM-dd'T'HH:mm",
                                )
                              : value
                          }
                          onChange={(e) => set(e.target.value)}
                        />
                      )}
                    </>
                  )}
                </label>
              );
            })}
            {entity === "gallery" && (
              <label className="field-label form-full">
                {t("Прикачи фотографија", "Upload photo")}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="form-input"
                  onChange={(e) => setUpload(e.target.files?.[0] ?? null)}
                />
                {storagePath && (
                  <span className="text-muted-foreground text-xs">
                    {t("Фотографија е прикачена", "Photo attached")}
                  </span>
                )}
              </label>
            )}
          </div>
          {error && (
            <p className="error-note" role="alert">
              {error}
            </p>
          )}
          <div className="editor-actions">
            <Button type="button" variant="outline" onClick={close}>
              {t("Откажи", "Cancel")}
            </Button>
            <Button type="submit" disabled={busy}>
              <Save />
              {busy ? t("Се зачувува…", "Saving…") : t("Зачувај", "Save")}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
