import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function slugify(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48);
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return Response.json({ error: "Method not allowed" }, { status: 405, headers: corsHeaders });
  const authHeader = req.headers.get("Authorization");
  if (!authHeader) return Response.json({ error: "Unauthorized" }, { status: 401, headers: corsHeaders });
  const url = Deno.env.get("SUPABASE_URL")!;
  const publishableKey = Deno.env.get("SUPABASE_ANON_KEY") ??
    JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") ?? "{}").default;
  const secretKeys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}");
  const secretKey = secretKeys.default ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!publishableKey || !secretKey) return Response.json({ error: "Server credentials missing" }, { status: 503, headers: corsHeaders });
  const userClient = createClient(url, publishableKey, { global: { headers: { Authorization: authHeader } } });
  const { data: { user }, error: authError } = await userClient.auth.getUser();
  if (authError || !user) return Response.json({ error: "Unauthorized" }, { status: 401, headers: corsHeaders });
  let body: { name?: string };
  try { body = await req.json(); } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400, headers: corsHeaders });
  }
  const name = (body.name ?? "").trim().slice(0, 100);
  const slug = slugify(name);
  if (!name || slug.length < 2) return Response.json({ error: "A valid organization name is required" }, { status: 400, headers: corsHeaders });
  const admin = createClient(url, secretKey);
  const { data: org, error: orgError } = await admin.from("organizations")
    .insert({ name, slug, created_by: user.id }).select("id, name, slug").single();
  if (orgError) return Response.json({ error: "Could not create organization", details: orgError.message }, { status: 409, headers: corsHeaders });
  const { error: memberError } = await admin.from("organization_members")
    .insert({ organization_id: org.id, user_id: user.id, role: "owner" });
  if (memberError) {
    await admin.from("organizations").delete().eq("id", org.id);
    return Response.json({ error: "Could not assign organization owner" }, { status: 500, headers: corsHeaders });
  }
  return Response.json({ ok: true, organization: org }, { status: 201, headers: corsHeaders });
});
