import type { SupabaseClient } from "@supabase/supabase-js";

import { unwrap } from "@/lib/supabase/errors";
import type { AppRole } from "@/lib/auth/roles";
import { Repository } from "./repository";

export class ProfileRepository extends Repository {
  constructor(supabase: SupabaseClient) {
    super(supabase);
  }

  async findCurrentProfile(userId: string) {
    return unwrap(
      await this.supabase
        .from("profiles")
        .select("id, full_name, phone_number, barangay, created_at, updated_at")
        .eq("id", userId)
        .single(),
    );
  }

  async findCurrentRoles(): Promise<AppRole[]> {
    const rows = unwrap(await this.supabase.from("user_roles").select("role").is("revoked_at", null)) ?? [];
    return rows.map((row) => row.role).filter((role): role is AppRole => ["resident", "driver", "dispatcher", "administrator"].includes(role));
  }
}
