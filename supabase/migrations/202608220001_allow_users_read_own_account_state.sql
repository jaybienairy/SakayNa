-- A signed-in user may see only their own account state. This is required by
-- the application to distinguish an active account from a suspended account;
-- it does not grant access to other users' administrative account records.

drop policy if exists "accounts: users read own account state" on public.user_accounts;

create policy "accounts: users read own account state"
on public.user_accounts
for select
to authenticated
using (user_id = auth.uid());
