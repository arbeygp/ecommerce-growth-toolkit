# E-commerce Growth OS — KPI Toolkit

An open-source, browser-based dashboard for e-commerce performance and Meta Ads analysis. Built for small businesses, marketers and e-commerce operators who need to connect media metrics with store economics.

## Current features

### Store performance
- Revenue, orders, average order value (AOV)
- Store conversion rate and revenue per session
- Marketing efficiency ratio (MER)
- Cost per acquisition (CPA)

### Meta Ads metrics
- Spend, impressions, reach and frequency
- CPM, link CPC and link CTR
- Landing page views and cost per landing page view
- Add-to-cart and checkout costs
- Meta-attributed purchases, conversion value and ROAS

### Funnel diagnostics
- Impressions → link clicks → landing page views → add to cart → checkout → purchase
- Stage-to-stage conversion rates

### Profitability
- Gross margin and contribution margin
- Break-even ROAS
- Contribution after advertising
- POAS (pre-ad contribution divided by ad spend)

### Campaign comparison
- Add, edit and remove campaigns
- Compare spend, purchases, revenue, CPA and ROAS
- Export KPI inputs and calculated headline metrics to CSV

## Run
Open `index.html` in a modern browser. No build step, server, account or API key is required.

## Important data notes
This version uses manual inputs and illustrative demo values. It does not connect to Meta Marketing API, Shopify, WooCommerce, GA4 or any live data source. Meta-attributed revenue and store revenue are separate inputs because attribution windows and reporting definitions can differ.

Profitability is a simplified estimate. It excludes fixed overhead, taxes, financing costs and any variable costs not entered by the user.

## Roadmap
1. Import campaign reports from Meta Ads CSV exports.
2. Add date ranges and saved reporting periods.
3. Add product-level profitability and cohort / repeat-purchase metrics.
4. Add integrations with Meta Marketing API and store platforms, with explicit user authorization.
5. Add alerts, benchmarks and AI-assisted interpretation with transparent formulas.

## Contributing
Bug reports, feature requests, translations and pull requests are welcome.

## License
MIT.
