import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "https://growthos.agpgrowth.com",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405, headers: corsHeaders });
  }

  const authHeader = req.headers.get("Authorization");
  if (!authHeader) {
    return Response.json({ error: "Unauthorized" }, { status: 401, headers: corsHeaders });
  }

  const url = Deno.env.get("SUPABASE_URL");
  const publishableKey = Deno.env.get("SUPABASE_ANON_KEY") ??
    JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") ?? "{}").default;

  if (!url || !publishableKey) {
    return Response.json({ error: "Supabase public client configuration is incomplete." }, {
      status: 503, headers: corsHeaders,
    });
  }

  const userClient = createClient(url, publishableKey, {
    global: { headers: { Authorization: authHeader } },
  });

  const { data: { user }, error: authError } = await userClient.auth.getUser();
  if (authError || !user) {
    return Response.json({ error: "Unauthorized" }, { status: 401, headers: corsHeaders });
  }

  let body: { name?: string };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400, headers: corsHeaders });
  }

  const name = String(body.name ?? "").trim().slice(0, 100);
  if (!name || name.length < 2) {
    return Response.json({ error: "Escribe un nombre válido para la organización." }, {
      status: 400, headers: corsHeaders,
    });
  }

  // The SQL SECURITY DEFINER RPC derives auth.uid() from this user's JWT.
  // It creates the organization and owner membership in one transaction.
  const { data: organization, error: createError } = await userClient.rpc(
    "create_organization",
    { p_name: name },
  );

  if (createError) {
    return Response.json({
      error: "No se pudo crear el workspace.",
      details: createError.message,
    }, { status: 400, headers: corsHeaders });
  }

  return Response.json({ ok: true, organization }, { status: 201, headers: corsHeaders });
});
