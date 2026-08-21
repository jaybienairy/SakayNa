# Phase 3.3 — User Profiles and Roles

## Delivered infrastructure

- Uses the migrated `on_auth_user_created` trigger to connect `auth.users` to `profiles`, `user_accounts`, `residents`, and the default resident `user_roles` record automatically.
- Loads the authenticated user’s own profile and unrevoked roles through ordinary RLS-scoped Supabase queries.
- Supports the existing `resident`, `driver`, `dispatcher`, and `administrator` database role values.
- Checks active account status through the migrated security-definer `has_active_role` function. This avoids granting browser sessions direct reads of the administrative `user_accounts` table.
- Provides pure role helpers and a service-level authorization policy.
- Applies active-account authorization in both proxy middleware and the protected account layout.
- Provides account-unavailable and unauthorized pages only; no dashboards or business features are introduced.

## RLS compatibility

The infrastructure uses only access patterns permitted by the Phase 2 policies:

| Data or check | Access method | Why it is compatible |
| --- | --- | --- |
| Current profile | `profiles` where `id = auth.uid()` | The user owns the profile row. |
| Current roles | `user_roles` with unrevoked rows | The user may read their own role assignments. |
| Account active state | `rpc('has_active_role')` for each assigned role | The security-definer function joins roles/accounts internally; the user does not read `user_accounts`. |
| Profile repository | Authenticated server client | It intentionally has no service-role bypass. |

## Role architecture

`user_roles` is the source of assigned role history. A role counts as active only when it is unrevoked and the linked `user_accounts.state` is `active`. The reusable `CurrentUser` contract exposes active roles only; a suspended user therefore cannot reach a protected route even if their historical role records remain in the database.

| Role | Current Phase 3.3 treatment |
| --- | --- |
| Resident | Default role on new account creation; can access the neutral account route. |
| Driver | Loaded and evaluated by the same helper; no driver UI exists yet. |
| Dispatcher | Loaded and evaluated by the same helper; no dispatch UI exists yet. |
| Administrator | Loaded and evaluated by the same helper; no administration UI exists yet. |

Future route modules will declare their allowed roles in `routeAuthorization` and call `requireActiveUser(allowedRoles)` in their server layouts/actions. This gives proxy-level user experience and server-side authorization defense in depth.

## Verification

- Sign up creates the Auth account; the existing database trigger creates the profile/role records.
- Sign-in, sign-out, confirmation, and password recovery remain unchanged from Phase 3.2.
- The protected `/account` route requires both a valid session and at least one active role.
- No database schema or migration was changed.
