import type { PostgrestError } from "@supabase/supabase-js";

export class SupabaseDataError extends Error {
  readonly code?: string;

  constructor(error: PostgrestError) {
    super(error.message);
    this.name = "SupabaseDataError";
    this.code = error.code;
  }
}

export function unwrap<T>(result: { data: T; error: PostgrestError | null }): T {
  if (result.error) throw new SupabaseDataError(result.error);
  return result.data;
}
