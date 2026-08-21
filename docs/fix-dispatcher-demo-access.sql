-- Run this once in Supabase SQL Editor to fix authenticated-account access.
-- It is safe to run even if the policy was previously added.

drop policy if exists "accounts: users read own account state" on public.user_accounts;

create policy "accounts: users read own account state"
on public.user_accounts
for select
to authenticated
using (user_id = auth.uid());

-- Confirm the demo dispatcher is active and has an unrevoked dispatcher role.
select u.email, ua.state, ur.role, ur.revoked_at
from auth.users u
join public.user_accounts ua on ua.user_id = u.id
join public.user_roles ur on ur.user_id = u.id
where lower(u.email) = 'demodispatcher@gmail.com';
