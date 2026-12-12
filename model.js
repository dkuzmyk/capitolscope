export const day = 86400000;
export const iso = (d) => new Date(d).toISOString().slice(0, 10);
export const sum = (a, f) => a.reduce((s, t) => s + f(t), 0);
export const avg = (a, f) => (a.length ? sum(a, f) / a.length : null);
export const mid = (t) => (t.low + t.high) / 2;
export const lag = (t) => (Date.parse(t.date) - Date.parse(t.trade)) / day;
export const gain = (t, key = "entry") =>
  t[key] > 0 && t.last > 0 ? (t.last / t[key] - 1) * 100 : null;
export function profile(list) {
  const buys = [
    ...new Map(
      list
        .filter((t) => t.side === "Buy" && gain(t) != null)
        .map((t) => [t.date + t.ticker, t]),
    ).values(),
  ];
  const n = buys.length,
    ret = avg(buys, (t) => gain(t)),
    win = avg(buys, (t) => gain(t) > 0) * 100;
  const score =
    n >= 5
      ? Math.round(
          50 +
            (n / (n + 10)) *
              (0.6 * Math.max(-50, Math.min(50, 2 * ret)) + 0.4 * (win - 50)),
        )
      : null;
  return { ...list[0], list, buys, n, ret, win, score };
}
export function activity(rows, end, length) {
  const bins = {};
  for (let t of rows) {
    const b = (bins[t.date] ??= {
      Buy: 0,
      Sell: 0,
      volume: 0,
      people: new Set(),
    });
    b[t.side]++;
    b.volume += mid(t);
    b.people.add(t.name);
  }
  return Array.from({ length }, (_, i) => {
    const at = end - (length - i - 1) * day;
    let Buy = 0,
      Sell = 0,
      volume = 0,
      people = new Set();
    for (let j = 0; j < 14; j++) {
      const b = bins[iso(at - j * day)];
      if (b) {
        Buy += b.Buy;
        Sell += b.Sell;
        volume += b.volume;
        b.people.forEach((p) => people.add(p));
      }
    }
    return {
      date: iso(at),
      Buy,
      Sell,
      volume,
      people: people.size,
      count: Buy + Sell,
    };
  });
}
