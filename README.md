# CapitolScope

[Live dashboard](https://capitolscope.vercel.app) · [Data credits](ATTRIBUTION.md)

Congressional stock disclosure explorer with a Vite and React frontend and a Vercel function. No API key or brokerage account is required.

## Run and verify

- Use Node 22. Run `npm ci` and `npm run dev` for local development with the bundled snapshot.
- Run `npm test` to check the score, price calculations and rolling window. Run `npm run build` for production.
- Install Chromium with `npx playwright install chromium`. With the local app on port 5192, run `node scripts/smoke.mjs`. Pass a different base URL as the first argument to test another deployment.
- Deploy with `npx vercel --prod`. The production app requests /api/trades, cached on Vercel for 12 hours per cache region. The next request after expiry triggers revalidation and may receive cached data while the refresh runs. If that request fails or times out, it loads the bundled data and shows its original date.
- Run `python3 scripts/refresh.py` with Python requests installed to refresh the bundled backup, identity map and portraits before a new deployment. New members can appear in the live feed before their portraits are refreshed.

## Sources and limitations

The transaction and price data are adapted from [CapitolStockWatch](https://www.capitolstockwatch.com/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The [feed documentation](https://github.com/MichaelBMiner/capitol-stock-watch-open-data) describes the upstream data. Source links point to the House Clerk and Senate eFD. Member information and portraits use the [United States Project](https://unitedstates.github.io/) and Congressional Bioguide.

Only identifiable stock buys and sells with amount ranges are included. This is a rolling source snapshot, with no archival database. Check the original filing before relying on any row. The displayed update date is the feed retrieval date. Individual quotes can be older.

See model.js for scoring and the in-app methodology for assumptions. The simulator models equal-dollar buys held through the snapshot. The filing-day price is a proxy and can precede public availability. Returns exclude dividends, taxes, subsequent exits and unrealized positions outside the feed. The app cannot determine actual holdings or profits.

## License

CapitolScope source code is available under the [MIT License](LICENSE). The [CapitolStockWatch](https://www.capitolstockwatch.com/) dataset is licensed separately under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See [data and asset credits](ATTRIBUTION.md) for attribution and modifications.
