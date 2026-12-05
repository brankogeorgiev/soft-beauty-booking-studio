import { z } from "zod";
export const passwordSchema = z.string().min(6);
export const contactSchema = z.object({
  customer_name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d\s()-]{6,30}$/),
  notes: z.string().trim().max(1000).default(""),
});
export const bookingSchema = contactSchema.extend({
  location_id: z.string().guid(),
  service_id: z.string().guid(),
  employee_id: z.string().guid(),
  starts_at: z.string().datetime({ offset: true }),
});
export const slotSchema = z.object({
  location: z.string().guid(),
  service: z.string().guid(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  employee: z.string().guid().nullable(),
});
const text = z.string().trim().max(5000);
const name = text.min(1).max(150);
const url = z
  .string()
  .max(2000)
  .refine((s) => !s || /^https:\/\//.test(s), "Use an https link");
export const entitySchemas = {
  locations: z.object({
    name,
    name_en: text,
    address: text,
    phone: z.string().max(30),
    opening_hours: text,
    opening_hours_en: text,
    instagram: url,
    facebook: url,
    viber: z
      .string()
      .max(200)
      .refine((s) => !s || /^viber:\/\//.test(s)),
    active: z.boolean(),
  }),
  services: z.object({
    name,
    name_en: text,
    description: text,
    description_en: text,
    price: z.number().int().min(0).nullable(),
    duration: z.number().int().min(5).max(480).nullable(),
    category_id: z.string().guid().nullable(),
    active: z.boolean(),
    image_url: url.nullable(),
  }),
  categories: z.object({ name, name_en: text, sort_order: z.number().int() }),
  employees: z.object({ name, active: z.boolean(), service_ids: z.array(z.string().guid()) }),
  working_hours: z
    .object({
      location_id: z.string().guid(),
      employee_id: z.string().guid(),
      weekday: z.number().int().min(0).max(6),
      start_time: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/),
      end_time: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/),
    })
    .refine((s) => s.end_time > s.start_time),
  extra_availability: z
    .object({
      location_id: z.string().guid(),
      employee_id: z.string().guid(),
      starts_at: z.string().datetime({ offset: true }),
      ends_at: z.string().datetime({ offset: true }),
    })
    .refine((s) => s.ends_at > s.starts_at),
  time_off: z
    .object({
      employee_id: z.string().guid(),
      starts_at: z.string().datetime({ offset: true }),
      ends_at: z.string().datetime({ offset: true }),
    })
    .refine((s) => s.ends_at > s.starts_at),
  offers: z.object({
    title: name,
    title_en: text,
    description: text,
    description_en: text,
    active: z.boolean(),
  }),
  gallery: z.object({
    title: text,
    title_en: text,
    category: text,
    url: url.nullable(),
    storage_path: z.string().max(500).nullable(),
    before_url: url.nullable(),
    published: z.boolean(),
  }),
  salon_settings: z.object({
    brand_name: name,
    about: text,
    about_en: text,
    address: text,
    phone: z.string().max(30),
    opening_hours: text,
    opening_hours_en: text,
    instagram: url,
    facebook: url,
    viber: z
      .string()
      .max(200)
      .refine((s) => !s || /^viber:\/\//.test(s)),
    hero_url: url,
    logo_url: url,
  }),
};
export const entityNames = [
  "locations",
  "services",
  "categories",
  "employees",
  "working_hours",
  "extra_availability",
  "time_off",
  "offers",
  "gallery",
  "salon_settings",
] as const;
export const adminChangeSchema = z.object({
  entity: z.enum(entityNames),
  id: z.string().guid().optional(),
  payload: z.record(z.string(), z.unknown()),
});
export function intervalsOverlap(aStart: string, aEnd: string, bStart: string, bEnd: string) {
  return new Date(aStart) < new Date(bEnd) && new Date(bStart) < new Date(aEnd);
}
export function canManageSalon(role: string) {
  return role === "admin";
}
