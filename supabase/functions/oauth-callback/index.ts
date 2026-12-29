import { createClient } from "npm:@supabase/supabase-js@2";

function serviceKey(): string | null {
  const secrets = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}");
  return secrets.default ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? null;
}
function fromBase64(value:string):Uint8Array {
  return Uint8Array.from(atob(value),character=>character.charCodeAt(0));
}
function toBase64(value:Uint8Array):string {
  let binary = "";
  for (const byte of value) binary += String.fromCharCode(byte);
  return btoa(binary);
}
async function encryptToken(value:string,keyText:string):Promise<string> {
  const raw = fromBase64(keyText);
  if (raw.length !== 32) throw new Error("OAUTH_TOKEN_ENCRYPTION_KEY must be Base64-encoded 32 bytes.");
  const key = await crypto.subtle.importKey("raw",raw,{name:"AES-GCM"},false,["encrypt"]);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt({name:"AES-GCM",iv},key,new TextEncoder().encode(value));
  return JSON.stringify({v:1,iv:toBase64(iv),data:toBase64(new Uint8Array(encrypted))});
}

const PROVIDERS: Record<string,{
  clientIdEnv:string;clientSecretEnv:string;tokenUrl:string;
  mode:"form"|"meta"|"pinterest";name:string;
}> = {
  meta:{clientIdEnv:"META_CLIENT_ID",clientSecretEnv:"META_CLIENT_SECRET",tokenUrl:"https://graph.facebook.com/v25.0/oauth/access_token",mode:"meta",name:"Meta Ads"},
  google_ads:{clientIdEnv:"GOOGLE_CLIENT_ID",clientSecretEnv:"GOOGLE_CLIENT_SECRET",tokenUrl:"https://oauth2.googleapis.com/token",mode:"form",name:"Google Ads"},
  ga4:{clientIdEnv:"GOOGLE_CLIENT_ID",clientSecretEnv:"GOOGLE_CLIENT_SECRET",tokenUrl:"https://oauth2.googleapis.com/token",mode:"form",name:"Google Analytics 4"},
  linkedin:{clientIdEnv:"LINKEDIN_CLIENT_ID",clientSecretEnv:"LINKEDIN_CLIENT_SECRET",tokenUrl:"https://www.linkedin.com/oauth/v2/accessToken",mode:"form",name:"LinkedIn Ads"},
  pinterest:{clientIdEnv:"PINTEREST_CLIENT_ID",clientSecretEnv:"PINTEREST_CLIENT_SECRET",tokenUrl:"https://api.pinterest.com/v5/oauth/token",mode:"pinterest",name:"Pinterest Ads"},
};

function redirectApp(status:string,provider:string,reason?:string):Response {
  const base=(Deno.env.get("GROWTH_OS_APP_URL") ?? "https://growthos.agpgrowth.com/").replace(/\/?$/,"/");
  const target=new URL(base);
  target.searchParams.set("oauth",status);
  target.searchParams.set("provider",provider);
  if (reason) target.searchParams.set("reason",reason);
  return Response.redirect(target.toString(),302);
}

Deno.serve(async (req:Request) => {
  if (req.method !== "GET") return new Response("Method not allowed",{status:405});
  const incoming = new URL(req.url);
  const rawState = incoming.searchParams.get("state");
  const code = incoming.searchParams.get("code");
  if (!rawState) return new Response("Missing OAuth state",{status:400});

  const url = Deno.env.get("SUPABASE_URL");
  const adminKey = serviceKey();
  const encryptionKey = Deno.env.get("OAUTH_TOKEN_ENCRYPTION_KEY");
  if (!url || !adminKey || !encryptionKey) return new Response("OAuth server secrets are incomplete.",{status:503});

  const digest = await crypto.subtle.digest("SHA-256",new TextEncoder().encode(rawState));
  const stateHash = [...new Uint8Array(digest)].map(value=>value.toString(16).padStart(2,"0")).join("");
  const admin = createClient(url,adminKey);
  const {data:state,error:readError} = await admin.from("oauth_states").select("*")
    .eq("state_hash",stateHash).is("consumed_at",null)
    .gt("expires_at",new Date().toISOString()).maybeSingle();
  if (readError || !state) return new Response("OAuth state inválido o vencido. Inicia la conexión de nuevo.",{status:400});

  const {data:consumed,error:consumeError} = await admin.from("oauth_states").update({consumed_at:new Date().toISOString()})
    .eq("id",state.id).is("consumed_at",null).select("id").maybeSingle();
  if (consumeError || !consumed) return new Response("OAuth state already used.",{status:400});

  if (incoming.searchParams.get("error") || !code) return redirectApp("error",state.provider,"authorization_denied");

  const definition = PROVIDERS[state.provider];
  if (!definition) return redirectApp("error",state.provider,"unsupported_provider");

  const clientId = Deno.env.get(definition.clientIdEnv);
  const clientSecret = Deno.env.get(definition.clientSecretEnv);
  if (!clientId || !clientSecret) return redirectApp("error",state.provider,"provider_secrets_missing");

  const form = new URLSearchParams({
    grant_type:"authorization_code",code,redirect_uri:state.redirect_uri,
    client_id:clientId,client_secret:clientSecret,
  });
  let response:Response;
  if (definition.mode === "meta") {
    const endpoint = new URL(definition.tokenUrl);
    endpoint.searchParams.set("client_id",clientId);
    endpoint.searchParams.set("client_secret",clientSecret);
    endpoint.searchParams.set("redirect_uri",state.redirect_uri);
    endpoint.searchParams.set("code",code);
    response = await fetch(endpoint.toString());
  } else if (definition.mode === "pinterest") {
    const basic = btoa(clientId + ":" + clientSecret);
    response = await fetch(definition.tokenUrl,{
      method:"POST",
      headers:{Authorization:"Basic "+basic,"Content-Type":"application/x-www-form-urlencoded"},
      body:new URLSearchParams({grant_type:"authorization_code",code,redirect_uri:state.redirect_uri}),
    });
  } else {
    response = await fetch(definition.tokenUrl,{
      method:"POST",
      headers:{"Content-Type":"application/x-www-form-urlencoded"},
      body:form,
    });
  }

  const tokenPayload = await response.json().catch(()=>({}));
  if (!response.ok || !tokenPayload.access_token) return redirectApp("error",state.provider,"token_exchange_failed");

  let accessCipher:string;
  let refreshCipher:string|null = null;
  try {
    accessCipher = await encryptToken(String(tokenPayload.access_token),encryptionKey);
    if (tokenPayload.refresh_token) refreshCipher = await encryptToken(String(tokenPayload.refresh_token),encryptionKey);
  } catch {
    return redirectApp("error",state.provider,"token_encryption_failed");
  }

  let query = admin.from("integrations").select("id,refresh_token_ciphertext")
    .eq("organization_id",state.organization_id).eq("provider",state.provider);
  query = state.store_id ? query.eq("store_id",state.store_id) : query.is("store_id",null);
  const {data:existing} = await query.order("created_at",{ascending:false}).limit(1).maybeSingle();

  const record = {
    organization_id:state.organization_id,store_id:state.store_id,provider:state.provider,
    display_name:definition.name,status:"connected",
    access_token_ciphertext:accessCipher,
    refresh_token_ciphertext:refreshCipher ?? existing?.refresh_token_ciphertext ?? null,
    token_expires_at:tokenPayload.expires_in ? new Date(Date.now()+Number(tokenPayload.expires_in)*1000).toISOString() : null,
    scopes:typeof tokenPayload.scope==="string" ? tokenPayload.scope.split(/[ ,]+/).filter(Boolean) : [],
    last_error:null,updated_at:new Date().toISOString(),
  };
  const saved = existing
    ? await admin.from("integrations").update(record).eq("id",existing.id)
    : await admin.from("integrations").insert(record);
  if (saved.error) return redirectApp("error",state.provider,"database_save_failed");

  return redirectApp("connected",state.provider);
});
