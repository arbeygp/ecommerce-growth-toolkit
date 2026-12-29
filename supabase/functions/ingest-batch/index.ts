import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

type Payload = {
  organization_id: string;
  store_id?: string | null;
  source: string;
  method: "api" | "csv" | "xlsx" | "manual" | "webhook";
  file_name?: string | null;
  row_count?: number;
  metadata?: Record<string, unknown>;
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return Response.json({ error: "Method not allowed" }, { status: 405, headers: corsHeaders });
  const authHeader = req.headers.get("Authorization");
  if (!authHeader) return Response.json({ error: "Unauthorized" }, { status: 401, headers: corsHeaders });
  const url = Deno.env.get("SUPABASE_URL")!;
  const publishableKey = Deno.env.get("SUPABASE_ANON_KEY") ??
    JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") ?? "{}").default;
  if (!publishableKey) return Response.json({ error: "Public client key missing" }, { status: 503, headers: corsHeaders });
  const supabase = createClient(url, publishableKey, { global: { headers: { Authorization: authHeader } } });
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) return Response.json({ error: "Unauthorized" }, { status: 401, headers: corsHeaders });
  let body: Payload;
  try { body = await req.json(); } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400, headers: corsHeaders });
  }
  if (!body.organization_id || !body.source || !body.method) {
    return Response.json({ error: "organization_id, source and method are required" }, { status: 400, headers: corsHeaders });
  }
  const allowedMethods = ["api", "csv", "xlsx", "manual", "webhook"];
  if (!allowedMethods.includes(body.method)) return Response.json({ error: "Unsupported ingest method" }, { status: 400, headers: corsHeaders });
  const { data: membership, error: membershipError } = await supabase.from("organization_members")
    .select("organization_id").eq("organization_id", body.organization_id)
    .eq("user_id", user.id).maybeSingle();
  if (membershipError || !membership) return Response.json({ error: "Forbidden" }, { status: 403, headers: corsHeaders });
  if (body.store_id) {
    const { data: store, error: storeError } = await supabase.from("stores")
      .select("id").eq("id", body.store_id).eq("organization_id", body.organization_id).maybeSingle();
    if (storeError || !store) {
      return Response.json({ error: "Store does not belong to this organization" }, {
        status: 400, headers: corsHeaders,
      });
    }
  }

  const secretKeys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}");
  const secretKey = secretKeys.default ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!secretKey) return Response.json({ error: "Server ingestion credentials are not configured" }, { status: 503, headers: corsHeaders });
  const admin = createClient(url, secretKey);
  const { data, error } = await admin.from("ingest_batches").insert({
    organization_id: body.organization_id,
    store_id: body.store_id ?? null,
    method: body.method,
    source: body.source,
    file_name: body.file_name ?? null,
    row_count: Math.max(0, Math.min(Number(body.row_count ?? 0), 1000000)),
    metadata: body.metadata ?? {},
    created_by: user.id,
  }).select("id, status, created_at").single();
  if (error) return Response.json({ error: "Could not create ingest batch", details: error.message }, { status: 400, headers: corsHeaders });
  return Response.json({ ok: true, batch: data }, { status: 201, headers: corsHeaders });
});
