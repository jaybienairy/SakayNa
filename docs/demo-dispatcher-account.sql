-- Demo dispatcher role setup for SAKAY NA.
--
-- First create the Auth user in Supabase Dashboard:
-- Authentication -> Users -> Add user
-- Email: demodispatcher@gmail.com
-- Password: dispatcher098
-- Enable "Auto Confirm User" for a local/demo account.
--
-- Then run this script once in the Supabase SQL Editor. It replaces the
-- automatic resident role created by the on_auth_user_created trigger.

do $$
declare
  demo_dispatcher_id uuid;
begin
  select id
    into demo_dispatcher_id
    from auth.users
   where lower(email) = 'demodispatcher@gmail.com';

  if demo_dispatcher_id is null then
    raise exception 'Create demodispatcher@gmail.com in Supabase Auth before running this script.';
  end if;

  update public.user_accounts
     set state = 'active',
         state_reason = null,
         changed_by = null,
         changed_at = now()
   where user_id = demo_dispatcher_id;

  update public.user_roles
     set revoked_at = now(),
         revoked_by = null
   where user_id = demo_dispatcher_id
     and role = 'resident'
     and revoked_at is null;

  insert into public.user_roles (user_id, role)
  values (demo_dispatcher_id, 'dispatcher')
  on conflict (user_id, role) do update
    set assigned_at = now(),
        revoked_at = null,
        revoked_by = null;
end;
$$;

-- Verification: this should return one active dispatcher row.
select u.email, ua.state, ur.role, ur.revoked_at
from auth.users u
join public.user_accounts ua on ua.user_id = u.id
join public.user_roles ur on ur.user_id = u.id
where lower(u.email) = 'demodispatcher@gmail.com';
