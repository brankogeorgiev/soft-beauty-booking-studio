<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.

<!-- LOVABLE:END -->

## Salon architecture

- Keep public salon content in the shared salon query and bilingual context, with separate content routes; this makes admin updates consistent across pages.
- Booking availability and conflict protection live in PostgreSQL with Europe/Skopje scheduling; the database must reject overlapping reservations even under simultaneous requests.
- Use validated server functions for booking and admin changes, with server-verified separate roles; public signup must never assign administrator access.
- Gallery uploads remain private, with published-row storage policies and short-lived signed display URLs; workspace privacy restrictions must not be bypassed.
- Customer contact details belong to appointments, and guest history is claimed only after email ownership is verified; public reads must never expose booking details.
- Locations own contact information and employee-day working-hour assignments; appointments are location-scoped while employee overlap protection remains global across branches.
- Date-specific extra availability augments weekly shifts through the same PostgreSQL slot and reservation validation paths; this keeps calendar results and booking acceptance consistent.
