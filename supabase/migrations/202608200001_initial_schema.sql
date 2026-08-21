-- SAKAY NA Phase 2: core operational schema.
-- Apply through the Supabase CLI migration workflow; do not run ad hoc in production.

create extension if not exists pgcrypto;

create type public.app_role as enum ('resident', 'driver', 'dispatcher', 'administrator');
create type public.account_state as enum ('active', 'suspended', 'deactivated');
create type public.driver_duty_status as enum ('off_duty', 'available', 'assigned', 'on_trip', 'unavailable');
create type public.vehicle_status as enum ('available', 'reserved', 'in_service', 'maintenance', 'out_of_service');
create type public.request_priority as enum ('low', 'standard', 'high', 'critical');
create type public.request_status as enum ('submitted', 'under_review', 'awaiting_dispatch', 'assigned', 'accepted', 'en_route', 'arrived', 'transporting', 'completed', 'cancelled', 'unable_to_fulfill', 'escalated');
create type public.assignment_status as enum ('offered', 'accepted', 'declined', 'cancelled', 'completed', 'expired');
create type public.notification_type as enum ('request_update', 'assignment_offer', 'assignment_update', 'system');
create type public.notification_channel as enum ('in_app', 'email');
create type public.notification_delivery_status as enum ('pending', 'delivered', 'read', 'failed');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(trim(full_name)) between 2 and 120),
  phone_number text check (phone_number is null or char_length(trim(phone_number)) between 7 and 30),
  barangay text check (barangay is null or char_length(trim(barangay)) <= 120),
  avatar_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Account state is deliberately separate from profiles so a resident cannot reactivate themselves.
create table public.user_accounts (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  state public.account_state not null default 'active',
  state_reason text,
  changed_by uuid references public.profiles(id) on delete set null,
  changed_at timestamptz not null default now()
);

create table public.user_roles (
  user_id uuid not null references public.profiles(id) on delete cascade,
  role public.app_role not null,
  assigned_by uuid references public.profiles(id) on delete set null,
  assigned_at timestamptz not null default now(),
  revoked_at timestamptz,
  revoked_by uuid references public.profiles(id) on delete set null,
  primary key (user_id, role),
  check ((revoked_at is null) or (revoked_at >= assigned_at))
);

create table public.residents (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  emergency_contact_name text,
  emergency_contact_phone text,
  accessibility_notes text check (accessibility_notes is null or char_length(accessibility_notes) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (
    (emergency_contact_name is null and emergency_contact_phone is null)
    or (emergency_contact_name is not null and emergency_contact_phone is not null)
  )
);

create table public.drivers (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  employee_number text not null unique check (char_length(trim(employee_number)) between 2 and 40),
  license_number text not null unique check (char_length(trim(license_number)) between 4 and 80),
  license_expires_on date not null,
  duty_status public.driver_duty_status not null default 'off_duty',
  is_verified boolean not null default false,
  verified_by uuid references public.profiles(id) on delete set null,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((is_verified = false) or (verified_at is not null))
);

create table public.request_categories (
  id smallint generated always as identity primary key,
  code text not null unique check (code ~ '^[a-z0-9_]{2,40}$'),
  label text not null unique check (char_length(trim(label)) between 2 and 80),
  description text,
  is_active boolean not null default true,
  sort_order smallint not null default 0
);

create table public.vehicles (
  id uuid primary key default gen_random_uuid(),
  plate_number text not null unique check (char_length(trim(plate_number)) between 3 and 20),
  display_name text not null check (char_length(trim(display_name)) between 2 and 100),
  vehicle_type text not null check (vehicle_type in ('van', 'multicab', 'bus', 'ambulance_support', 'other')),
  passenger_capacity smallint not null check (passenger_capacity between 1 and 100),
  wheelchair_capacity smallint not null default 0 check (wheelchair_capacity between 0 and passenger_capacity),
  has_stretcher boolean not null default false,
  status public.vehicle_status not null default 'available',
  current_driver_id uuid references public.drivers(user_id) on delete set null,
  last_inspected_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.vehicle_status_history (
  id bigint generated always as identity primary key,
  vehicle_id uuid not null references public.vehicles(id) on delete cascade,
  from_status public.vehicle_status,
  to_status public.vehicle_status not null,
  changed_by uuid references public.profiles(id) on delete set null,
  reason text,
  created_at timestamptz not null default now()
);

create table public.emergency_requests (
  id uuid primary key default gen_random_uuid(),
  public_reference text not null unique default ('SN-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))),
  resident_id uuid not null references public.residents(user_id) on delete restrict,
  category_id smallint references public.request_categories(id) on delete set null,
  status public.request_status not null default 'submitted',
  priority public.request_priority not null default 'standard',
  requested_for_name text not null check (char_length(trim(requested_for_name)) between 2 and 120),
  requested_for_phone text not null check (char_length(trim(requested_for_phone)) between 7 and 30),
  passenger_count smallint not null default 1 check (passenger_count between 1 and 20),
  requires_wheelchair boolean not null default false,
  requires_stretcher boolean not null default false,
  medical_or_accessibility_notes text check (medical_or_accessibility_notes is null or char_length(medical_or_accessibility_notes) <= 2000),
  request_details text not null check (char_length(trim(request_details)) between 10 and 3000),
  dispatcher_summary text check (dispatcher_summary is null or char_length(dispatcher_summary) <= 2000),
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  completed_at timestamptz,
  cancelled_at timestamptz,
  cancellation_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((completed_at is null) or (status = 'completed')),
  check ((cancelled_at is null) or (status = 'cancelled')),
  check ((status <> 'cancelled') or (cancellation_reason is not null))
);

create table public.request_locations (
  request_id uuid primary key references public.emergency_requests(id) on delete cascade,
  address_line text not null check (char_length(trim(address_line)) between 5 and 300),
  barangay text not null check (char_length(trim(barangay)) between 2 and 120),
  landmark text,
  latitude numeric(9,6) not null check (latitude between -90 and 90),
  longitude numeric(9,6) not null check (longitude between -180 and 180),
  location_source text not null check (location_source in ('manual_pin', 'device_gps', 'address_search', 'dispatcher_update')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.assignments (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.emergency_requests(id) on delete restrict,
  driver_id uuid not null references public.drivers(user_id) on delete restrict,
  vehicle_id uuid not null references public.vehicles(id) on delete restrict,
  status public.assignment_status not null default 'offered',
  assigned_by uuid not null references public.profiles(id) on delete restrict,
  assigned_at timestamptz not null default now(),
  responded_at timestamptz,
  accepted_at timestamptz,
  completed_at timestamptz,
  decline_reason text,
  dispatcher_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((status <> 'accepted') or (accepted_at is not null)),
  check ((status <> 'declined') or (decline_reason is not null)),
  check ((responded_at is null) or (responded_at >= assigned_at))
);

-- This is the append-only resident-visible operational timeline, including trip milestones.
create table public.trip_history (
  id bigint generated always as identity primary key,
  request_id uuid not null references public.emergency_requests(id) on delete cascade,
  assignment_id uuid references public.assignments(id) on delete set null,
  from_status public.request_status,
  to_status public.request_status not null,
  actor_id uuid references public.profiles(id) on delete set null,
  note text,
  occurred_at timestamptz not null default now()
);

create table public.request_notes (
  id bigint generated always as identity primary key,
  request_id uuid not null references public.emergency_requests(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete set null,
  body text not null check (char_length(trim(body)) between 1 and 2000),
  is_resident_visible boolean not null default false,
  created_at timestamptz not null default now()
);

-- Latest location is separate from location history, keeping the live map query O(number of drivers).
create table public.driver_current_locations (
  driver_id uuid primary key references public.drivers(user_id) on delete cascade,
  latitude numeric(9,6) not null check (latitude between -90 and 90),
  longitude numeric(9,6) not null check (longitude between -180 and 180),
  accuracy_meters numeric(8,2) check (accuracy_meters is null or accuracy_meters >= 0),
  recorded_at timestamptz not null default now()
);

create table public.driver_location_history (
  id bigint generated always as identity primary key,
  driver_id uuid not null references public.drivers(user_id) on delete cascade,
  assignment_id uuid references public.assignments(id) on delete set null,
  latitude numeric(9,6) not null check (latitude between -90 and 90),
  longitude numeric(9,6) not null check (longitude between -180 and 180),
  accuracy_meters numeric(8,2) check (accuracy_meters is null or accuracy_meters >= 0),
  recorded_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  request_id uuid references public.emergency_requests(id) on delete cascade,
  assignment_id uuid references public.assignments(id) on delete cascade,
  type public.notification_type not null,
  channel public.notification_channel not null default 'in_app',
  title text not null check (char_length(trim(title)) between 1 and 160),
  body text not null check (char_length(trim(body)) between 1 and 1000),
  delivery_status public.notification_delivery_status not null default 'pending',
  delivered_at timestamptz,
  read_at timestamptz,
  created_at timestamptz not null default now(),
  check ((read_at is null) or (delivery_status in ('delivered', 'read')))
);

-- Metadata only; files are private objects in Supabase Storage, never public URLs.
create table public.request_attachments (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.emergency_requests(id) on delete cascade,
  uploaded_by uuid not null references public.profiles(id) on delete restrict,
  storage_path text not null unique,
  original_filename text not null check (char_length(trim(original_filename)) between 1 and 255),
  content_type text not null,
  byte_size integer not null check (byte_size between 1 and 10485760),
  created_at timestamptz not null default now()
);

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null check (char_length(trim(action)) between 1 and 100),
  entity_table text not null check (char_length(trim(entity_table)) between 1 and 100),
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  occurred_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, phone_number)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), 'New resident'),
    nullif(trim(new.raw_user_meta_data ->> 'phone_number'), '')
  );
  insert into public.user_accounts (user_id) values (new.id);
  insert into public.residents (user_id) values (new.id);
  insert into public.user_roles (user_id, role) values (new.id, 'resident');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create or replace function public.record_request_status_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' or new.status is distinct from old.status then
    insert into public.trip_history (request_id, from_status, to_status, actor_id, note)
    values (
      new.id,
      case when tg_op = 'INSERT' then null else old.status end,
      new.status,
      auth.uid(),
      null
    );
  end if;
  return new;
end;
$$;

create or replace function public.record_vehicle_status_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' or new.status is distinct from old.status then
    insert into public.vehicle_status_history (vehicle_id, from_status, to_status, changed_by)
    values (new.id, case when tg_op = 'INSERT' then null else old.status end, new.status, auth.uid());
  end if;
  return new;
end;
$$;

create or replace function public.write_operational_audit()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  changed_record jsonb;
begin
  changed_record := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end;
  insert into public.audit_logs (actor_id, action, entity_table, entity_id, metadata)
  values (
    auth.uid(),
    lower(tg_op),
    tg_table_name,
    nullif(coalesce(changed_record ->> 'id', changed_record ->> 'request_id'), '')::uuid,
    jsonb_build_object('operation', tg_op)
  );
  return case when tg_op = 'DELETE' then old else new end;
end;
$$;

create trigger profiles_set_updated_at before update on public.profiles for each row execute procedure public.set_updated_at();
create trigger residents_set_updated_at before update on public.residents for each row execute procedure public.set_updated_at();
create trigger drivers_set_updated_at before update on public.drivers for each row execute procedure public.set_updated_at();
create trigger vehicles_set_updated_at before update on public.vehicles for each row execute procedure public.set_updated_at();
create trigger requests_set_updated_at before update on public.emergency_requests for each row execute procedure public.set_updated_at();
create trigger request_locations_set_updated_at before update on public.request_locations for each row execute procedure public.set_updated_at();
create trigger assignments_set_updated_at before update on public.assignments for each row execute procedure public.set_updated_at();
create trigger requests_record_status after insert or update on public.emergency_requests for each row execute procedure public.record_request_status_change();
create trigger vehicles_record_status after insert or update on public.vehicles for each row execute procedure public.record_vehicle_status_change();
create trigger audit_request_changes after insert or update or delete on public.emergency_requests for each row execute procedure public.write_operational_audit();
create trigger audit_assignment_changes after insert or update or delete on public.assignments for each row execute procedure public.write_operational_audit();
create trigger audit_vehicle_changes after insert or update or delete on public.vehicles for each row execute procedure public.write_operational_audit();

-- High-selectivity indexes support the normal queues and lookup paths.
create index profiles_barangay_idx on public.profiles (barangay) where barangay is not null;
create index user_roles_active_by_role_idx on public.user_roles (role, user_id) where revoked_at is null;
create index drivers_available_idx on public.drivers (duty_status, user_id) where is_verified = true;
create index vehicles_available_idx on public.vehicles (status, vehicle_type) where status = 'available';
create unique index vehicles_active_driver_idx on public.vehicles (current_driver_id)
  where current_driver_id is not null and status in ('available', 'reserved', 'in_service');
create index vehicle_status_history_vehicle_created_idx on public.vehicle_status_history (vehicle_id, created_at desc);
create index requests_dispatch_queue_idx on public.emergency_requests (priority desc, created_at asc)
  where status in ('submitted', 'under_review', 'awaiting_dispatch');
create index requests_resident_created_idx on public.emergency_requests (resident_id, created_at desc);
create index requests_status_created_idx on public.emergency_requests (status, created_at desc);
create index request_locations_barangay_idx on public.request_locations (barangay);
create index assignments_request_idx on public.assignments (request_id, created_at desc);
create index assignments_driver_active_idx on public.assignments (driver_id, assigned_at desc)
  where status in ('offered', 'accepted');
create unique index assignments_one_active_request_idx on public.assignments (request_id)
  where status in ('offered', 'accepted');
create unique index assignments_one_active_driver_idx on public.assignments (driver_id)
  where status in ('offered', 'accepted');
create unique index assignments_one_active_vehicle_idx on public.assignments (vehicle_id)
  where status in ('offered', 'accepted');
create index trip_history_request_occurred_idx on public.trip_history (request_id, occurred_at asc);
create index request_notes_request_created_idx on public.request_notes (request_id, created_at asc);
create index driver_location_history_driver_recorded_idx on public.driver_location_history (driver_id, recorded_at desc);
create index notifications_recipient_unread_idx on public.notifications (recipient_id, created_at desc)
  where read_at is null;
create index audit_logs_entity_occurred_idx on public.audit_logs (entity_table, entity_id, occurred_at desc);
create index audit_logs_actor_occurred_idx on public.audit_logs (actor_id, occurred_at desc);

insert into public.request_categories (code, label, description, sort_order) values
  ('medical_transport', 'Medical transport', 'Transport coordination for a non-ambulance medical need.', 10),
  ('mobility_assistance', 'Mobility assistance', 'Transport coordination for a resident with mobility needs.', 20),
  ('evacuation_support', 'Evacuation support', 'Transport coordination during an approved city incident.', 30),
  ('other', 'Other approved need', 'A transport need assessed by city dispatch staff.', 99);
