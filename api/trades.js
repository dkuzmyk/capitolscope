import identities from "../identities.json" with { type: "json" };
export default async function handler(req, res) {
  try {
    const source = await fetch(
      "https://www.capitolstockwatch.com/data/trades.json",
      { signal: AbortSignal.timeout(9000) },
    );
    if (!source.ok) throw Error("Source unavailable");
    const data = await source.json();
    const asOf = new Date().toLocaleDateString("en-CA", {
      timeZone: "America/New_York",
    });
    const rows = [];
    for (const x of data) {
      const side = x.transaction_type?.split(" ")[0];
      if (
        !["Purchase", "Sale"].includes(side) ||
        !["ST", "Stock", "CS"].includes(x.asset_type) ||
        x.security_type !== "stock" ||
        !x.ticker ||
        !x.amount_range_low ||
        !x.amount_range_high ||
        !x.transaction_date ||
        !x.filing_date ||
        x.transaction_date > x.filing_date ||
        x.filing_date > asOf
      )
        continue;
      const w = x.window_advantage || {};
      const person = identities[x.filer_id] || {
        name: x.filer_name,
        party: x.party,
        face: "",
      };
      if (!person.name || !["senate", "house"].includes(x.chamber)) continue;
      rows.push({
        ...person,
        state: x.state,
        chamber: x.chamber === "house" ? "House" : "Senate",
        date: x.filing_date,
        trade: x.transaction_date,
        ticker: x.ticker,
        asset: x.asset_name,
        side: side === "Purchase" ? "Buy" : "Sell",
        low: x.amount_range_low,
        high: x.amount_range_high,
        owner: x.owner,
        url: /^https:\/\/(disclosures-clerk.house|efdsearch.senate)\.gov\//.test(
          x.doc_url,
        )
          ? x.doc_url
          : null,
        entry: w.p_file,
        before: w.p_trade,
        last: w.p_current,
      });
    }
    if (rows.length < 100) throw Error("Insufficient records");
    rows.sort((a, b) => b.date.localeCompare(a.date));
    res.setHeader(
      "Cache-Control",
      "public, max-age=600, s-maxage=43200, stale-while-revalidate=86400",
    );
    res.status(200).json({ asOf, rows });
  } catch (e) {
    console.error(e.message);
    res.status(503).json({ error: "Use local snapshot" });
  }
}
