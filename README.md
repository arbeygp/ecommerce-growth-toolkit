# Growth OS — E-commerce & Meta Ads KPI Toolkit

Growth OS is an open-source, browser-based dashboard for e-commerce teams and digital marketers. It connects Meta Ads delivery and acquisition metrics with store conversion and simplified profitability calculations.

## v1.2 features

- Full 52-column Meta Ads report explorer: displays all source columns and imported records.
- Report summary: record count, rows with spend, total spend and purchase conversion value.
- Search campaign names and filter records by spend / inactive status.
- Metric catalog grouped into delivery, purchases, checkout/cart, content/landing, clicks, video, messaging and configuration.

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
4. Review the automatically detected column mappings. Adjust any incorrect mapping.
5. Import the metrics. The values are aggregated across all non-empty data rows and replace the Meta Ads input fields.
6. Check currency, date range, attribution settings and totals before interpreting results.

### Supported common column names

The importer recognizes common English and Spanish variants for spend, impressions, reach, link clicks, landing page views, purchases, purchase conversion value, adds to cart and initiated checkouts. If a column is not detected, use the mapping dropdowns.

## Run locally or publish

Open `index.html` in a modern browser. No build tools, backend, account, API token or external service is required. GitHub Pages can host the static site.

## Data and calculation caveats

- The app does not connect to Meta or retrieve live account data. CSV files are read locally in the browser.
- CSV rows are summed. Do not import a report that contains both summary/total rows and detail rows, or metrics may be double-counted.
- Export only one reporting level at a time (campaign OR ad set OR ad) and one date range.
- Meta-attributed revenue and store revenue are separate metrics. They may differ due to attribution windows, modeled conversions, tracking and reporting definitions.
- Currency is currently displayed as COP. If the CSV is in another currency, convert it consistently before comparing with store inputs.
- Profitability is an estimate and excludes fixed overhead, taxes, financing and any variable costs not entered.
- A zero denominator displays zero; verify source data before using the result for decisions.

## Roadmap

- Group imported rows automatically by campaign and show campaign-level KPIs.
- Support configurable currency and date ranges.
- Add CSV import profiles for Shopify, WooCommerce and GA4.
- Add product-level margin, new vs returning customers and cohort analysis.
- Explore authorized Meta Marketing API integration.

## Contributing

Issues, translations, bug reports and pull requests are welcome.

## License

MIT.
