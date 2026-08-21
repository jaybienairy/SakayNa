import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Shared base for server-only repositories. Feature repositories receive the
 * authenticated server client and never create privileged browser clients.
 */
export abstract class Repository {
  protected constructor(protected readonly supabase: SupabaseClient) {}
}
