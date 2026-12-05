import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import {
  bookingSchema,
  slotSchema,
  adminChangeSchema,
  entitySchemas,
  entityNames,
} from "./salon-schema";
export const getSalon = createServerFn({ method: "GET" }).handler(async () => {
  const { publicClient } = await import("./salon.server");
  const db = publicClient();
  const [settings, services, categories, employees, gallery, offers, locations, hours] =
    await Promise.all([
      db.from("salon_settings").select("*").single(),
      db.from("services").select("*").order("created_at"),
      db.from("categories").select("*").order("sort_order"),
      db.from("employees").select("*"),
      db.from("gallery").select("*").order("created_at", { ascending: false }),
      db.from("offers").select("*"),
      db.from("locations").select("*"),
      db.from("working_hours").select("*"),
    ]);
  if (settings.error) throw new Error("Salon information could not load");
  const photos = await Promise.all(
    (gallery.data ?? []).map(async (g) => {
      if (!g.storage_path) return g;
      const signed = await db.storage.from("salon-gallery").createSignedUrl(g.storage_path, 3600);
      return { ...g, url: signed.data?.signedUrl ?? null };
    }),
  );
  return {
    settings: settings.data,
    services: services.data ?? [],
    categories: categories.data ?? [],
    employees: employees.data ?? [],
    gallery: photos,
    offers: offers.data ?? [],
    locations: locations.data ?? [],
    hours: hours.data ?? [],
  };
});
export const getSlots = createServerFn({ method: "POST" })
  .inputValidator(slotSchema)
  .handler(async ({ data }) => {
    const { publicClient } = await import("./salon.server");
    const result = await publicClient().rpc("location_slots", {
      _location: data.location,
      _service: data.service,
      _date: data.date,
      ...(data.employee ? { _employee: data.employee } : {}),
    });
    if (result.error) throw new Error("Availability could not load");
    return result.data;
  });
export const bookAppointment = createServerFn({ method: "POST" })
  .inputValidator(bookingSchema)
  .handler(async ({ data }) => {
    const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
    const token = getRequestHeader("authorization")?.replace(/^Bearer /, "");
    let userId: null | string = null;
    if (token) {
      const u = await db.auth.getUser(token);
      if (u.error) throw new Error("Please sign in again");
      userId = u.data.user?.id ?? null;
    }
    const hash = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(
        (getRequestHeader("cf-connecting-ip") ?? getRequestHeader("x-forwarded-for") ?? "local") +
          "|" +
          data.email.toLowerCase(),
      ),
    );
    const rateKey = Array.from(new Uint8Array(hash))
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("");
    const rate = await db.rpc("check_booking_rate", { _key: rateKey });
    if (rate.error || !rate.data) throw new Error("Too many booking attempts. Please try later.");
    const { data: s } = await db
      .from("services")
      .select("*")
      .eq("id", data.service_id)
      .eq("active", true)
      .single();
    if (!s || !s.duration || s.price === null)
      throw new Error("This service is not available for online booking");
    const ends_at = new Date(new Date(data.starts_at).getTime() + s.duration * 60000).toISOString();
    const r = await db
      .from("appointments")
      .insert({
        ...data,
        email: data.email.toLowerCase(),
        service_name: s.name,
        price: s.price,
        duration: s.duration,
        ends_at,
        user_id: userId,
      })
      .select("reference,status,starts_at,service_name")
      .single();
    if (r.error)
      throw new Error("This time is no longer available. Please choose another appointment.");
    return r.data;
  });
export const getAvailableDates = createServerFn({ method: "POST" })
  .inputValidator(slotSchema)
  .handler(async ({ data }) => {
    const { publicClient } = await import("./salon.server");
    const result = await publicClient().rpc("location_available_dates", {
      _location: data.location,
      _service: data.service,
      _month: data.date,
      ...(data.employee ? { _employee: data.employee } : {}),
    });
    if (result.error) throw new Error("Calendar availability could not load");
    return result.data.map((row) => row.date);
  });
export const getMyBookings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const token = getRequestHeader("authorization")?.replace(/^Bearer /, "");
    if (!token) throw new Error("Sign in required");
    const { data: u, error } = await context.supabase.auth.getUser(token);
    if (error || !u.user) throw new Error("Sign in required");
    if (u.user.email && u.user.email_confirmed_at) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      await supabaseAdmin
        .from("appointments")
        .update({ user_id: context.userId })
        .is("user_id", null)
        .eq("email", u.user.email.toLowerCase());
    }
    const r = await context.supabase
      .from("appointments")
      .select("*")
      .eq("user_id", context.userId)
      .order("starts_at", { ascending: false });
    if (r.error) throw new Error("Could not load appointments");
    return r.data;
  });
export const cancelMyBooking = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid() }))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const r = await supabaseAdmin
      .from("appointments")
      .update({ status: "cancelled" })
      .eq("id", data.id)
      .eq("user_id", context.userId)
      .in("status", ["pending", "confirmed"])
      .gt("starts_at", new Date().toISOString())
      .select("id");
    if (r.error || !r.data?.length) throw new Error("This appointment cannot be cancelled");
    return { ok: true };
  });
export const getAdminData = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const role = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!role.data) throw new Error("Administrator access required");
    const db = context.supabase;
    const [
      services,
      categories,
      employees,
      working_hours,
      time_off,
      offers,
      gallery,
      salon_settings,
      appointments,
      locations,
      extra_availability,
    ] = await Promise.all([
      db.from("services").select("*"),
      db.from("categories").select("*"),
      db.from("employees").select("*"),
      db.from("working_hours").select("*"),
      db.from("time_off").select("*"),
      db.from("offers").select("*"),
      db.from("gallery").select("*"),
      db.from("salon_settings").select("*"),
      db.from("appointments").select("*").order("starts_at", { ascending: false }).limit(500),
      db.from("locations").select("*"),
      db.from("extra_availability").select("*").order("starts_at"),
    ]);
    return {
      services: services.data ?? [],
      categories: categories.data ?? [],
      employees: employees.data ?? [],
      working_hours: working_hours.data ?? [],
      time_off: time_off.data ?? [],
      offers: offers.data ?? [],
      gallery: gallery.data ?? [],
      salon_settings: salon_settings.data ?? [],
      appointments: appointments.data ?? [],
      locations: locations.data ?? [],
      extra_availability: extra_availability.data ?? [],
    };
  });
export const saveAdminItem = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(adminChangeSchema)
  .handler(async ({ data, context }) => {
    const role = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!role.data) throw new Error("Administrator access required");
    const db = context.supabase;
    let result;
    switch (data.entity) {
      case "locations":
        result = await db.from("locations").upsert({
          ...entitySchemas.locations.parse(data.payload),
          ...(data.id ? { id: data.id } : {}),
        });
        break;
      case "services":
        result = await db.from("services").upsert({
          ...entitySchemas.services.parse(data.payload),
          ...(data.id ? { id: data.id } : {}),
        });
        break;
      case "categories":
        result = await db.from("categories").upsert({
          ...entitySchemas.categories.parse(data.payload),
          ...(data.id ? { id: data.id } : {}),
        });
        break;
      case "employees":
        result = await db.from("employees").upsert({
          ...entitySchemas.employees.parse(data.payload),
          ...(data.id ? { id: data.id } : {}),
        });
        break;
      case "working_hours":
        result = await db.from("working_hours").upsert({
          ...entitySchemas.working_hours.parse(data.payload),
          ...(data.id ? { id: data.id } : {}),
        });
        break;
      case "time_off":
        result = await db.from("time_off").upsert({
          ...entitySchemas.time_off.parse(data.payload),
          ...(data.id ? { id: data.id } : {}),
        });
        break;
      case "extra_availability":
        result = await db.from("extra_availability").upsert({
          ...entitySchemas.extra_availability.parse(data.payload),
          ...(data.id ? { id: data.id } : {}),
        });
        break;
      case "offers":
        result = await db.from("offers").upsert({
          ...entitySchemas.offers.parse(data.payload),
          ...(data.id ? { id: data.id } : {}),
        });
        break;
      case "gallery":
        result = await db.from("gallery").upsert({
          ...entitySchemas.gallery.parse(data.payload),
          ...(data.id ? { id: data.id } : {}),
        });
        break;
      case "salon_settings":
        result = await db
          .from("salon_settings")
          .upsert({ ...entitySchemas.salon_settings.parse(data.payload), id: 1 });
        break;
    }
    if (result.error)
      throw new Error("Could not save. Check required fields and schedule conflicts.");
    return { ok: true };
  });
export const deleteAdminItem = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({ entity: z.enum(entityNames).exclude(["salon_settings"]), id: z.string().uuid() }),
  )
  .handler(async ({ data, context }) => {
    const role = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!role.data) throw new Error("Administrator access required");
    const r = await context.supabase.from(data.entity).delete().eq("id", data.id);
    if (r.error) throw new Error("This item is linked to appointments. Deactivate it instead.");
    return { ok: true };
  });
export const updateAppointment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      id: z.string().uuid(),
      status: z.enum(["pending", "confirmed", "cancelled", "completed"]),
      starts_at: z.string().datetime({ offset: true }),
      employee_id: z.string().uuid(),
    }),
  )
  .handler(async ({ data, context }) => {
    const role = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!role.data) throw new Error("Administrator access required");
    const { data: a } = await context.supabase
      .from("appointments")
      .select("duration")
      .eq("id", data.id)
      .single();
    if (!a) throw new Error("Appointment not found");
    const r = await context.supabase
      .from("appointments")
      .update({
        status: data.status,
        employee_id: data.employee_id,
        starts_at: data.starts_at,
        ends_at: new Date(new Date(data.starts_at).getTime() + a.duration * 60000).toISOString(),
      })
      .eq("id", data.id);
    if (r.error) throw new Error("Appointment conflicts with availability");
    return { ok: true };
  });
