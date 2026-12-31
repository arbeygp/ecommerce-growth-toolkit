# Growth OS — OAuth setup (v1.8.1)

## Scope of this release

The current OAuth flow authorizes these provider accounts and stores encrypted access/refresh tokens in Supabase:

- Meta Ads
- Google Ads
- Google Analytics 4
- LinkedIn Ads
- Pinterest Ads

Authorization is not the same as metric synchronization. The next phase must add provider-specific account discovery, pagination, incremental sync, rate-limit handling, and mapping into \`metric_facts\`.

Shopify, WooCommerce, TikTok Ads and X Ads remain file-import capable and are marked as API integrations in preparation. Their auth protocols and/or credential requirements need separate implementations.

## 1. Apply the SQL migration once

Run the contents of:

\`supabase/migrations/202612300001_oauth_states.sql\`

in the Supabase SQL Editor. It creates a server-only table for hashed, short-lived, single-use OAuth state. Browser roles have no grants on the table.

## 2. Set Edge Function secrets

In Supabase Dashboard → Edge Functions → Secrets, add:

- \`META_CLIENT_ID\`
- \`META_CLIENT_SECRET\`
- \`GOOGLE_CLIENT_ID\`
- \`GOOGLE_CLIENT_SECRET\`
- \`LINKEDIN_CLIENT_ID\`
- \`LINKEDIN_CLIENT_SECRET\`
- \`PINTEREST_CLIENT_ID\`
- \`PINTEREST_CLIENT_SECRET\`
- \`OAUTH_TOKEN_ENCRYPTION_KEY\`
- \`GROWTH_OS_APP_URL\` = \`https://growthos.agpgrowth.com/\`

Generate the encryption key locally in PowerShell (do not paste it into ChatGPT or GitHub):

\`\`\`powershell
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$bytes = New-Object byte[] 32
$rng.GetBytes($bytes)
[Convert]::ToBase64String($bytes)
\`\`\`

The result is a Base64-encoded random 32-byte AES-256 key. Store it only as the \`OAUTH_TOKEN_ENCRYPTION_KEY\` Supabase secret. Do not rotate this key without a token re-encryption plan, or previously stored provider tokens will become unreadable.

Supabase's built-in \`SUPABASE_URL\`, \`SUPABASE_ANON_KEY\` and server-side service key are used by the functions. Never add the service key to the frontend.

## 3. Register the callback URL with every provider

Use this exact redirect URI in each provider developer application:

\`https://nswseglmtpagmevzivme.supabase.co/functions/v1/oauth-callback\`

The OAuth flow is server-side. Provider client secrets and tokens are not sent to the browser.

## 4. Deploy the two Edge Functions

From GitHub, copy the complete contents of:

- \`supabase/functions/oauth-start/index.ts\`
- \`supabase/functions/oauth-callback/index.ts\`

In Supabase Dashboard → Edge Functions → Deploy a new function → Via Editor:

1. Create \`oauth-start\`, replace its \`index.ts\` with the repository source, and deploy.
2. Create \`oauth-callback\`, replace its \`index.ts\` with the repository source, and deploy.
3. For both functions, set **Verify JWT with legacy secret** to OFF and save. The start function validates the user's Supabase session itself; the callback validates the single-use OAuth state.

The repository's \`supabase/config.toml\` also declares \`verify_jwt = false\` for these functions. The Dashboard setting must be applied when deploying through the web editor.

## 5. Provider-specific requirements

### Meta Ads
Create a Meta developer app, add the appropriate Facebook Login product, and register the callback URL. Request `ads_read` only for the initial read-only reporting integration. Do not request `ads_management` or `business_management` unless a later, explicitly approved feature truly needs them. Meta may restrict app access to app roles until the app review/advanced access process is completed.

### Google Ads / GA4
Create one Google OAuth web application and use its Client ID/Secret for both provider cards. Register the callback URL. The Google Ads OAuth scope is \`https://www.googleapis.com/auth/adwords\` and requests offline access so refresh tokens can support background jobs. Enable the Google Ads API in the same Google Cloud project and request an appropriate API access level in the Google Ads API Overview page in Google Cloud Console. Google sunset developer tokens on September 9, 2026; new projects use Google Cloud project access levels instead of requesting a legacy developer token. OAuth authorization is still required to access a user's ad accounts.

### LinkedIn Ads
Create a LinkedIn developer app and request the Advertising API product/permissions. The current scopes requested are \`r_ads_reporting\` and \`r_ads\`; LinkedIn must grant the relevant product access for these permissions to work.

### Pinterest
Register a Pinterest developer app and add the callback URL. The current scopes are \`ads:read\`, \`boards:read\`, and \`pins:read\`. Pinterest's authorization-code token exchange uses HTTP Basic authentication with the app ID and client secret.

## 6. What happens after a user clicks Connect API

1. The signed-in user selects a workspace and optionally a store.
2. \`oauth-start\` checks their membership and creates a random state whose hash expires after 10 minutes.
3. The browser redirects to the provider consent page.
4. \`oauth-callback\` validates and consumes the state, exchanges the code, encrypts tokens using AES-256-GCM, and writes only encrypted tokens to \`integrations\`.
5. Growth OS shows the account as **API autorizada**.

This release does not yet fetch advertising reports, orders or analytics metrics. A connected provider will show an authorization state until the provider-specific synchronization functions are implemented.

## Security notes

- OAuth state is stored hashed, is short-lived and can be used once.
- Provider tokens are encrypted server-side before storage.
- The browser may read safe integration metadata through \`integration_directory\`, not token ciphertext.
- Do not create a browser policy or view that exposes \`access_token_ciphertext\` or \`refresh_token_ciphertext\`.
- Do not put provider client secrets, service-role keys, or the encryption key in GitHub, frontend JavaScript, or a support chat.


### Graph API version
The Meta OAuth dialog and token exchange endpoints in this integration use Graph API v27.0, the current version verified in Meta's platform versioning documentation on December 31, 2026.


## OAuth storage privilege fix
If OAuth callback logs show Postgres `42501 permission denied for table integrations`, apply `supabase/migrations/202612310004_grant_service_role_integrations.sql`. It grants table privileges only to the server-side `service_role`; browser roles retain the column-level access restrictions and cannot read encrypted token columns. No Edge Function redeployment or provider reauthorization is required after this grant; the next OAuth attempt can complete the integration row write.
