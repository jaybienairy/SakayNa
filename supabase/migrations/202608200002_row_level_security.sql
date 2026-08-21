-- SAKAY NA Phase 2: Row Level Security.
-- The initial administrator is provisioned through the Supabase SQL editor/service role,
-- then all normal access is governed by these policies.

create or replace function public.has_active_role(required_role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.user_roles ur
    join public.user_accounts ua on ua.user_id = ur.user_id
    where ur.user_id = auth.uid()
      and ur.role = required_role
      and ur.revoked_at is null
      and ua.state = 'active'
  );
$$;

create or replace function public.is_operations_staff()
returns boolean language sql stable security definer set search_path = public as $$
  select public.has_active_role('dispatcher') or public.has_active_role('administrator');
$$;

create or replace function public.owns_request(target_request_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.emergency_requests er
    where er.id = target_request_id and er.resident_id = auth.uid()
  );
$$;

create or replace function public.is_assigned_driver(target_request_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.assignments a
    where a.request_id = target_request_id
      and a.driver_id = auth.uid()
  );
$$;

alter table public.profiles enable row level security;
alter table public.user_accounts enable row level security;
alter table public.user_roles enable row level security;
alter table public.residents enable row level security;
alter table public.drivers enable row level security;
alter table public.request_categories enable row level security;
alter table public.vehicles enable row level security;
alter table public.vehicle_status_history enable row level security;
alter table public.emergency_requests enable row level security;
alter table public.request_locations enable row level security;
alter table public.assignments enable row level security;
alter table public.trip_history enable row level security;
alter table public.request_notes enable row level security;
alter table public.driver_current_locations enable row level security;
alter table public.driver_location_history enable row level security;
alter table public.notifications enable row level security;
alter table public.request_attachments enable row level security;
alter table public.audit_logs enable row level security;

create policy "profiles: self or operations staff can read" on public.profiles for select using (id = auth.uid() or public.is_operations_staff());
create policy "profiles: users update own profile" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
create policy "profiles: administrators update any profile" on public.profiles for update using (public.has_active_role('administrator')) with check (public.has_active_role('administrator'));

create policy "accounts: administrators manage" on public.user_accounts for all using (public.has_active_role('administrator')) with check (public.has_active_role('administrator'));
create policy "roles: users read own" on public.user_roles for select using (user_id = auth.uid() or public.has_active_role('administrator'));
create policy "roles: administrators manage" on public.user_roles for all using (public.has_active_role('administrator')) with check (public.has_active_role('administrator'));

create policy "residents: owner or staff can read" on public.residents for select using (user_id = auth.uid() or public.is_operations_staff());
create policy "residents: owner updates own details" on public.residents for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "residents: staff manage" on public.residents for all using (public.is_operations_staff()) with check (public.is_operations_staff());

create policy "drivers: self or staff can read" on public.drivers for select using (user_id = auth.uid() or public.is_operations_staff());
create policy "drivers: staff manage" on public.drivers for all using (public.is_operations_staff()) with check (public.is_operations_staff());
create policy "categories: authenticated users read" on public.request_categories for select using (auth.uid() is not null);
create policy "categories: administrators manage" on public.request_categories for all using (public.has_active_role('administrator')) with check (public.has_active_role('administrator'));

create policy "vehicles: drivers and staff read" on public.vehicles for select using (public.has_active_role('driver') or public.is_operations_staff());
create policy "vehicles: staff manage" on public.vehicles for all using (public.is_operations_staff()) with check (public.is_operations_staff());
create policy "vehicle history: drivers and staff read" on public.vehicle_status_history for select using (public.has_active_role('driver') or public.is_operations_staff());
create policy "vehicle history: staff create" on public.vehicle_status_history for insert with check (public.is_operations_staff());

create policy "requests: residents read own" on public.emergency_requests for select using (resident_id = auth.uid());
create policy "requests: staff read all" on public.emergency_requests for select using (public.is_operations_staff());
create policy "requests: assigned driver reads needed request" on public.emergency_requests for select using (public.is_assigned_driver(id));
create policy "requests: resident creates own" on public.emergency_requests for insert with check (resident_id = auth.uid() and status = 'submitted' and priority = 'standard');
create policy "requests: staff manage" on public.emergency_requests for all using (public.is_operations_staff()) with check (public.is_operations_staff());
create policy "requests: resident cancels own unassigned request" on public.emergency_requests for update using (resident_id = auth.uid() and status in ('submitted', 'under_review', 'awaiting_dispatch')) with check (resident_id = auth.uid() and status = 'cancelled');

create policy "locations: request participants read" on public.request_locations for select using (public.owns_request(request_id) or public.is_assigned_driver(request_id) or public.is_operations_staff());
create policy "locations: request owner creates" on public.request_locations for insert with check (public.owns_request(request_id));
create policy "locations: staff manage" on public.request_locations for all using (public.is_operations_staff()) with check (public.is_operations_staff());

create policy "assignments: request resident reads" on public.assignments for select using (public.owns_request(request_id));
create policy "assignments: driver reads own" on public.assignments for select using (driver_id = auth.uid());
create policy "assignments: staff manage" on public.assignments for all using (public.is_operations_staff()) with check (public.is_operations_staff());

create policy "trip history: request participants read" on public.trip_history for select using (public.owns_request(request_id) or public.is_assigned_driver(request_id) or public.is_operations_staff());
create policy "trip history: staff create" on public.trip_history for insert with check (public.is_operations_staff());
create policy "notes: staff read all" on public.request_notes for select using (public.is_operations_staff());
create policy "notes: resident reads visible own notes" on public.request_notes for select using (is_resident_visible and public.owns_request(request_id));
create policy "notes: staff create" on public.request_notes for insert with check (public.is_operations_staff());

create policy "current locations: active driver updates own" on public.driver_current_locations for all using (driver_id = auth.uid() and public.has_active_role('driver')) with check (driver_id = auth.uid() and public.has_active_role('driver'));
create policy "current locations: staff read" on public.driver_current_locations for select using (public.is_operations_staff());
create policy "location history: active driver creates own" on public.driver_location_history for insert with check (driver_id = auth.uid() and public.has_active_role('driver'));
create policy "location history: staff read" on public.driver_location_history for select using (public.is_operations_staff());

create policy "notifications: recipient reads" on public.notifications for select using (recipient_id = auth.uid());
create policy "notifications: recipient marks read" on public.notifications for update using (recipient_id = auth.uid()) with check (recipient_id = auth.uid());
create policy "notifications: staff create" on public.notifications for insert with check (public.is_operations_staff());
create policy "notifications: staff read" on public.notifications for select using (public.is_operations_staff());

create policy "attachments: request participants read metadata" on public.request_attachments for select using (public.owns_request(request_id) or public.is_assigned_driver(request_id) or public.is_operations_staff());
create policy "attachments: request owner uploads metadata" on public.request_attachments for insert with check (uploaded_by = auth.uid() and public.owns_request(request_id));
create policy "attachments: staff manage" on public.request_attachments for all using (public.is_operations_staff()) with check (public.is_operations_staff());
create policy "audit logs: administrators read" on public.audit_logs for select using (public.has_active_role('administrator'));
