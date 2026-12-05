import { describe, it, expect } from "vitest";
import { bookingSchema, entitySchemas, intervalsOverlap, canManageSalon, passwordSchema } from "@/lib/salon-schema";
const first = "10000000-0000-0000-0000-000000000001";
const second = "10000000-0000-0000-0000-000000000002";
describe("salon rules", () => {
  it("accepts any password with six or more characters", () => {
    for (const password of ["123456", "aaaaaa", "      ", "abcdef", "a".repeat(129)]) {
      expect(passwordSchema.safeParse(password).success).toBe(true);
    }
    expect(passwordSchema.safeParse("12345").success).toBe(false);
  });
  it("supports multiple separately editable locations", () => {
    const a = entitySchemas.locations.parse({
      name: "Centar",
      name_en: "Centar",
      address: "First branch",
      phone: "",
      opening_hours: "09–17",
      opening_hours_en: "09–17",
      instagram: "",
      facebook: "",
      viber: "",
      active: true,
    });
    const b = entitySchemas.locations.parse({
      ...a,
      name: "Second branch",
      address: "Second address",
    });
    expect(a.address).toBe("First branch");
    expect(b.address).toBe("Second address");
  });
  it("requires a location on every guest booking", () => {
    const booking = {
      customer_name: "Test",
      email: "test@example.com",
      phone: "+38970123456",
      notes: "",
      service_id: first,
      employee_id: second,
      starts_at: "2026-12-10T10:00:00Z",
    };
    expect(bookingSchema.safeParse(booking).success).toBe(false);
    expect(bookingSchema.parse({ ...booking, location_id: first }).location_id).toBe(first);
  });
  it("denies customers administrator management", () => {
    expect(canManageSalon("user")).toBe(false);
    expect(canManageSalon("admin")).toBe(true);
  });
  it("prevents overlaps but permits consecutive appointments", () => {
    expect(
      intervalsOverlap(
        "2026-12-10T10:00:00Z",
        "2026-12-10T11:00:00Z",
        "2026-12-10T10:45:00Z",
        "2026-12-10T11:45:00Z",
      ),
    ).toBe(true);
    expect(
      intervalsOverlap(
        "2026-12-10T10:00:00Z",
        "2026-12-10T11:00:00Z",
        "2026-12-10T11:00:00Z",
        "2026-12-10T12:00:00Z",
      ),
    ).toBe(false);
  });
  it("requires working hours to name a branch", () => {
    expect(
      entitySchemas.working_hours.safeParse({
        employee_id: first,
        weekday: 1,
        start_time: "09:00",
        end_time: "17:00",
      }).success,
    ).toBe(false);
    expect(
      entitySchemas.working_hours.parse({
        location_id: second,
        employee_id: first,
        weekday: 1,
        start_time: "09:00",
        end_time: "17:00",
      }).location_id,
    ).toBe(second);
  });
  it("requires extra available times to name the studio", () => {
    const window = {
      employee_id: first,
      starts_at: "2026-12-10T09:00:00Z",
      ends_at: "2026-12-10T12:00:00Z",
    };
    expect(entitySchemas.extra_availability.safeParse(window).success).toBe(false);
    expect(
      entitySchemas.extra_availability.parse({ ...window, location_id: second }).location_id,
    ).toBe(second);
  });
  it("rejects extra availability that ends before it starts", () => {
    expect(
      entitySchemas.extra_availability.safeParse({
        location_id: second,
        employee_id: first,
        starts_at: "2026-12-10T12:00:00Z",
        ends_at: "2026-12-10T09:00:00Z",
      }).success,
    ).toBe(false);
  });
});
