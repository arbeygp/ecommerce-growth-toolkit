# Growth OS — E-commerce & Meta Ads KPI Toolkit

Growth OS is an open-source, browser-based dashboard for e-commerce teams and digital marketers. It connects Meta Ads delivery and acquisition metrics with store conversion and simplified profitability calculations.

## v1.3.1 features

- Universal CSV import: preserves every source column and every non-empty record, including columns not recognized as standard KPIs.
- Dynamic metric catalog: automatically categorizes all imported columns, calculates totals for volume/value fields and row-level averages for rates, ratios and unit-cost fields.
- Automatic standard KPI detection: maps spend, impressions, reach, outbound clicks, landing page views, purchase value, add-to-cart, checkout and purchase count when the source provides a reliable field.
- Meta Ads exports that use `Results` plus `Result indicator` are supported for purchase counts when the result indicator identifies purchases.
- Full raw-data explorer with every original column, campaign search and filters for spend / inactive status.
- CSV parser supports comma, semicolon and tab delimiters, quoted values, escaped quotes and UTF-8 BOM.
- Search and category filters across the dynamic metric catalog.

## v1.3.1.1 features

- Full Meta Ads report explorer and summary.
- Search campaign names and filter records by spend / inactive status.
- Metric groups for delivery, purchases, checkout/cart, content/landing, clicks, video, messaging and configuration.

## v1.1 features

- Store KPIs: revenue, orders, AOV, conversion rate, MER, revenue per session.
- Meta Ads: spend, impressions, reach, frequency, CPM, link CPC, link CTR, landing page views, cost per LPV, add-to-cart, checkout, purchases, purchase value and ROAS.
- CSV import: delimiter detection (comma, semicolon, tab), quoted-field parsing, common English/Spanish header detection, editable column mapping, preview and aggregation across rows.
- Funnel: impression-to-purchase volume and stage conversion rates.
- Profitability: gross margin, contribution margin, break-even ROAS, POAS and contribution after ads.
- Campaign comparison: manually add/edit/remove campaign rows.
- CSV export of dashboard input values and headline calculations.

## Importing a Meta Ads CSV

1. In Ads Manager, export a report as CSV.
2. Keep the report at one consistent level (campaign, ad set or ad) and one date range.
3. Open the **Meta Ads** section in Growth OS and select the CSV.
4. Review the file summary and preview. Every source column remains available in the raw-data explorer and dynamic metric catalog.
5. Select **Importar todas las métricas**. Recognized standard fields update the headline KPI inputs; unrecognized fields remain available in the catalog and full table.
6. Check currency, date range, attribution settings and aggregation assumptions before interpreting results.

### Standard KPI mapping

The importer recognizes common English and Spanish variants for spend, impressions, reach, outbound clicks, landing page views, purchase count, purchase conversion value, adds to cart and initiated checkouts. All other fields are still retained and displayed; they are not discarded just because they do not map to a headline KPI.

## Run locally or publish

Open `index.html` in a modern browser. No build tools, backend, account, API token or external service is required. GitHub Pages can host the static site.

## Data and calculation caveats

- The app does not connect to Meta or retrieve live account data. CSV files are read locally in the browser.
- Additive metrics are summed across rows. Rate, ratio, frequency, ROAS and unit-cost fields are shown as row-level averages in the metric catalog rather than being summed. This average is descriptive, not necessarily the mathematically correct weighted account-level rate.
- Reach can overlap between campaigns/ad sets and may be double-counted when rows are summed. Treat it as a row-sum indicator, not deduplicated account reach.
- Do not import a report that contains both summary/total rows and detail rows, or additive metrics may be double-counted.
- Export only one reporting level at a time (campaign OR ad set OR ad) and one date range.
- Meta-attributed revenue and store revenue are separate metrics. They may differ due to attribution windows, modeled conversions, tracking and reporting definitions.
- Currency is currently displayed as COP. If the CSV is in another currency, convert it consistently before comparing with store inputs.
- Profitability is an estimate and excludes fixed overhead, taxes, financing and any variable costs not entered.
- A zero denominator displays zero; verify source data before using the result for decisions.

## Roadmap

- Group imported rows automatically by campaign and show campaign-level KPIs with weighted rates where source data supports them.
- Support configurable currency and date ranges.
- Add CSV import profiles for Shopify, WooCommerce and GA4.
- Add product-level margin, new vs returning customers and cohort analysis.
- Explore authorized Meta Marketing API integration.

## Contributing

Issues, translations, bug reports and pull requests are welcome.

## License

MIT.


## v1.3.1 import button clarification
Selecting a CSV reads and preserves every source column and row, and populates the complete metric catalog. The action button applies compatible standard fields to the main KPI form and refreshes the full report/catalog; non-standard columns remain available in the full explorer.


## v1.4 — Local Marketing Intelligence

### New capabilities
- Browser-local persistence of the last confirmed CSV import using localStorage. The last dataset is restored on reload in the same browser.
- Local import history (up to eight entries) with filename, save date, row/column counts, spend and purchase value.
- Derived Meta Ads KPIs: CPM, link CTR, link CPC, frequency, cost per landing page view, cost per add-to-cart, cost per checkout, CPA, ROAS and funnel progression rates.
- Automatic campaign-level grouping from the `Campaign name` column, with spend, purchases, purchase value, CPA and ROAS.
- Rule-based diagnostics with explicit, conservative thresholds and explanatory caveats.
- No external server, account connection or third-party analytics dependency. Data remains in the browser's local storage.

### Important data notes
- This release does not connect to Meta Marketing API or store data in a cloud database.
- Local storage is browser/device-specific and has quota limits. Export a backup before clearing browser data or changing devices.
- Reach and frequency can be non-additive when the CSV contains multiple campaign/ad-set/ad rows. Aggregated values must be interpreted at the report's selected level.
- ROAS uses purchase conversion value divided by spend; attribution and reporting windows must be consistent.
- Diagnostic thresholds are configurable in future releases and are not universal performance benchmarks.


## v1.5 — Marketing Intelligence Platform

### Product and visual improvements
- Refined dark SaaS visual system with stronger hierarchy, responsive intelligence panels, campaign investment/value visualization and improved card/table treatment.
- Added an interactive performance explorer for campaign, ad set and ad levels when the corresponding name column exists in the CSV.
- Added combined group-level metrics: spend, purchases, attributed purchase value, CPA, ROAS, CTR and source row count. Ratios are recalculated from group totals.
- Added a campaign investment/value comparison chart, top-performing ad ranking and a review list of ads with spend but no attributed purchases.
- Added data coverage, reporting-period and detected-granularity indicators.
- Added search and sort controls to the performance explorer.

### Analytical safeguards
- Ad-level rankings require an `Ad name` column; ad-set analysis requires an `Ad set name` column. The interface explains when the selected granularity is unavailable.
- Campaign/ad set/ad aggregates are calculated only from the imported rows. Import one report level and one date range at a time.
- ROAS and CPA are calculated from aggregated numerator and denominator totals, not averages of row-level ratios.
- The spend/value visualization uses independent values on a common scale; it is a visual comparison, not profit.
- Meta attribution and store sales are not interchangeable. Validate attribution window, reporting level and currency before acting.
- Frequency and reach can be non-additive across rows. Treat totals as directional when the report contains multiple entities.

### Browser storage
- Local persistence remains browser/device-specific. Export JSON backups regularly; clearing site data can remove the local dataset.


## v1.6 — Multi-Channel Growth Platform

### Multi-source file import
- Added CSV, XLSX, XLS and XLSM file selection.
- Excel workbooks are read in the browser with SheetJS; the first worksheet is imported and its name is reported. Other worksheets remain unchanged in the original file.
- Added source selector for Meta Ads, Google Ads, GA4, Shopify, WooCommerce, TikTok Ads, Pinterest Ads, LinkedIn Ads and X Ads.
- Added provider-specific import entry points and source labels in local history/backups.
- Expanded conservative field detection for common advertising and commerce export headers such as cost/spend, clicks, sessions, conversion value/revenue, orders and purchases.
- Preserves all original columns and records even when a source-specific field is not mapped to a headline KPI.

### Integrations boundary
- The integration workspace provides file-import routes for all nine platforms.
- Direct account synchronization is not active in this static GitHub Pages release. Production API connections require each provider's OAuth consent, registered application credentials, a secure backend/token vault, webhook or scheduled sync infrastructure, and provider-specific scopes.
- Never put provider client secrets, access tokens or refresh tokens in the public repository or browser JavaScript.
- GA4, Shopify and WooCommerce exports have different schemas and business definitions. Review mappings before combining their metrics with paid-media reports.

### Data handling
- XLS/XLSX parsing uses SheetJS loaded from jsDelivr. Excel import therefore needs an internet connection to load the library.
- Only the first worksheet is imported in v1.6. If the workbook has multiple tabs, export the relevant tab separately before importing.
- Local browser persistence remains device/browser-specific and subject to browser storage quotas.

### v1.6 multi-source workspace
- Added source selection and file import profiles for Meta Ads, Google Ads, Google Analytics 4, Shopify, WooCommerce, TikTok Ads, Pinterest Ads, LinkedIn Ads and X Ads.
- Supports CSV, XLSX, XLS and XLSM. Excel parsing uses SheetJS from jsDelivr and imports the first worksheet in the workbook.
- Saves the latest dataset separately per selected platform in browser local storage, in addition to the current active dataset and import history. The channel hub can reopen saved provider datasets.
- Expanded common field aliases for ad spend/cost, clicks, impressions, sessions, conversion counts, orders, revenue and conversion value.
- Store-platform imports (Shopify, WooCommerce, GA4) can populate store revenue and order fields when compatible columns are detected. Advertising platform imports populate advertising metrics.
- Added an editorial overview hero, channel hub, source cards, richer card depth, responsive layouts and refined table interactions.

### API connection status
- Provider cards currently support CSV/Excel import and local dataset storage, not live account synchronization.
- Live API connections require provider-approved OAuth applications, server-side credential/token handling, scopes, scheduled sync and provider-specific normalization. These are not implemented in static GitHub Pages v1.6.
- Do not place OAuth client secrets, access tokens or refresh tokens in public JavaScript or the repository.
- Each platform export can use different attribution, conversion and revenue definitions. Confirm mapping and reporting period before combining datasets.


## v1.7 — Cloud & API foundation (in progress)

- Maintains GitHub Pages and the existing browser-based CSV/XLS/XLSX importers.
- Adds optional Supabase JS v2 connection using Project URL and publishable key; local mode remains available when cloud is not configured.
- Adds authentication UI (sign in/sign up), organization/workspace selector, organization creation through the `create-organization` Edge Function, and store selector.
- Adds Report Studio sections for weekly, monthly and annual executive reporting. Report generation remains staged until the normalized KPI store and integrations are deployed.
- Provider OAuth/API sync is not yet implemented. Provider cards continue to offer local file import.
- Configure Supabase URL + publishable key from Integrations. Never enter `service_role`, secret API keys or provider tokens in the browser.


### Supabase deployment
1. Create a Supabase project and copy its Project URL and publishable key into Growth OS → Integrations.
2. Install the Supabase CLI and authenticate: `npm install -g supabase`, then `supabase login`.
3. From the repository root, link the project: `supabase link --project-ref YOUR_PROJECT_REF`.
4. Apply the database migration: `supabase db push`.
5. Configure the server-only secret key for Edge Functions in Supabase project secrets. Never commit it or add it to the frontend.
6. Deploy the functions: `supabase functions deploy health`, `supabase functions deploy create-organization`, and `supabase functions deploy ingest-batch`.
7. In Supabase Auth, configure the allowed site URL and redirect URLs for the GitHub Pages domain. Enable email confirmation according to the desired account policy.

The initial cloud foundation stores organizations, memberships, stores, integration metadata, ingestion batches, normalized metric facts, report runs and alerts. It does not yet implement provider OAuth, token encryption, automatic provider sync, raw-file upload to Storage, metric normalization from incoming files, or report rendering. These remain separate implementation phases.


## v1.7.1 — Central account configuration and release updates

- Supabase Project URL and public publishable key are configured once in `src/supabase-config.js`. The publishable key is intended for browser use; privileged keys must never be placed in frontend assets.
- End users no longer see backend connection fields or a "Save and connect" action.
- Sign-in and sign-up are available globally from the application header. New accounts use email confirmation and redirect back to the current Growth OS origin.
- Session state and sign-out are visible from every section.
- A non-cached `version.json` check notifies users when a newer release is available. Applying an update preserves Supabase sessions and local imports.
- Each release bumps the CSS/JS asset query versions and updates `version.json`.


## v1.7.2 — Integration visual polish and update polling

- Adds the missing integration ecosystem layout styles: orbit illustration, provider cards, API status and responsive behaviour.
- Restores the Import data hero action to open the file importer.
- Checks for new releases on load, when the tab becomes visible, and every five minutes. Updates are opt-in via the update banner and do not clear stored sessions or local datasets.


## v1.8.1 — OAuth authorization foundation

- Adds "Conectar API" for Meta Ads, Google Ads, GA4, LinkedIn Ads and Pinterest.
- Uses a server-side OAuth authorization-code flow with short-lived, single-use, hashed state values.
- Provider access/refresh tokens are encrypted with AES-256-GCM before insertion into the integrations table.
- Provider API synchronization, account discovery and metric normalization are still a subsequent phase; authorization alone does not mean metrics have started syncing.
- Shopify, WooCommerce, TikTok and X are explicitly marked as API flows in preparation; CSV/XLSX/XLS import remains available for every source.
- Register this callback URL in each provider developer app: `https://nswseglmtpagmevzivme.supabase.co/functions/v1/oauth-callback`.
- Edge Function Secrets required: `META_CLIENT_ID`, `META_CLIENT_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `LINKEDIN_CLIENT_ID`, `LINKEDIN_CLIENT_SECRET`, `PINTEREST_CLIENT_ID`, `PINTEREST_CLIENT_SECRET`, `OAUTH_TOKEN_ENCRYPTION_KEY` and `GROWTH_OS_APP_URL`.
- Google Ads, LinkedIn Marketing and Pinterest may require provider API product approval and additional provider-specific credentials before report calls are allowed.

- OAuth status wording distinguishes "API autorizada" from ongoing metric synchronization. A provider account being authorized does not by itself mean reports are already syncing.


See [OAuth setup and deployment](docs/oauth-setup.md) for provider credentials, callback registration, Edge Function deployment and the current synchronization boundary.
