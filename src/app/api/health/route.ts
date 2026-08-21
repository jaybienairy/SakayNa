import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

/** Platform health check: verifies the configured Supabase REST connection without exposing data. */
export async function GET() {
  try {
    const supabase = await createClient();
    const { error } = await supabase.from("request_categories").select("id", { head: true, count: "exact" });

    if (error) {
      return NextResponse.json({ status: "degraded" }, { status: 503 });
    }

    return NextResponse.json({ status: "ok" }, { status: 200 });
  } catch {
    return NextResponse.json({ status: "degraded" }, { status: 503 });
  }
}
