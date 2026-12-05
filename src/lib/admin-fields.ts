import { entityNames } from "./salon-schema";
export type Entity = (typeof entityNames)[number];
export type Field = {
  key: string;
  mk: string;
  en: string;
  type:
    | "text"
    | "textarea"
    | "number"
    | "checkbox"
    | "location"
    | "category"
    | "employee"
    | "services"
    | "time"
    | "datetime"
    | "weekday";
  nullable?: boolean;
};
const f = (
  key: string,
  mk: string,
  en: string,
  type: Field["type"] = "text",
  nullable = false,
): Field => ({ key, mk, en, type, nullable });
export const entityLabels: Record<Entity, [string, string]> = {
  locations: ["Локации", "Locations"],
  services: ["Услуги", "Services"],
  categories: ["Категории", "Categories"],
  employees: ["Тим", "Team"],
  working_hours: ["Работно време", "Working hours"],
  extra_availability: ["Дополнителни слободни термини", "Extra availability"],
  time_off: ["Паузи и отсуства", "Breaks & time off"],
  offers: ["Понуди", "Offers"],
  gallery: ["Галерија", "Gallery"],
  salon_settings: ["Поставки", "Settings"],
};
export const fields: Record<Entity, Field[]> = {
  locations: [
    f("name", "Име", "Name"),
    f("name_en", "Име (EN)", "Name (EN)"),
    f("address", "Адреса", "Address"),
    f("phone", "Телефон", "Phone"),
    f("opening_hours", "Работно време", "Opening hours", "textarea"),
    f("opening_hours_en", "Работно време (EN)", "Opening hours (EN)", "textarea"),
    f("instagram", "Instagram (https)", "Instagram (https)"),
    f("facebook", "Facebook (https)", "Facebook (https)"),
    f("viber", "Viber", "Viber"),
    f("active", "Објавена", "Published", "checkbox"),
  ],
  services: [
    f("name", "Име", "Name"),
    f("name_en", "Име (EN)", "Name (EN)"),
    f("category_id", "Категорија", "Category", "category", true),
    f("price", "Цена (ден.)", "Price (MKD)", "number", true),
    f("duration", "Времетраење (минути)", "Duration (minutes)", "number", true),
    f("description", "Опис", "Description", "textarea"),
    f("description_en", "Опис (EN)", "Description (EN)", "textarea"),
    f("image_url", "Фотографија (https)", "Photo (https)", "text", true),
    f("active", "Објавена", "Published", "checkbox"),
  ],
  categories: [
    f("name", "Име", "Name"),
    f("name_en", "Име (EN)", "Name (EN)"),
    f("sort_order", "Редослед", "Order", "number"),
  ],
  employees: [
    f("name", "Име", "Name"),
    f("active", "Активен", "Active", "checkbox"),
    f("service_ids", "Услуги", "Services", "services"),
  ],
  working_hours: [
    f("location_id", "Локација", "Location", "location"),
    f("employee_id", "Вработен", "Employee", "employee"),
    f("weekday", "Ден", "Day", "weekday"),
    f("start_time", "Од", "From", "time"),
    f("end_time", "До", "Until", "time"),
  ],
  time_off: [
    f("employee_id", "Вработен", "Employee", "employee"),
    f("starts_at", "Почеток (Скопје)", "Start (Skopje)", "datetime"),
    f("ends_at", "Крај (Скопје)", "End (Skopje)", "datetime"),
  ],
  extra_availability: [
    f("location_id", "Локација", "Location", "location"),
    f("employee_id", "Вработен", "Employee", "employee"),
    f("starts_at", "Почеток (Скопје)", "Start (Skopje)", "datetime"),
    f("ends_at", "Крај (Скопје)", "End (Skopje)", "datetime"),
  ],
  offers: [
    f("title", "Наслов", "Title"),
    f("title_en", "Наслов (EN)", "Title (EN)"),
    f("description", "Опис", "Description", "textarea"),
    f("description_en", "Опис (EN)", "Description (EN)", "textarea"),
    f("active", "Активна", "Active", "checkbox"),
  ],
  gallery: [
    f("title", "Наслов", "Title"),
    f("title_en", "Наслов (EN)", "Title (EN)"),
    f("category", "Категорија", "Category"),
    f("url", "Фотографија (https)", "Photo (https)", "text", true),
    f("before_url", "Пред (https)", "Before (https)", "text", true),
    f("published", "Објавена", "Published", "checkbox"),
  ],
  salon_settings: [
    f("brand_name", "Име на салон", "Salon name"),
    f("about", "За нас", "About", "textarea"),
    f("about_en", "За нас (EN)", "About (EN)", "textarea"),
    f("address", "Адреса", "Address"),
    f("phone", "Телефон", "Phone"),
    f("opening_hours", "Работно време", "Opening hours", "textarea"),
    f("opening_hours_en", "Работно време (EN)", "Opening hours (EN)", "textarea"),
    f("instagram", "Instagram (https)", "Instagram (https)"),
    f("facebook", "Facebook (https)", "Facebook (https)"),
    f("viber", "Viber", "Viber"),
    f("hero_url", "Главна фотографија (https)", "Cover photo (https)"),
    f("logo_url", "Лого (https)", "Logo (https)"),
  ],
};
