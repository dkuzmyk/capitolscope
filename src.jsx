import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/inter";
import {
  LayoutDashboard,
  Users,
  ArrowLeftRight,
  Calculator,
  Bookmark,
  Info,
  ArrowRight,
  ChevronRight,
  ChevronLeft,
  Search,
  Wallet,
  TrendingUp,
  X,
  ChartNoAxesCombined,
  Landmark,
} from "lucide-react";
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { sum, avg, mid, lag, profile, activity, gain, day } from "./model";
import "./style.css";
const root = createRoot(document.querySelector("#root"));
const number = (n) => n.toLocaleString("en-US", { maximumFractionDigits: 1 });
const usd = (n) => "$" + number(Math.round(n));
const compact = (n) =>
  "$" +
  (n >= 1e6
    ? number(n / 1e6) + "M"
    : n >= 1000
      ? number(n / 1000) + "K"
      : number(n));
const date = (s, year = true) =>
  new Date(s).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: year ? "numeric" : undefined,
    timeZone: "UTC",
  });
const tabs = ["Overview", "Politicians", "Trades", "Simulator", "Watchlist"];
const icons = [LayoutDashboard, Users, ArrowLeftRight, Calculator, Bookmark];
const pct = (n) => (n == null ? "—" : (n > 0 ? "+" : "") + n.toFixed(2) + "%");
const Return = ({ v }) => (
  <strong className={v == null ? "muted" : v >= 0 ? "green" : "red"}>
    {pct(v)}
  </strong>
);
function Person({ p }) {
  return (
    <span className="identity">
      {p.face ? (
        <img src={"/faces/" + p.face + ".jpg"} alt="" />
      ) : (
        <i>{p.name[0]}</i>
      )}
      <span>
        <b>{p.name}</b>
        <small>
          <em className={p.party}>{p.party === "Unknown" ? "–" : p.party}</em>{" "}
          {p.chamber} · {p.state}
        </small>
      </span>
    </span>
  );
}
function Spark({ data, color, id }) {
  const lo = Math.min(...data),
    range = Math.max(...data) - lo || 1;
  const pts = data.map((v, i) => [
    (i * 94) / (data.length - 1),
    32 - ((v - lo) * 28) / range,
  ]);
  return (
    <svg viewBox="0 0 96 40" width="96" height="40">
      <defs>
        <linearGradient id={id} x2="0" y2="100%">
          <stop stopColor={color} stopOpacity=".21" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon
        fill={"url(#" + id + ")"}
        points={"0,40 " + pts.join(" ") + " 94,40"}
      />
      <polyline
        points={pts.join(" ")}
        stroke={color}
        strokeWidth="2"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}
function Metrics({ items }) {
  return (
    <div className="metrics">
      {items.map(([title, value, Icon, color, data], i) => (
        <div className="card stat" key={title}>
          <div>
            <i style={{ color, background: color + "14" }}>
              <Icon size={18} />
            </i>
            {title}
          </div>
          <section>
            <b>{value}</b>
            {data && <Spark id={"spark" + i} color={color} data={data} />}
          </section>
        </div>
      ))}
    </div>
  );
}
const colors = ["#3264fa", "#0ab798", "#8856ef", "#f39136"];
function Chart({ rows }) {
  const [range, set] = useState("6M"),
    end = Date.parse(rows[0].date);
  const data = activity(
    rows,
    end,
    {
      "1M": 30,
      "3M": 90,
      "6M": 183,
      YTD: 1 + (end - Date.parse(rows[0].date.slice(0, 4) + "-01-01")) / day,
    }[range],
  );
  return (
    <div className="card chart">
      <section>
        <h2>Trading activity</h2>
        <div className="segments">
          {["1M", "3M", "6M", "YTD"].map((r) => (
            <button
              key={r}
              className={r === range ? "on" : ""}
              onClick={() => set(r)}
            >
              {r}
            </button>
          ))}
        </div>
      </section>
      <div className="legend">
        <span>Buys</span>
        <span>Sells</span>
        <small>14-day rolling totals</small>
      </div>
      <div className="plot">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ left: -22, right: 16, top: 6, bottom: 0 }}
          >
            <defs>
              {colors.slice(0, 2).map((c, i) => (
                <linearGradient key={c} id={"grad" + i} x2="0" y2="100%">
                  <stop stopColor={c} stopOpacity=".19" />
                  <stop offset="1" stopColor={c} stopOpacity=".01" />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid
              vertical={false}
              strokeDasharray="4 4"
              stroke="#e1e6ef"
            />
            <XAxis
              dataKey="date"
              tickFormatter={(d) => date(d, false)}
              minTickGap={36}
              tickMargin={12}
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11, fill: "#798499" }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tickMargin={9}
              tick={{ fontSize: 11, fill: "#798499" }}
            />
            <Tooltip
              labelFormatter={(d) => date(d)}
              contentStyle={{ borderRadius: 10, fontSize: 13 }}
            />
            {["Buy", "Sell"].map((key, i) => (
              <Area
                key={key}
                type="monotone"
                isAnimationActive={false}
                dataKey={key}
                stroke={colors[i]}
                strokeWidth={2.4}
                fill={"url(#grad" + i + ")"}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
function Select({ options, value, set, label }) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => set(e.target.value)}
    >
      {options.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
  );
}
function SearchBox({ q, set, placeholder }) {
  return (
    <label className="search">
      <Search size={17} />
      <input
        type="search"
        placeholder={placeholder}
        value={q}
        onChange={(e) => set(e.target.value)}
      />
    </label>
  );
}
function Pager({ n, page, set }) {
  return (
    n > 12 && (
      <section className="pager">
        <small>
          {page * 12 + 1}–{Math.min(n, page * 12 + 12)} of {number(n)}
        </small>
        <div>
          <button disabled={!page} onClick={() => set(page - 1)}>
            <ChevronLeft />
          </button>
          <button disabled={page * 12 + 12 >= n} onClick={() => set(page + 1)}>
            <ChevronRight />
          </button>
        </div>
      </section>
    )
  );
}
const logos = Object.keys(import.meta.glob("./public/logos/*.png")).map(
  (x) => x.split("/").pop().split(".")[0],
);
function Trades({ rows, go, open, short = false }) {
  const [q, setQ] = useState(""),
    [side, setS] = useState("All trades"),
    [ch, setC] = useState("All chambers"),
    [page, setPage] = useState(0);
  const filtered = rows.filter(
    (t) =>
      (side === "All trades" || side === t.side) &&
      (ch === "All chambers" || ch === t.chamber) &&
      [t.ticker, t.name, t.asset]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  const list = short
    ? [...new Map(filtered.map((t) => [JSON.stringify(t), t])).values()]
    : filtered;
  const change = (f) => (v) => {
    setPage(0);
    f(v);
  };
  return (
    <div className="card table">
      <section className="pad">
        <h2>{short ? "Latest trades" : "Trade history"}</h2>
        {short ? (
          <button className="link" onClick={() => go(2)}>
            View all trades <ArrowRight />
          </button>
        ) : (
          <div className="filters">
            <SearchBox
              q={q}
              set={change(setQ)}
              placeholder="Search politician or stock"
            />
            <Select
              label="Trade type"
              value={side}
              set={change(setS)}
              options={["All trades", "Buy", "Sell"]}
            />
            <Select
              label="Chamber"
              value={ch}
              set={change(setC)}
              options={["All chambers", "House", "Senate"]}
            />
          </div>
        )}
      </section>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              {[
                "Politician",
                "Stock",
                "Type",
                "Amount",
                "Traded",
                "Filed",
                "Since filing",
                "",
              ].map((k) => (
                <th key={k}>{k}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.slice(page * 12, short ? 6 : page * 12 + 12).map((t, i) => (
              <tr key={i} onClick={() => open(t)}>
                <td>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      go(5, t.name);
                    }}
                  >
                    <Person p={t} />
                  </button>
                </td>
                <td>
                  <span className="identity asset">
                    {logos.includes(t.ticker) ? (
                      <img src={"/logos/" + t.ticker + ".png"} alt="" />
                    ) : (
                      <i>{t.ticker.slice(0, 2)}</i>
                    )}
                    <span>
                      <b>{t.ticker}</b>
                      <small>{t.asset}</small>
                    </span>
                  </span>
                </td>
                <td>
                  <b className={"tag " + t.side}>{t.side}</b>
                </td>
                <td>
                  {usd(t.low)} – {usd(t.high)}
                </td>
                <td>{date(t.trade)}</td>
                <td>{date(t.date)}</td>
                <td>
                  <Return v={gain(t)} />
                </td>
                <td>
                  <button aria-label="Trade details">
                    <ChevronRight size={17} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!list.length && <p>No matching trades.</p>}
      {!short && <Pager n={list.length} page={page} set={setPage} />}
    </div>
  );
}
function Ranking({ people, go, short, star }) {
  const [q, set] = useState(""),
    [ch, setCh] = useState("All chambers"),
    [sort, setSort] = useState("Score");
  let list = people.filter(
    (p) =>
      p.name.toLowerCase().includes(q.toLowerCase()) &&
      (ch === "All chambers" || ch === p.chamber),
  );
  if (sort === "Return")
    list.sort((a, b) => (b.ret ?? -Infinity) - (a.ret ?? -Infinity));
  if (sort === "Trades") list.sort((a, b) => b.list.length - a.list.length);
  return (
    <div className={"card ranking " + (short ? "mini" : "")}>
      <section>
        <h2>{short ? "Top performers" : "Politician rankings"}</h2>
        {short ? (
          <button className="link" onClick={() => go(1)}>
            View all <ArrowRight />
          </button>
        ) : (
          <div className="filters">
            <SearchBox q={q} set={set} placeholder="Search politicians" />
            <Select
              label="Chamber"
              value={ch}
              set={setCh}
              options={["All chambers", "House", "Senate"]}
            />
            <Select
              label="Sort by"
              value={sort}
              set={setSort}
              options={["Score", "Return", "Trades"]}
            />
          </div>
        )}
      </section>
      <div className="rank header">
        <span>#</span>
        <span>Politician</span>
        {!short && (
          <>
            <span>Trades</span>
            <span>Priced buys</span>
            <span>Win rate</span>
          </>
        )}
        <span>Score</span>
        <span>Return</span>
        {!short && <span />}
      </div>
      {list.slice(0, short ? 5 : undefined).map((p, i) => (
        <div className="rank" key={p.name} onClick={() => go(5, p.name)}>
          <small>{i + 1}</small>
          <button>
            <Person p={p} />
          </button>
          {!short && (
            <>
              <span>{p.list.length}</span>
              <span>{p.n}</span>
              <span>{p.n ? number(p.win) + "%" : "—"}</span>
            </>
          )}
          <span>
            <b className="score">{p.score ?? "—"}</b>
          </span>
          <Return v={p.ret} />
          {!short && star(p)}
        </div>
      ))}
      {!list.length && (
        <p>No matches. Bookmark a politician to follow their trades here.</p>
      )}
    </div>
  );
}
function Simulator({ people, seed }) {
  const choices = people.filter((p) => p.n),
    [name, set] = useState(seed?.name || choices[0].name),
    [amount, change] = useState("10000"),
    [index, pick] = useState(
      seed?.ticker
        ? String(
            choices
              .find((p) => p.name === seed.name)
              .buys.findIndex(
                (t) => t.date === seed.date && t.ticker === seed.ticker,
              ),
          )
        : "-1",
    ),
    [fee, cost] = useState(0);
  const p = choices.find((p) => p.name === name),
    list = index === "-1" ? p.buys : [p.buys[index]],
    capital = Math.max(0, Math.min(1e9, Number(amount) || 0));
  const result = (t) => ((capital / list.length) * (gain(t) - fee / 100)) / 100;
  const profit = sum(list, result);
  return (
    <>
      <div className="card sim">
        <h2>Replay disclosed purchases</h2>
        <div className="fields">
          <label>
            Politician
            <Select
              label="Politician"
              options={choices.map((p) => p.name)}
              value={name}
              set={(v) => {
                set(v);
                pick("-1");
              }}
            />
          </label>
          <label>
            Purchase
            <select value={index} onChange={(e) => pick(e.target.value)}>
              <option value="-1">All {p.n} buys · equal weight</option>
              {p.buys.map((t, i) => (
                <option value={i} key={i}>
                  {t.ticker} · {date(t.date)}
                </option>
              ))}
            </select>
          </label>
          <label>
            Investment ($)
            <input
              type="number"
              min="0"
              max="1000000000"
              value={amount}
              onChange={(e) => change(e.target.value)}
            />
          </label>
          <label>
            Trading costs ({fee} bps)
            <input
              type="range"
              min={0}
              max={200}
              step={5}
              value={fee}
              onChange={(e) => cost(+e.target.value)}
            />
          </label>
        </div>
        <p>
          Each purchase gets {usd(capital / list.length)} at its filing-day
          price and is held to the snapshot. The price may predate public
          access. Trading costs apply once to invested capital.
        </p>
      </div>
      <Metrics
        items={[
          ["Starting amount", usd(capital), Wallet, colors[0]],
          [
            "Ending value",
            usd(capital + profit),
            ChartNoAxesCombined,
            colors[1],
          ],
          ["Estimated gain", usd(profit), TrendingUp, colors[2]],
          [
            "Net return",
            capital ? pct((profit / capital) * 100) : "—",
            Calculator,
            colors[3],
          ],
        ]}
      />
      <div className="card table">
        <h2 className="pad">Simulated positions</h2>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                {[
                  "Stock",
                  "Filing date",
                  "Entry",
                  "Latest",
                  "Price return",
                  "Net gain",
                ].map((s) => (
                  <th key={s}>{s}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {list.map((t, i) => (
                <tr key={i}>
                  <td>{t.ticker}</td>
                  <td>{date(t.date)}</td>
                  <td>${t.entry}</td>
                  <td>${t.last}</td>
                  <td>
                    <Return v={gain(t)} />
                  </td>
                  <td>{usd(result(t))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
function Portfolio({ p, go, open }) {
  const holdings = Object.entries(
    Object.groupBy(
      p.list.filter((t) => t.side === "Buy"),
      (t) => t.ticker,
    ),
  )
    .map(([key, v]) => [key, sum(v, mid)])
    .sort((a, b) => b[1] - a[1]);
  const total = sum(holdings, (x) => x[1]);
  return (
    <>
      <Metrics
        items={[
          ["Reported trades", number(p.list.length), ArrowLeftRight, colors[0]],
          ["Avg. since filing", pct(p.ret), TrendingUp, colors[1]],
          [
            "Win rate",
            p.n ? number(p.win) + "%" : "—",
            ChartNoAxesCombined,
            colors[2],
          ],
          ["Score", p.score ?? "—", Landmark, colors[3]],
        ]}
      />
      <div className="split">
        <div className="card sim">
          <h2>Disclosed purchase mix</h2>
          <p>
            Share of estimated buy volume. Sales and prior holdings are
            excluded.
          </p>
          <div className="bars">
            {holdings.map(([k, v]) => (
              <section key={k}>
                <b>{k}</b>
                <div>
                  <i style={{ width: (100 * v) / holdings[0][1] + "%" }} />
                </div>
                {number((v / total) * 100)}%
              </section>
            ))}
            {!total && "No reported purchases."}
          </div>
        </div>
        <div className="card sim">
          <h2>Estimated purchase performance</h2>
          <p>
            {p.n} priced buys held to the snapshot with equal allocations.
            Actual household profit and current holdings are unknown.
          </p>
          {p.n > 0 && (
            <>
              <section>
                From trade date{" "}
                <Return
                  v={avg(
                    p.buys.filter((t) => t.before),
                    (t) => gain(t, "before"),
                  )}
                />
              </section>
              <section>
                From filing date <Return v={p.ret} />
              </section>
              <section>
                $10,000 copy gain <b>{usd(100 * p.ret)}</b>
              </section>
              <button
                className="primary"
                onClick={() => go(3, { name: p.name })}
              >
                Simulate purchases <ArrowRight />
              </button>
            </>
          )}
        </div>
      </div>
      <Trades rows={p.list} go={go} open={open} />
    </>
  );
}
function Method() {
  return (
    <>
      <h2>Data & methodology</h2>
      <p>
        Stock purchases and sales with a ticker, dates, direction and dollar
        range. Coverage is partial, especially for the Senate. Filings can
        include household trades and repeated lots. The latest trades preview
        hides identical rows. Full history retains each reported lot.
      </p>
      <h3>Reading the charts</h3>
      <p>
        Overview totals cover the snapshot. Sparklines show 14-day rolling
        totals over the last 90 days by filing date. Volume uses the midpoint of
        each reported range. The trade table shows stock price movement even for
        sales.
      </p>
      <h3>Scoring purchases</h3>
      <p>
        We count one priced buy per ticker, filing day and member. Return is the
        equal-weight mean percentage change from filing price to latest
        available price. Win rate is the percentage above zero. Rankings require
        five buys for a score.
      </p>
      <p>
        Start at 50. Add 60% of twice the return (capped at ±50 points before
        weighting) plus 40% of win rate minus its 50% baseline. Scale that
        adjustment by n / (n + 10), where n is the buy count. This reduces the
        influence of small samples.
      </p>
      <p>
        Holding periods vary. Prices may be stale or affected by splits.
        Estimates ignore subsequent sales, taxes and dividends. Filing prices
        may be unavailable when reports appear. Historical results do not
        predict gains.
      </p>
      <p>
        Adapted from{" "}
        <a href="https://www.capitolstockwatch.com/">CapitolStockWatch</a> under{" "}
        <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.
        Portraits and names via{" "}
        <a href="https://unitedstates.github.io/">United States Project</a> and
        Congressional Bioguide.
      </p>
    </>
  );
}
function App({ rows, asOf }) {
  const [page, set] = useState(0),
    [focus, select] = useState(null),
    [modal, open] = useState(null),
    [saved, save] = useState(() =>
      JSON.parse(localStorage.getItem("watch") || "[]"),
    );
  const people = React.useMemo(
    () =>
      Object.values(Object.groupBy(rows, (t) => t.name))
        .map(profile)
        .sort((a, b) => b.score - a.score || b.ret - a.ret),
    [rows],
  );
  const go = (i, p = null) => {
    open(null);
    select(p);
    set(i);
    window.scrollTo(0, 0);
  };
  const star = (p) => (
    <button
      className="star"
      aria-label={"Bookmark " + p.name}
      onClick={(e) => {
        e.stopPropagation();
        const s = saved.includes(p.name)
          ? saved.filter((x) => x !== p.name)
          : [...saved, p.name];
        save(s);
        localStorage.setItem("watch", JSON.stringify(s));
      }}
    >
      <Bookmark fill={saved.includes(p.name) ? "#3264fa" : "none"} />
    </button>
  );
  const p = page === 5 && people.find((t) => t.name === focus),
    t = modal;
  const series = activity(rows, Date.parse(rows[0].date), 90);
  const metrics = [
    ["Total trades", number(rows.length), ArrowLeftRight, "count"],
    ["Est. trade volume", compact(sum(rows, mid)), Wallet, "volume"],
    ["Active politicians", people.length, Users, "people"],
    [
      "Total purchases",
      number(rows.filter((t) => t.side === "Buy").length),
      TrendingUp,
      "Buy",
    ],
  ].map(([s, n, I, k], i) => [
    s,
    n,
    I,
    colors[i],
    series.filter((_, j) => j % 2).map((v) => v[k]),
  ]);
  React.useEffect(() => {
    const escape = (e) => {
      if (e.key === "Escape") open(null);
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, []);
  return (
    <>
      <header>
        <div className="wrap">
          <button className="brand" onClick={() => go(0)}>
            <img src="/dome.svg" />
            CapitolScope
          </button>
          <nav>
            {tabs.slice(0, 4).map((s, i) => {
              const Icon = icons[i];
              return (
                <button
                  key={s}
                  className={(page === 5 ? 1 : page) === i ? "active" : ""}
                  onClick={() => go(i)}
                >
                  <Icon />
                  {s}
                </button>
              );
            })}
          </nav>
          <div className="actions">
            <button
              title="Data & methodology"
              aria-label="Data and methodology"
              onClick={() => open("info")}
            >
              <Info />
            </button>
            <button className="outline" onClick={() => go(4)}>
              <Bookmark />
              Watchlist{saved.length ? " (" + saved.length + ")" : ""}
            </button>
          </div>
        </div>
      </header>
      <main className="wrap" key={page + String(focus)}>
        <section className="title">
          <div>
            {p ? (
              <>
                <button className="link" onClick={() => go(1)}>
                  ← Politicians
                </button>
                <h1>
                  <Person p={p} />
                  {star(p)}
                </h1>
              </>
            ) : (
              <>
                <h1>
                  {
                    [
                      "Congressional trading",
                      "Politicians",
                      "Congressional trades",
                      "Trade simulator",
                      "Watchlist",
                    ][page]
                  }
                </h1>
                <small>
                  {
                    [
                      "Track stock trades disclosed by members of the U.S. House and Senate.",
                      "Compare average post-filing returns across disclosed purchases.",
                      "Search reported stock transactions and inspect original filings.",
                      "Explore hypothetical results from copying reported buys.",
                      "Your bookmarked politicians, saved on this device.",
                    ][page]
                  }
                </small>
              </>
            )}
          </div>
          <div className="stamp">
            <i />
            Updated {date(asOf)}
          </div>
        </section>
        {page === 0 && (
          <>
            <Metrics items={metrics} />
            <div className="split">
              <Chart rows={rows} />
              <Ranking short people={people} go={go} />
            </div>
            <Trades rows={rows} go={go} open={open} short />
          </>
        )}
        {(page === 1 || page === 4) && (
          <>
            <Ranking
              people={people.filter(
                (p) => page === 1 || saved.includes(p.name),
              )}
              go={go}
              star={star}
            />
            {page === 4 && saved.length > 0 && (
              <Trades
                rows={rows.filter((t) => saved.includes(t.name))}
                go={go}
                open={open}
              />
            )}
          </>
        )}
        {page === 2 && <Trades rows={rows} go={go} open={open} />}
        {page === 3 && <Simulator people={people} seed={focus} />}
        {p && <Portfolio p={p} go={go} open={open} />}
        <footer>
          <button className="link" onClick={() => open("info")}>
            <Info />
            Data & methodology
          </button>
          <p>
            Source ·{" "}
            <a href="https://www.capitolstockwatch.com/">CapitolStockWatch</a> ·
            Estimates only. Disclosures are delayed and incomplete.
          </p>
        </footer>
      </main>
      {modal && (
        <div
          className="overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) open(null);
          }}
        >
          <article role="dialog" aria-modal="true">
            <button className="close" onClick={() => open(null)}>
              <X />
            </button>
            {modal === "info" ? (
              <Method />
            ) : (
              <>
                <h2>
                  {t.ticker} · {t.side}
                </h2>
                <p>{t.asset}</p>
                <button onClick={() => go(5, t.name)}>
                  <Person p={t} />
                </button>
                {Object.entries({
                  Amount: usd(t.low) + " – " + usd(t.high),
                  Owner: t.owner || "Unspecified",
                  Transaction: date(t.trade),
                  Filed: date(t.date) + " (" + lag(t) + " days later)",
                  "Trade price": t.before ? "$" + t.before : "—",
                  "Filing price": t.entry ? "$" + t.entry : "—",
                  "Latest price": t.last ? "$" + t.last : "—",
                  "Price move since filing": pct(gain(t)),
                }).map(([k, v]) => (
                  <section key={k}>
                    {k}
                    <b>{v}</b>
                  </section>
                ))}
                <section>
                  <a href={t.url} target="_blank" rel="noreferrer">
                    Original filing ↗
                  </a>
                  {t.side === "Buy" && gain(t) != null && (
                    <button className="primary" onClick={() => go(3, t)}>
                      Simulate buy <ArrowRight />
                    </button>
                  )}
                </section>
              </>
            )}
          </article>
        </div>
      )}
    </>
  );
}
async function load() {
  if (import.meta.env.PROD) {
    try {
      const response = await fetch("/api/trades", {
        signal: AbortSignal.timeout(5500),
      });
      if (response.ok) {
        const data = await response.json();
        if (data.rows?.length) return data;
      }
    } catch {}
  }
  return fetch("/data.json").then((r) => r.json());
}
load()
  .then((data) => root.render(<App {...data} />))
  .catch(() => root.render(<p>Could not load disclosures. Please reload.</p>));
