-- Atomic resident request creation. No tables or existing schema objects are changed.
create or replace function public.create_emergency_request(
  p_category_id smallint,
  p_requested_for_name text,
  p_requested_for_phone text,
  p_passenger_count smallint,
  p_requires_wheelchair boolean,
  p_requires_stretcher boolean,
  p_medical_or_accessibility_notes text,
  p_request_details text,
  p_address_line text,
  p_barangay text,
  p_landmark text,
  p_latitude numeric,
  p_longitude numeric,
  p_location_source text
)
returns table (request_id uuid, public_reference text)
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_request_id uuid;
  v_public_reference text;
begin
  if auth.uid() is null or not public.has_active_role('resident') then
    raise exception 'Only active residents can submit requests.' using errcode = '42501';
  end if;

  if not exists (select 1 from public.request_categories where id = p_category_id and is_active) then
    raise exception 'The selected request category is unavailable.' using errcode = '23514';
  end if;

  if p_location_source not in ('manual_pin', 'device_gps', 'address_search', 'dispatcher_update') then
    raise exception 'Invalid location source.' using errcode = '23514';
  end if;

  insert into public.emergency_requests (
    resident_id, category_id, requested_for_name, requested_for_phone,
    passenger_count, requires_wheelchair, requires_stretcher,
    medical_or_accessibility_notes, request_details
  ) values (
    auth.uid(), p_category_id, p_requested_for_name, p_requested_for_phone,
    p_passenger_count, p_requires_wheelchair, p_requires_stretcher,
    nullif(trim(p_medical_or_accessibility_notes), ''), p_request_details
  ) returning id, emergency_requests.public_reference into v_request_id, v_public_reference;

  insert into public.request_locations (
    request_id, address_line, barangay, landmark, latitude, longitude, location_source
  ) values (
    v_request_id, p_address_line, p_barangay, nullif(trim(p_landmark), ''),
    p_latitude, p_longitude, p_location_source
  );

  return query select v_request_id, v_public_reference;
end;
$$;

revoke all on function public.create_emergency_request(smallint, text, text, smallint, boolean, boolean, text, text, text, text, text, numeric, numeric, text) from public, anon;
grant execute on function public.create_emergency_request(smallint, text, text, smallint, boolean, boolean, text, text, text, text, text, numeric, numeric, text) to authenticated;
