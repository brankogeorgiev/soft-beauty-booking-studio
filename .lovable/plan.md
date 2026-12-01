# Soft Beauty Salon website

## Visual direction
- Build a polished, mobile-first website inspired by the salon’s Instagram: ivory and nude backgrounds, restrained gold details, pink brand accents, elegant Cyrillic-compatible typography, and clear salon photography.
- Make Soft Beauty Salon prominent on the first screen, with a full-width photo and a clear appointment button. Use editorial layouts rather than generic cards.
- Default to Macedonian, with an English language switch across public pages and booking screens.
- Use available salon photos where accessible; request originals for any missing logo or portfolio images. Do not present generated photography as actual salon work.

## Public pages
- **Home:** featured services, active offers, salon introduction, portfolio highlights, and genuine testimonials when supplied. Do not invent reviews or credentials.
- **Services & Pricing:** categories, descriptions, MKD prices, and treatment durations. Start with the Instagram’s manicure/pedicure focus where details can be verified; admins can add any service or category, including hair and makeup.
- **About:** editable salon story and team information; publish only confirmed staff details.
- **Gallery:** filterable portfolio with enlarged photos and before/after pairs when supplied.
- **Book an Appointment:** service, staff preference, date, available time, and contact details, with a summary before submission.
- **Contact:** confirmed address, hours, map, phone, Instagram, and Facebook/Viber links when provided.
- Give every page its own search and social-sharing metadata, with local-search information based on verified business details.

## Booking and customer accounts
- Allow guest booking without registration. Persist every booking and show a booking reference and its actual status.
- Calculate available slots from service duration, qualified employees, working hours, breaks, time off, and existing appointments, using the Europe/Skopje timezone.
- Prevent overlapping appointments at the database level, including simultaneous booking requests and admin rescheduling. “Any available staff” assigns a qualified available employee safely.
- New bookings reserve the selected slot and appear as awaiting confirmation until an admin confirms them. Canceled bookings release their slots.
- Offer optional email/password accounts for viewing and managing their own bookings. Use built-in accounts only, with no separate customer profile table; contact details belong to bookings.
- Keep account confirmation and password recovery explicit. Link guest bookings to an account only through verified ownership, not an anonymous email lookup.
- Show booking confirmations and status updates in the website. Enable email confirmations, cancellation notices, and owner alerts only after email sending is available and the owner’s recipient address is supplied. Do not claim delivery until a test succeeds.

## Administrator dashboard
- Secure admin sign-in with server-validated permissions. Customer accounts must never gain admin access by registering.
- Overview with upcoming appointments and booking statistics.
- Create, edit, and remove services, categories, prices, durations, and special offers. Preserve historical booking details when a service changes or is retired.
- View, confirm, cancel, and reschedule appointments with conflict checks.
- Manage employees, service assignments, working hours, breaks, and time off.
- Upload, organize, and remove gallery images.
- Edit public copy in both languages, contact information, studio details, and branding.
- Establish the first administrator through a trusted setup step, never public signup or hardcoded credentials.

## Technical approach
- Keep the existing TanStack Start application and create separate public pages, a public account/recovery flow, and protected customer/admin areas.
- Enable Lovable Cloud during implementation for built-in accounts, database, and image storage. Keep extra profile data out of the schema and store admin roles separately from accounts.
- Use validated server operations, scoped database policies, safe image-upload permissions, and database-enforced appointment conflicts. Anonymous visitors cannot read customer contact details or booking records.
- Store editable salon content centrally so admin changes appear on the public website. Keep draft/unverified services out of bookable availability.
- Email sending requires a paid plan and a verified owned domain; domain verification alone does not activate notification delivery.

## Delivery and verification
1. Build the public pages and cohesive visual system.
2. Connect persistent salon content, booking availability, guest booking, and optional accounts.
3. Build the administrator dashboard and wire each editing and scheduling action.
4. Verify mobile and desktop layouts and real saved flows: guest booking, account booking history, admin confirmation/rescheduling, service edits, and image uploads.
5. Add tests for overlapping and simultaneous bookings, availability boundaries, and customer/admin access restrictions.

## Details needed before launch
- Confirm exact address, phone, business hours, service prices/durations, staff, and any Facebook/Viber destinations not verifiable from Instagram.
- Supply genuine testimonials and missing original salon media if those sections should appear.
- Identify the first administrator and provide an owner notification email; complete domain verification if email notifications are wanted.
- Missing business details will remain unpublished rather than being invented; the admin can fill them in.