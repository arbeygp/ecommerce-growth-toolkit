# Growth OS v1.7 — Implementation checklist

## A. Supabase project
- [ ] Create Supabase project and select a region close to target users.
- [ ] Configure Auth email provider and redirect URLs for the GitHub Pages domain.
- [ ] Apply \`supabase/migrations/202612290001_growth_os_core.sql\` with \`supabase db push\`.
- [ ] Review RLS policies with two separate users in separate organizations.
- [ ] Create a private Storage bucket for source files and add organization-scoped policies before enabling file upload.
- [ ] Configure server-only Edge Function secrets; never expose the service role key in GitHub Pages.
- [ ] Deploy \`health\`, \`create-organization\`, and \`ingest-batch\`.

## B. Frontend / workspace
- [x] Add Supabase JS v2 client.
- [x] Add email sign-in, sign-up and logout.
- [x] Add workspace selector and organization creation.
- [x] Add store registration and selection.
- [x] Preserve existing CSV/XLS/XLSX importers and local mode.
- [ ] Upload source files to private Storage with organization-scoped object paths.
- [ ] Normalize uploaded rows into \`metric_facts\` with idempotency keys.
- [ ] Add explicit cloud-sync action and import status feedback.

## C. Provider integrations
For each provider:
- [ ] Register OAuth application and exact redirect URI.
- [ ] Validate OAuth \`state\`, scopes and organization context.
- [ ] Exchange authorization code only in an Edge Function.
- [ ] Encrypt access/refresh tokens before database persistence.
- [ ] Implement refresh-token rotation and expiry handling.
- [ ] Add incremental sync, pagination, rate-limit handling and retries.
- [ ] Validate webhook signatures where available.
- [ ] Add connection health and last successful sync.

## D. Analytics and reporting
- [ ] Canonical KPI dictionary with formula, unit, source and aggregation rule.
- [ ] Separate store revenue from platform-attributed revenue to prevent double counting.
- [ ] Add product margin, customer cohorts, retention and LTV metrics.
- [ ] Build weekly, monthly and yearly report templates.
- [ ] Render reports to PDF, slides and XLSX.
- [ ] AI-generated narratives must cite underlying metric facts and flag missing data.

## E. Release checks
- [ ] Test no-Supabase local mode.
- [ ] Test sign-up, email confirmation, sign-in, session restore and sign-out.
- [ ] Test organization and store isolation with separate users.
- [ ] Verify no service-role key or provider credential exists in frontend assets.
- [ ] Merge the pull request only after the Supabase project is configured and smoke tests pass.
