# Phase 1 — Architecture and Delivery Plan

## 1. System purpose and scope

SAKAY NA is a Toledo City Government coordination platform for non-replacement emergency transportation. It helps residents submit transport-assistance requests and gives authorized city teams the tools to verify, dispatch, track, and close those requests. It does **not** dispatch police, fire, or ambulance services, nor does it replace official emergency hotlines.

The product must be mobile-first, accessible, auditable, privacy-conscious, and usable on unreliable mobile connections. The first release is scoped to Toledo City and stays within Supabase and Vercel free-tier limits.

## 2. Recommended architecture

Use a modular monolith: one Next.js application with a feature-based codebase, Supabase as the managed backend platform, and clear boundaries between presentation, application, domain, and infrastructure concerns.

| Layer | Responsibility | Technology |
| --- | --- | --- |
| Presentation | Responsive pages, dashboards, forms, maps, states, accessibility | Next.js App Router, React, Tailwind CSS, shadcn/ui |
| Application | Server Actions, route handlers, use cases, authorization checks, DTO mapping | Next.js, TypeScript, Zod |
| Domain | Request lifecycle, dispatch rules, roles, resource availability, audit events | TypeScript domain models and policies |
| Infrastructure | Database access, authentication, realtime subscriptions, file storage, map tiles | Supabase, Leaflet, OpenStreetMap |

Pages should be server-rendered by default. Client Components are limited to interactive forms, live dashboards, map views, and local UI state. Server Actions handle authenticated mutations; Route Handlers are reserved for narrowly scoped HTTP needs such as health checks, uploads, and future external integrations.

This architecture is appropriate because it keeps a student-capstone deployment manageable while still enforcing separation of concerns. Supabase removes the need to operate a separate API server, PostgreSQL cluster, WebSocket service, and object store. A modular monolith is easier to test, secure, deploy, and evolve than prematurely splitting a small team’s project into microservices.

## 3. Recommended folder structure

```
src/
  app/
    (public)/                 # Public information and authentication pages
    (resident)/               # Protected resident experience
    (driver)/                 # Protected driver experience
    (admin)/                  # Protected administrator experience
    api/                      # Minimal Route Handlers
    layout.tsx
  components/
    ui/                       # shadcn/ui primitives only
    shared/                   # Reusable cross-feature components
  features/
    auth/
    emergency-requests/
    dispatch/
    drivers/
    vehicles/
    resources/
    map/
    notifications/
    analytics/
    profiles/
  lib/
    supabase/                 # Browser, server, and middleware clients
    validation/               # Shared Zod schemas
    permissions/              # Role and policy helpers
    utils/
  server/
    actions/                  # Server Actions grouped by feature
    repositories/             # Supabase data-access implementations
    services/                 # Application use cases
  types/                      # Shared TypeScript contracts
  stores/                     # Small Zustand UI stores
supabase/
  migrations/                 # Versioned schema, RLS, functions, seed data
  functions/                  # Optional Edge Functions only when needed
docs/                         # Architecture, operations, user guides
```

Feature folders own their UI, schemas, types, server actions, and tests. Shared code is promoted only when used across features. This prevents a generic `components` or `utils` directory from becoming an unstructured dependency hub.

## 4. User roles

| Role | Permissions |
| --- | --- |
| Resident | Creates and views their own requests, supplies contact/location details, receives request updates, cancels eligible requests, and rates/completes feedback after closure. |
| Driver | Views assigned dispatches, accepts or declines assignment, updates trip status and location while on duty, reports availability, and records completion or incident notes. |
| Dispatcher | Reviews incoming requests, validates priority and details, selects resources, assigns drivers, monitors active trips, reassigns or escalates issues, and communicates status. |
| City Administrator | Has dispatcher capabilities plus manages driver and vehicle/resource records, user roles, operational settings, reports, and audit review. |
| System service account | No interactive UI; performs tightly scoped automated work only if an approved future integration requires it. |

The resident, driver, dispatcher, and administrator roles are stored in an application `profiles` record linked one-to-one with Supabase Auth. Supabase Row Level Security (RLS) is the final authorization boundary; UI visibility never substitutes for RLS.

## 5. Major features and modules

| Module | Major features |
| --- | --- |
| Authentication and profiles | Email/password sign-in, password reset, session management, profile onboarding, role assignment, account status. |
| Resident request intake | Guided request form, location capture or pin placement, passenger and mobility needs, contact confirmation, request acknowledgment, cancellation. |
| Request management | Lifecycle timeline, priority classification, notes, status changes, duplicate detection, resident request history. |
| Dispatch console | Queue view, map and list coordination, driver/vehicle matching, assignment, reassignment, dispatch notes, SLA indicators. |
| Driver operations | Availability toggle, assigned-trip details, acceptance, en-route/arrived/in-progress/completed statuses, location sharing during active work. |
| Fleet and resources | Vehicle profile, capacity, accessibility equipment, operational status, maintenance/availability flags, resource inventory. |
| Live map | Request, driver, and resource markers; operational filters; selected request route context; live status updates. |
| Notifications | In-app status notifications first; optional email notifications within free-tier constraints. SMS is excluded from the free-tier baseline. |
| Analytics and reports | Request volume, response and completion times, demand by area, driver/resource utilization, status outcomes, exportable reports. |
| Audit and governance | Immutable operational event log, administrative change audit, privacy-aware data retention, incident notes. |
| Administration | User/role management, resource configuration, request categories/priorities, operational dashboard, service availability controls. |

## 6. Core data model

The principal entities are `profiles`, `emergency_requests`, `request_locations`, `dispatches`, `driver_locations`, `vehicles`, `resources`, `availability_statuses`, `request_status_history`, `notifications`, `attachments`, and `audit_logs`.

An emergency request belongs to one resident and has a current status. A dispatch links one request to one driver and, when appropriate, a vehicle. Status changes are append-only history records; the request’s current status is denormalized for fast queue queries. Driver locations are timestamped records with a retention policy, not permanent continuous tracking. Attachments are private Supabase Storage objects referenced by metadata records.

Recommended request lifecycle:

```
submitted → under_review → awaiting_dispatch → assigned → accepted → en_route
→ arrived → transporting → completed

Any active state → cancelled | unable_to_fulfill | escalated
```

Only permitted role-specific transitions are allowed by server-side policies. Every transition creates a status-history and audit record in one database transaction.

## 7. Third-party libraries and services

| Need | Selected library/service | Reason |
| --- | --- | --- |
| Web framework | Next.js App Router | Full-stack React with Server Actions and Vercel alignment. |
| Styling and UI | Tailwind CSS, shadcn/ui | Consistent accessible UI with ownership of generated components. |
| Forms and validation | React Hook Form, Zod, `@hookform/resolvers` | Typed, performant form state with shared client/server validation. |
| Backend platform | Supabase PostgreSQL, Auth, Realtime, Storage, `@supabase/ssr` | Free-tier managed data platform integrated with Next.js SSR. |
| Maps | Leaflet, React Leaflet, OpenStreetMap | No paid map API requirement; flexible open-source mapping. |
| Client state | Zustand | Small, predictable client-only state such as map filters and temporary UI state. |
| Charts | Recharts | Responsive operational and administrative charts. |
| Icons | Lucide React | Accessible, consistent icon system. |
| Utility classes | `clsx`, `tailwind-merge`, class-variance-authority | Predictable composition of Tailwind component variants. |
| Testing | Vitest, React Testing Library, Playwright | Unit, component, and end-to-end coverage. |

No paid routing, geocoding, SMS, or commercial map service is part of the baseline. If routing becomes necessary, the city must approve a free/open service with documented rate limits, attribution, privacy implications, and fallback behavior.

## 8. Application workflows

### Resident request workflow

1. The resident signs in, confirms contact details, and submits a transportation coordination request with a location and need details.
2. The system validates input, stores the request, creates an audit/history event, and confirms receipt. The resident sees the request’s current status.
3. A dispatcher reviews the request and either requests clarification, prioritizes it, or marks it unavailable/escalated under city procedure.
4. Once assigned, the resident receives in-app status updates through Supabase Realtime.
5. The resident can follow status until completion, cancellation, or inability to fulfill; a closed request becomes read-only except for permitted feedback.

### Dispatcher workflow

1. The dispatcher signs in to the operations dashboard and reviews the prioritized queue.
2. They open a request, verify information, inspect available drivers/resources, and assign the best suitable resource.
3. The driver receives an assignment in realtime, accepts or declines it, and posts permitted operational status/location updates.
4. The dispatcher monitors exceptions, reassigns when needed, and closes or escalates the case using the permitted lifecycle.

### Driver workflow

1. The driver marks themselves available only when on duty and an approved vehicle/resource is available.
2. They review and accept an assigned request, then update status at meaningful operational milestones.
3. Location sharing runs only while an active dispatch requires it, with visibility limited to authorized operational staff.
4. The driver records completion or a documented exception; the system logs the event and updates the resident/dispatcher view.

## 9. Supabase integration design

Supabase Auth authenticates users. A database trigger creates the corresponding `profiles` row at sign-up; administrators assign elevated roles through protected server-side actions, never from the browser.

Supabase PostgreSQL stores all relational operational data. RLS policies enforce ownership and role boundaries: residents read their own requests; drivers read only assigned dispatches and narrowly scoped profile/resource data; dispatchers and administrators access operational records according to role; only trusted server-side code performs privileged administration.

Supabase Realtime publishes only the tables/events needed for live request and dispatch updates. Subscriptions must use filters and be cleaned up when UI components unmount. Presence is optional and should not be treated as proof of duty status.

Supabase Storage stores private request attachments using per-request paths. Bucket policies restrict access to the request owner and authorized operational roles. Files are validated for type, size, and malware-scanning policy before use; public buckets are not used for sensitive content.

Database migrations are the source of truth. Each migration includes tables, indexes, constraints, RLS policies, SQL functions/triggers, and seed data needed for local development. Secrets remain in environment variables; only the public Supabase URL and publishable/anonymous key may reach the browser.

## 10. Leaflet and OpenStreetMap approach

Leaflet renders maps and markers; React Leaflet wraps it for React lifecycle management. OpenStreetMap provides the base tiles with required attribution. The map is dynamically imported with SSR disabled because Leaflet relies on browser APIs.

Residents may select a pickup point via geolocation (with explicit consent), address search when an approved geocoder exists, or a manually placed pin. The form always allows manual address and landmark details because GPS can be imprecise. Dispatchers see only the active operational markers relevant to their role; residents see their own request context, not other residents or all driver locations.

The application will cache no third-party map tiles, respect OpenStreetMap tile usage policy, include attribution, and provide a list/text fallback for low-bandwidth or map-failure situations. Map coordinates are sensitive personal data and receive the same RLS and retention treatment as request records.

## 11. Vercel deployment workflow

1. Create a Git repository and connect it to Vercel.
2. Configure Production, Preview, and Development environment variables separately. Supabase production and development projects must be distinct.
3. Protect the production branch. Every pull request receives a Vercel Preview deployment and runs lint, type checking, unit tests, and end-to-end smoke tests in CI.
4. Apply Supabase migrations to the matching environment before or as part of release automation; never edit production schema manually.
5. Merge an approved pull request into the production branch to trigger the Vercel Production deployment.
6. Run a post-deployment health check: sign-in, resident submission, dispatch visibility, realtime update, and RLS denial checks.
7. Monitor Vercel deployment logs, Supabase logs, database usage, and error reporting. Roll back via Vercel only when the prior deployment remains compatible with the database migration; otherwise deploy a forward fix.

Vercel hosts the Next.js application. Supabase remains the source of data, auth, storage, and realtime state. Cron jobs and background processing are deferred until a concrete operational requirement exists and a free-tier-safe design is approved.

## 12. Security, privacy, and quality requirements

- Enforce RLS on every exposed table and test both permitted and denied access paths.
- Validate every mutation with Zod on the server; treat client validation as usability only.
- Use least-privilege roles, audit sensitive changes, redact sensitive values from logs, and never expose service-role credentials to the browser.
- Limit location sharing to active operational need, document retention periods, and support deletion/anonymization policy approved by the city/capstone adviser.
- Meet WCAG 2.2 AA intent: keyboard operation, visible focus, semantic labels, contrast, error messaging, and mobile layout.
- Test status-transition rules, permissions, assignment conflicts, form validation, realtime behavior, and responsive workflows.
- Define incident procedures, backup/restore expectations, and a manual coordination fallback before pilot deployment.

## 13. Remaining development roadmap

| Phase | Deliverables | Exit criteria |
| --- | --- | --- |
| 2. Product and data design | User journeys, wireframes, ERD, lifecycle rules, privacy/retention policy, Supabase project setup | Adviser/stakeholder approval of flows, schema, and role matrix. |
| 3. Platform foundation | Supabase clients, environment validation, migrations, Auth, profiles, RLS, shadcn/ui system, test/CI baseline | Secure sign-in and role-gated shell; RLS tests pass. |
| 4. Resident experience | Profile completion, request intake, location input, request history/detail, status timeline, cancellation | Resident can complete an end-to-end request securely. |
| 5. Dispatch and resource operations | Admin queue, request review, driver/vehicle/resource management, assignment and reassignment, audit history | Dispatcher can move a request through all permitted operational states. |
| 6. Driver experience and realtime | Driver dashboard, availability, assignment acceptance, milestone updates, scoped realtime subscriptions and location sharing | A live dispatch updates resident, driver, and dispatcher views correctly. |
| 7. Maps, notifications, analytics | Leaflet operational maps, in-app notifications, dashboards, reports, accessibility and low-bandwidth fallbacks | Map, reporting, and notification acceptance tests pass. |
| 8. QA, security, and pilot readiness | Unit/integration/E2E suite, RLS security testing, performance review, usability testing, documentation, seed/demo data | No critical defects; approved pilot checklist and operational guide. |
| 9. Production deployment and handover | Vercel production release, Supabase production migrations, monitoring, backup/recovery procedure, training, final capstone documentation | Stakeholders can operate the system and reproduce deployment. |

Each phase ends with a review before the next begins. No user-facing module should proceed to the next phase until its authorization, validation, error states, responsiveness, and tests meet the phase exit criteria.
