import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "https://growthos.agpgrowth.com",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};

const PROVIDERS: Record<string, {
  clientIdEnv: string;
  clientSecretEnv: string;
  authUrl: string;
  scopes: string[];
  extra?: Record<string,string>;
}> = {
  meta: {
    clientIdEnv: "META_CLIENT_ID",
    clientSecretEnv: "META_CLIENT_SECRET",
    authUrl: "https://www.facebook.com/v25.0/dialog/oauth",
    scopes: ["ads_read","business_management"],
  },
  google_ads: {
    clientIdEnv: "GOOGLE_CLIENT_ID",
    clientSecretEnv: "GOOGLE_CLIENT_SECRET",
    authUrl: "https://accounts.google.com/o/oauth2/v2/auth",
    scopes: ["https://www.googleapis.com/auth/adwords"],
    extra: {access_type:"offline",prompt:"consent",include_granted_scopes:"true"},
  },
  ga4: {
    clientIdEnv: "GOOGLE_CLIENT_ID",
    clientSecretEnv: "GOOGLE_CLIENT_SECRET",
    authUrl: "https://accounts.google.com/o/oauth2/v2/auth",
    scopes: ["https://www.googleapis.com/auth/analytics.readonly"],
    extra: {access_type:"offline",prompt:"consent",include_granted_scopes:"true"},
  },
  linkedin: {
    clientIdEnv: "LINKEDIN_CLIENT_ID",
    clientSecretEnv: "LINKEDIN_CLIENT_SECRET",
    authUrl: "https://www.linkedin.com/oauth/v2/authorization",
    scopes: ["r_ads_reporting","r_ads"],
  },
  pinterest: {
    clientIdEnv: "PINTEREST_CLIENT_ID",
    clientSecretEnv: "PINTEREST_CLIENT_SECRET",
    authUrl: "https://www.pinterest.com/oauth/",
    scopes: ["ads:read","boards:read","pins:read"],
  },
};

function serviceKey(): string | null {
  const secrets = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}");
  return secrets.default ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? null;
}
function base64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const value of bytes) binary += String.fromCharCode(value);
  return btoa(binary).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
}
async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map(value=>value.toString(16).padStart(2,"0")).join("");
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok",{headers:corsHeaders});
  if (req.method !== "POST") return Response.json({error:"Method not allowed"},{status:405,headers:corsHeaders});

  const authorization = req.headers.get("Authorization");
  if (!authorization) return Response.json({error:"Unauthorized"},{status:401,headers:corsHeaders});

  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ??
    JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") ?? "{}").default;
  const adminKey = serviceKey();
  if (!url || !anonKey || !adminKey) {
    return Response.json({error:"Supabase server configuration is incomplete."},{status:503,headers:corsHeaders});
  }

  const userClient = createClient(url,anonKey,{global:{headers:{Authorization:authorization}}});
  const {data:{user},error:userError} = await userClient.auth.getUser();
  if (userError || !user) return Response.json({error:"Unauthorized"},{status:401,headers:corsHeaders});

  let body: {provider?:string;organization_id?:string;store_id?:string|null};
  try { body = await req.json(); }
  catch { return Response.json({error:"Invalid JSON"},{status:400,headers:corsHeaders}); }

  const provider = String(body.provider ?? "");
  const definition = PROVIDERS[provider];
  if (!definition) return Response.json({error:"OAuth is not enabled for this provider yet."},{status:400,headers:corsHeaders});

  const organizationId = String(body.organization_id ?? "");
  if (!organizationId) return Response.json({error:"Selecciona un workspace."},{status:400,headers:corsHeaders});

  const {data:membership,error:membershipError} = await userClient.from("organization_members")
    .select("organization_id").eq("organization_id",organizationId).eq("user_id",user.id).maybeSingle();
  if (membershipError || !membership) {
    return Response.json({error:"No tienes acceso a este workspace."},{status:403,headers:corsHeaders});
  }

  const storeId = body.store_id ? String(body.store_id) : null;
  if (storeId) {
    const {data:store,error:storeError} = await userClient.from("stores")
      .select("id").eq("id",storeId).eq("organization_id",organizationId).maybeSingle();
    if (storeError || !store) {
      return Response.json({error:"La tienda seleccionada no pertenece a este workspace."},{status:400,headers:corsHeaders});
    }
  }

  const clientId = Deno.env.get(definition.clientIdEnv);
  const clientSecret = Deno.env.get(definition.clientSecretEnv);
  if (!clientId || !clientSecret) {
    return Response.json({
      error:"Falta configurar " + definition.clientIdEnv + " y " + definition.clientSecretEnv + " en Supabase → Edge Functions → Secrets."
    },{status:503,headers:corsHeaders});
  }

  const callbackUrl = url.replace(/\/$/,"") + "/functions/v1/oauth-callback";
  const state = base64Url(crypto.getRandomValues(new Uint8Array(32)));
  const stateHash = await sha256(state);
  const admin = createClient(url,adminKey);

  const {error:stateError} = await admin.from("oauth_states").insert({
    organization_id:organizationId,
    store_id:storeId,
    user_id:user.id,
    provider,
    state_hash:stateHash,
    redirect_uri:callbackUrl,
    expires_at:new Date(Date.now()+10*60*1000).toISOString(),
  });
  if (stateError) {
    return Response.json({error:"No se pudo guardar el estado OAuth. Aplica la migración v1.8.1."},{status:500,headers:corsHeaders});
  }

  const authorizeUrl = new URL(definition.authUrl);
  authorizeUrl.searchParams.set("client_id",clientId);
  authorizeUrl.searchParams.set("redirect_uri",callbackUrl);
  authorizeUrl.searchParams.set("response_type","code");
  authorizeUrl.searchParams.set("scope",definition.scopes.join(provider==="pinterest" ? "," : " "));
  authorizeUrl.searchParams.set("state",state);
  for (const [key,value] of Object.entries(definition.extra ?? {})) authorizeUrl.searchParams.set(key,value);

  return Response.json({authorize_url:authorizeUrl.toString()},{headers:corsHeaders});
});
