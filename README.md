# Growth OS — E-commerce & Meta Ads KPI Toolkit

Growth OS is an open-source, browser-based dashboard for e-commerce teams and digital marketers. It connects Meta Ads delivery and acquisition metrics with store conversion and simplified profitability calculations.

## v1.3 features

- Universal CSV import: preserves every source column and every non-empty record, including columns not recognized as standard KPIs.
- Dynamic metric catalog: automatically categorizes all imported columns, calculates totals for volume/value fields and row-level averages for rates, ratios and unit-cost fields.
- Automatic standard KPI detection: maps spend, impressions, reach, outbound clicks, landing page views, purchase value, add-to-cart, checkout and purchase count when the source provides a reliable field.
- Meta Ads exports that use `Results` plus `Result indicator` are supported for purchase counts when the result indicator identifies purchases.
- Full raw-data explorer with every original column, campaign search and filters for spend / inactive status.
- CSV parser supports comma, semicolon and tab delimiters, quoted values, escaped quotes and UTF-8 BOM.
- Search and category filters across the dynamic metric catalog.

## v1.2 features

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
