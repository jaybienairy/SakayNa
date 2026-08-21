# Phase 2 — Database Design

## Entity relationship diagram

```
auth.users 1──1 profiles 1──1 user_accounts
                   │
                   ├──< user_roles
                   ├──0..1 residents ──< emergency_requests 1──1 request_locations
                   └──0..1 drivers   ──< assignments >──1 vehicles
                                          │       │
                                          │       └──< driver_location_history
                                          └──< trip_history >──1 emergency_requests

emergency_requests ──< request_notes
emergency_requests ──< request_attachments
emergency_requests ──< notifications
drivers 1──1 driver_current_locations
vehicles ──< vehicle_status_history
profiles ──< audit_logs
request_categories 1──< emergency_requests
```

## Tables, columns, and key decisions

| Table | Primary columns | Relationships and design decision |
| --- | --- | --- |
| `profiles` | `id uuid`, name, phone, barangay, timestamps | Extends `auth.users`; keeps application identity separate from Supabase-managed credentials. |
| `user_accounts` | `user_id`, state, reason, changed-by/time | Separates administrative account suspension from editable public profile data. |
| `user_roles` | `(user_id, role)`, assignment/revocation audit | Allows a user to hold multiple roles while preserving role history. Active roles have `revoked_at IS NULL`. |
| `residents` | `user_id`, emergency contact, accessibility notes | One-to-one role detail table; limits medical/accessibility information to the resident domain. |
| `drivers` | `user_id`, employee/license identifiers, expiry, duty/verification status | One-to-one driver detail table; operational verification is explicit and cannot be self-issued. |
| `request_categories` | small identity key, code, label, activation/order | Controlled lookup table avoids hard-coded category strings and supports reporting. |
| `vehicles` | UUID, plate, type, capacities, equipment, status, current driver | Current operational state is fast to query; strict capacity checks prevent invalid resources. |
| `vehicle_status_history` | vehicle, before/after status, actor/time/reason | Append-only operational history; the current vehicle row remains fast for dispatch. |
| `emergency_requests` | UUID, public reference, resident, category, priority/status, contact, needs, timestamps | Main coordination aggregate. UUID prevents enumeration; friendly reference is safe to share. |
| `request_locations` | request PK, address/barangay/landmark, lat/lon/source | One current pickup location per request; coordinates are kept separate so PII access can be controlled precisely. |
| `assignments` | request, driver, vehicle, status, dispatcher/time fields | Joins request and resources. Partial unique indexes prevent simultaneous active assignment of one request, driver, or vehicle. |
| `trip_history` | request, optional assignment, before/after status, actor, time | Append-only request/trip timeline generated for request state changes. |
| `request_notes` | request, author, body, resident visibility | Separates internal dispatch notes from the resident-visible timeline. |
| `driver_current_locations` | driver PK, coordinates, accuracy, timestamp | One latest point per driver makes live map reads bounded and inexpensive. |
| `driver_location_history` | driver, optional assignment, coordinates, timestamp | Retained operational history; it can later be range-partitioned by month without changing clients. |
| `notifications` | recipient, linked request/assignment, type/channel/status, read time | Durable in-app notification inbox; email is optional and no paid SMS is assumed. |
| `request_attachments` | request, uploader, storage path/type/size | Metadata only. Private Supabase Storage objects hold file bytes. |
| `audit_logs` | actor, action, entity table/id, non-sensitive metadata, time | Immutable administrative trail without copying sensitive request contents. |

All primary identifiers are UUIDs except append-only high-volume event IDs, which use `bigint` identities. UUIDs are appropriate for public-facing records and distributed writes; bigint is compact and index-efficient for ordered histories.

## Foreign keys and constraints

Every dependent table has an explicit foreign key. Transactional records use `RESTRICT` when deletion would destroy operational history (`emergency_requests` to resident, assignments to driver/vehicle) and `CASCADE` for data that should disappear with a deleted request (location, notes, attachments). Historical actors use `SET NULL` so a removed account does not erase accountability.

Check constraints enforce valid coordinate ranges, acceptable lengths, contact pairing, capacities, lifecycle timestamps, attachment size, and legal state-dependent fields. Application/server validation complements these rules; it does not replace them.

The database records the full request lifecycle: `submitted → under_review → awaiting_dispatch → assigned → accepted → en_route → arrived → transporting → completed`, with allowed exits to `cancelled`, `unable_to_fulfill`, and `escalated`. Phase 3 will invoke only role-aware server-side use cases for transitions; every update is atomic with its history event through the database trigger.

## Index and scalability strategy

- Partial indexes serve the hot paths: dispatch queue, available vehicles, verified drivers, unread notifications, and active assignments.
- Composite indexes place the filtering column first and order by the normal timeline column, eliminating expensive sorts for active queues.
- A one-row current-location table prevents a dispatcher map from reading all historical GPS points.
- History tables use `bigint` keys and time indexes. `driver_location_history` is designed for monthly partitioning and retention deletion when city volume warrants it.
- The schema avoids database-wide JSON documents for core fields; only low-risk audit metadata uses `jsonb`. This preserves constraint strength and query/index quality.
- Latitude/longitude are stored as decimal values for simple, portable free-tier operation. If proximity searches become a measured bottleneck, add PostGIS and a GiST geography index in a dedicated, reviewed migration.

## Row Level Security design

RLS is enabled for every application table. Security-definer helper functions (`has_active_role`, `is_operations_staff`, `owns_request`, and `is_assigned_driver`) avoid circular policy queries and consistently enforce that suspended users have no operational role privileges.

| Actor | Permitted data access |
| --- | --- |
| Resident | Own profile, role detail, own requests/locations/attachments, resident-visible notes, own assignments/timeline, and own notifications. Can create a standard submitted request and cancel an unassigned request. |
| Driver | Own profile/driver data; available vehicle list; own assignments and their request/location/timeline; writes only own current/history location rows. |
| Dispatcher | Operational requests, residents, drivers, vehicles, assignments, locations, notes, notifications, and status history. Cannot alter roles or account state. |
| Administrator | Dispatcher capabilities plus role, account, category, and audit administration. |

Policies are defense in depth, not just UI controls. All mutation paths still require server-side Zod validation and role-aware use cases. Sensitive Storage objects require matching bucket policies in Phase 3; database metadata policy alone does not protect file bytes.

## Migration contents and operating procedure

- `supabase/migrations/202608200001_initial_schema.sql` creates enums, tables, foreign keys, checks, indexes, seed categories, triggers, and non-sensitive audit events.
- `supabase/migrations/202608200002_row_level_security.sql` creates authorization helpers, enables RLS, and defines table policies.

Run migrations through the Supabase CLI against a local/dev project first, then apply the same immutable migration files to staging and production. Create the first administrator using the Supabase SQL editor or a secured service-role provisioning process; self-registration always receives only the resident role. Before release, test each policy with separate resident, driver, dispatcher, administrator, and suspended-user sessions.

## Data protection and retention decisions

Locations, contact details, medical/accessibility notes, license data, and attachments are sensitive. They are never placed in public Storage or public Realtime channels. Audit logs store event metadata rather than request content. The city must approve retention durations before pilot release; the default design should purge location history on a schedule and retain only aggregated analytics after the operational retention window.
