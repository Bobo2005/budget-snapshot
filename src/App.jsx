import { useState, useMemo, useEffect } from "react";

// ── Constants ─────────────────────────────────────────────────────────────────
const CATEGORIES = [
  { id: "housing",       label: "Housing",        icon: "🏠", color: "#60a5fa", type: "expense" },
  { id: "food",          label: "Food",            icon: "🍔", color: "#34d399", type: "expense" },
  { id: "transport",     label: "Transport",       icon: "🚗", color: "#fbbf24", type: "expense" },
  { id: "health",        label: "Health",          icon: "💊", color: "#f472b6", type: "expense" },
  { id: "entertainment", label: "Entertainment",   icon: "🎬", color: "#a78bfa", type: "expense" },
  { id: "shopping",      label: "Shopping",        icon: "🛍️", color: "#fb923c", type: "expense" },
  { id: "utilities",     label: "Utilities",       icon: "⚡", color: "#38bdf8", type: "expense" },
  { id: "education",     label: "Education",       icon: "📚", color: "#4ade80", type: "expense" },
  { id: "savings",       label: "Savings",         icon: "🏦", color: "#22d3ee", type: "expense" },
  { id: "other",         label: "Other",           icon: "📦", color: "#94a3b8", type: "expense" },
  { id: "salary",        label: "Salary",          icon: "💼", color: "#22c55e", type: "income"  },
  { id: "freelance",     label: "Freelance",       icon: "💻", color: "#10b981", type: "income"  },
  { id: "investment",    label: "Investment",      icon: "📈", color: "#6ee7b7", type: "income"  },
  { id: "gift",          label: "Gift / Other",    icon: "🎁", color: "#86efac", type: "income"  },
];

const CURRENCIES = [
  { symbol: "$", code: "USD" }, { symbol: "€", code: "EUR" }, { symbol: "£", code: "GBP" },
  { symbol: "₦", code: "NGN" }, { symbol: "₹", code: "INR" }, { symbol: "¥", code: "JPY" },
];

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

const uid = () => Math.random().toString(36).slice(2, 9);

const fmt = (n, sym = "$") => `${sym}${Math.abs(n).toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

// ── Sample data ───────────────────────────────────────────────────────────────
const SAMPLE_TRANSACTIONS = [
  { id: "s1", type: "income",  category: "salary",        amount: 3500,  desc: "Monthly salary",           date: "2024-03-01" },
  { id: "s2", type: "income",  category: "freelance",     amount: 850,   desc: "Design project",           date: "2024-03-05" },
  { id: "s3", type: "expense", category: "housing",       amount: 1200,  desc: "Rent",                     date: "2024-03-01" },
  { id: "s4", type: "expense", category: "food",          amount: 320,   desc: "Groceries",                date: "2024-03-08" },
  { id: "s5", type: "expense", category: "transport",     amount: 120,   desc: "Fuel & transport",         date: "2024-03-10" },
  { id: "s6", type: "expense", category: "entertainment", amount: 45,    desc: "Netflix & Spotify",        date: "2024-03-12" },
  { id: "s7", type: "expense", category: "utilities",     amount: 85,    desc: "Electricity & internet",   date: "2024-03-15" },
  { id: "s8", type: "expense", category: "health",        amount: 60,    desc: "Gym membership",           date: "2024-03-18" },
  { id: "s9", type: "expense", category: "shopping",      amount: 180,   desc: "Clothes & accessories",    date: "2024-03-20" },
  { id: "s10",type: "expense", category: "savings",       amount: 500,   desc: "Emergency fund deposit",   date: "2024-03-25" },
];

// ── Donut Chart ───────────────────────────────────────────────────────────────
function DonutChart({ segments, size = 140, thickness = 28 }) {
  const r     = (size - thickness) / 2;
  const circ  = 2 * Math.PI * r;
  const cx    = size / 2;
  const cy    = size / 2;
  let offset  = 0;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: "rotate(-90deg)" }}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#1e293b" strokeWidth={thickness} />
      {segments.map((seg, i) => {
        const dash = (seg.pct / 100) * circ;
        const gap  = circ - dash;
        const el   = (
          <circle key={i} cx={cx} cy={cy} r={r} fill="none"
            stroke={seg.color} strokeWidth={thickness}
            strokeDasharray={`${dash} ${gap}`}
            strokeDashoffset={-offset}
            style={{ transition: "stroke-dasharray 0.5s ease" }}
          />
        );
        offset += dash;
        return el;
      })}
    </svg>
  );
}

// ── Savings Gauge ─────────────────────────────────────────────────────────────
function SavingsGauge({ pct }) {
  const angle  = Math.min(Math.max(pct, 0), 100) * 1.8 - 90;
  const color  = pct >= 20 ? "#22c55e" : pct >= 10 ? "#f59e0b" : "#ef4444";
  const r = 50, cx = 70, cy = 70;
  const toXY   = (deg) => ({
    x: cx + r * Math.cos((deg * Math.PI) / 180),
    y: cy + r * Math.sin((deg * Math.PI) / 180),
  });
  const start  = toXY(-180);
  const end    = toXY(0);
  const needle = toXY(angle);

  return (
    <svg width={140} height={80} viewBox="0 0 140 80">
      <path d={`M ${start.x} ${start.y} A ${r} ${r} 0 0 1 ${end.x} ${end.y}`} fill="none" stroke="#1e293b" strokeWidth={14} strokeLinecap="round" />
      <path d={`M ${start.x} ${start.y} A ${r} ${r} 0 0 1 ${needle.x} ${needle.y}`} fill="none" stroke={color} strokeWidth={14} strokeLinecap="round" style={{ transition: "all 0.6s ease" }} />
      <circle cx={cx} cy={cy} r={5} fill={color} />
      <line x1={cx} y1={cy} x2={needle.x} y2={needle.y} stroke={color} strokeWidth={2.5} strokeLinecap="round" style={{ transition: "all 0.6s ease" }} />
      <text x={20} y={78} fill="#475569" fontSize={9} fontWeight={700}>0%</text>
      <text x={108} y={78} fill="#475569" fontSize={9} fontWeight={700}>100%</text>
    </svg>
  );
}

// ── Transaction Row ───────────────────────────────────────────────────────────
function TxRow({ tx, onDelete, currency }) {
  const cat = CATEGORIES.find(c => c.id === tx.category) || CATEGORIES[9];
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", borderRadius: 12, background: "#0f172a", border: "1px solid #1e293b", transition: "all 0.15s" }}
      onMouseEnter={e => e.currentTarget.style.borderColor = cat.color + "40"}
      onMouseLeave={e => e.currentTarget.style.borderColor = "#1e293b"}
    >
      <div style={{ width: 36, height: 36, borderRadius: 10, background: cat.color + "18", border: `1px solid ${cat.color}25`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>
        {cat.icon}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: "#e2e8f0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{tx.desc}</div>
        <div style={{ fontSize: 10, color: "#475569" }}>{cat.label} · {tx.date}</div>
      </div>
      <div style={{ textAlign: "right", flexShrink: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 800, color: tx.type === "income" ? "#22c55e" : "#f87171", fontFamily: "'DM Mono', monospace" }}>
          {tx.type === "income" ? "+" : "-"}{fmt(tx.amount, currency.symbol)}
        </div>
      </div>
      <button onClick={() => onDelete(tx.id)} style={{ width: 26, height: 26, borderRadius: 7, border: "1px solid #1e293b", background: "transparent", color: "#334155", fontSize: 12, cursor: "pointer", flexShrink: 0, transition: "all 0.15s", display: "flex", alignItems: "center", justifyContent: "center" }}
        onMouseEnter={e => { e.currentTarget.style.color = "#ef4444"; e.currentTarget.style.borderColor = "#ef444430"; }}
        onMouseLeave={e => { e.currentTarget.style.color = "#334155"; e.currentTarget.style.borderColor = "#1e293b"; }}
      >✕</button>
    </div>
  );
}

// ── Add Transaction Form ──────────────────────────────────────────────────────
function AddForm({ onAdd, currency }) {
  const [type,   setType]   = useState("expense");
  const [cat,    setCat]    = useState("food");
  const [amount, setAmount] = useState("");
  const [desc,   setDesc]   = useState("");
  const [date,   setDate]   = useState(new Date().toISOString().slice(0, 10));

  const cats     = CATEGORIES.filter(c => c.type === type);
  const activeCat = CATEGORIES.find(c => c.id === cat);

  const submit = () => {
    if (!amount || !desc) return;
    onAdd({ id: uid(), type, category: cat, amount: parseFloat(amount), desc, date });
    setAmount(""); setDesc("");
  };

  // Reset cat when type changes
  const switchType = (t) => {
    setType(t);
    setCat(t === "expense" ? "food" : "salary");
  };

  const inp = { padding: "9px 12px", borderRadius: 10, border: "1px solid #1e293b", background: "#0a0f1e", color: "#e2e8f0", fontSize: 13, outline: "none", width: "100%", transition: "border 0.2s" };

  return (
    <div style={{ background: "#0f172a", borderRadius: 20, border: "1px solid #1e293b", padding: "20px" }}>
      <div style={{ fontSize: 12, fontWeight: 800, color: "#475569", letterSpacing: "2px", textTransform: "uppercase", marginBottom: 14 }}>Add Transaction</div>

      {/* Type toggle */}
      <div style={{ display: "flex", gap: 4, marginBottom: 14, background: "#0a0f1e", borderRadius: 10, padding: 3 }}>
        {[["expense","💸 Expense"], ["income","💰 Income"]].map(([t, label]) => (
          <button key={t} onClick={() => switchType(t)} style={{
            flex: 1, padding: "7px", borderRadius: 8, border: "none",
            background: type === t ? (t === "income" ? "#14532d" : "#450a0a") : "transparent",
            color: type === t ? (t === "income" ? "#22c55e" : "#f87171") : "#475569",
            fontSize: 12, fontWeight: 700, cursor: "pointer", transition: "all 0.2s",
          }}>{label}</button>
        ))}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {/* Amount + Date */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <div>
            <div style={{ fontSize: 10, color: "#334155", fontWeight: 700, textTransform: "uppercase", letterSpacing: "1px", marginBottom: 5 }}>Amount ({currency.symbol})</div>
            <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0.00" min="0" step="0.01"
              style={{ ...inp, fontFamily: "'DM Mono', monospace" }}
              onFocus={e => e.target.style.borderColor = "#22c55e40"}
              onBlur={e => e.target.style.borderColor = "#1e293b"}
            />
          </div>
          <div>
            <div style={{ fontSize: 10, color: "#334155", fontWeight: 700, textTransform: "uppercase", letterSpacing: "1px", marginBottom: 5 }}>Date</div>
            <input type="date" value={date} onChange={e => setDate(e.target.value)}
              style={inp}
              onFocus={e => e.target.style.borderColor = "#22c55e40"}
              onBlur={e => e.target.style.borderColor = "#1e293b"}
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <div style={{ fontSize: 10, color: "#334155", fontWeight: 700, textTransform: "uppercase", letterSpacing: "1px", marginBottom: 5 }}>Description</div>
          <input value={desc} onChange={e => setDesc(e.target.value)} placeholder="e.g. Monthly rent, Grocery run..."
            style={inp}
            onFocus={e => e.target.style.borderColor = "#22c55e40"}
            onBlur={e => e.target.style.borderColor = "#1e293b"}
            onKeyDown={e => e.key === "Enter" && submit()}
          />
        </div>

        {/* Category */}
        <div>
          <div style={{ fontSize: 10, color: "#334155", fontWeight: 700, textTransform: "uppercase", letterSpacing: "1px", marginBottom: 7 }}>Category</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
            {cats.map(c => (
              <button key={c.id} onClick={() => setCat(c.id)} style={{
                padding: "4px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, cursor: "pointer", transition: "all 0.12s",
                border: `1px solid ${cat === c.id ? c.color + "60" : "#1e293b"}`,
                background: cat === c.id ? c.color + "15" : "transparent",
                color: cat === c.id ? c.color : "#475569",
              }}>{c.icon} {c.label}</button>
            ))}
          </div>
        </div>

        {/* Submit */}
        <button onClick={submit} disabled={!amount || !desc} style={{
          padding: "10px", borderRadius: 12, border: "none",
          background: amount && desc ? "linear-gradient(135deg, #14532d, #22c55e)" : "#1e293b",
          color: amount && desc ? "#fff" : "#334155",
          fontSize: 13, fontWeight: 800, cursor: amount && desc ? "pointer" : "not-allowed",
          transition: "all 0.2s", boxShadow: amount && desc ? "0 4px 16px #22c55e30" : "none",
        }}>
          + Add {type === "income" ? "Income" : "Expense"}
        </button>
      </div>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function BudgetSnapshot() {
  const [transactions, setTransactions] = useState(() => {
    try { return JSON.parse(localStorage.getItem("budget_txs") || "null") || SAMPLE_TRANSACTIONS; }
    catch { return SAMPLE_TRANSACTIONS; }
  });
  const [currency, setCurrency] = useState(() => {
    const saved = localStorage.getItem("budget_currency");
    return CURRENCIES.find(c => c.code === saved) || CURRENCIES[0];
  });
  const [filter, setFilter]   = useState("all");   // all | income | expense
  const [sortBy, setSortBy]   = useState("date");  // date | amount
  const [month,  setMonth]    = useState("all");

  useEffect(() => { localStorage.setItem("budget_txs", JSON.stringify(transactions)); }, [transactions]);
  useEffect(() => { localStorage.setItem("budget_currency", currency.code); }, [currency]);

  const addTx    = (tx) => setTransactions(t => [tx, ...t]);
  const deleteTx = (id) => setTransactions(t => t.filter(x => x.id !== id));

  // Stats
  const totalIncome  = useMemo(() => transactions.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0), [transactions]);
  const totalExpense = useMemo(() => transactions.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0), [transactions]);
  const balance      = totalIncome - totalExpense;
  const savingsRate  = totalIncome > 0 ? Math.round((balance / totalIncome) * 100) : 0;

  // Category breakdown (expenses)
  const catBreakdown = useMemo(() => {
    const map = {};
    transactions.filter(t => t.type === "expense").forEach(t => {
      if (!map[t.category]) map[t.category] = 0;
      map[t.category] += t.amount;
    });
    return Object.entries(map)
      .map(([id, total]) => ({ id, total, cat: CATEGORIES.find(c => c.id === id) || CATEGORIES[9] }))
      .sort((a, b) => b.total - a.total);
  }, [transactions]);

  const donutSegs = useMemo(() => catBreakdown.map(({ total, cat }) => ({
    pct: totalExpense > 0 ? (total / totalExpense) * 100 : 0,
    color: cat.color,
  })), [catBreakdown, totalExpense]);

  // Monthly breakdown
  const monthlyData = useMemo(() => {
    const map = {};
    transactions.forEach(t => {
      const m = t.date?.slice(0, 7) || "unknown";
      if (!map[m]) map[m] = { income: 0, expense: 0 };
      map[m][t.type] += t.amount;
    });
    return Object.entries(map).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 6);
  }, [transactions]);

  const availableMonths = useMemo(() => [...new Set(transactions.map(t => t.date?.slice(0, 7)).filter(Boolean))].sort().reverse(), [transactions]);

  // Filtered list
  const displayed = useMemo(() => {
    let list = [...transactions];
    if (filter !== "all") list = list.filter(t => t.type === filter);
    if (month !== "all")  list = list.filter(t => t.date?.startsWith(month));
    if (sortBy === "date")   list.sort((a, b) => b.date?.localeCompare(a.date));
    if (sortBy === "amount") list.sort((a, b) => b.amount - a.amount);
    return list;
  }, [transactions, filter, sortBy, month]);

  const balColor = balance >= 0 ? "#22c55e" : "#ef4444";

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Lexend:wght@400;500;600;700;800;900&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { margin: 0; background: #060c18; }
        button, input, select { font-family: inherit; cursor: pointer; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 2px; }
        input::placeholder { color: #1e293b; }
        select option { background: #0f172a; color: #e2e8f0; }
        @keyframes fadeUp { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
        @keyframes countUp { from{opacity:0} to{opacity:1} }
        .fade-up { animation: fadeUp 0.3s ease forwards; }
      `}</style>

      <div style={{ minHeight: "100vh", background: "#060c18", fontFamily: "'Lexend', sans-serif", color: "#e2e8f0", paddingBottom: 60 }}>

        {/* ── Nav ── */}
        <nav style={{ background: "#060c18", borderBottom: "1px solid #0f172a", padding: "0 28px", height: 56, display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 100 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 32, height: 32, borderRadius: 10, background: "linear-gradient(135deg, #14532d, #22c55e)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17 }}>💰</div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 800, color: "#f1f5f9", letterSpacing: "-0.5px" }}>BudgetSnap</div>
              <div style={{ fontSize: 9, color: "#22c55e", letterSpacing: "2.5px", textTransform: "uppercase", marginTop: -2 }}>Budget Snapshot</div>
            </div>
            <span style={{ fontSize: 10, color: "#22c55e", background: "#22c55e12", border: "1px solid #22c55e25", padding: "2px 8px", borderRadius: 20, fontWeight: 700 }}>DAY 25</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <select value={currency.code} onChange={e => setCurrency(CURRENCIES.find(c => c.code === e.target.value))} style={{ padding: "5px 10px", borderRadius: 8, border: "1px solid #1e293b", background: "#0f172a", color: "#22c55e", fontSize: 12, fontWeight: 800, outline: "none", fontFamily: "'DM Mono', monospace" }}>
              {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.symbol} {c.code}</option>)}
            </select>
            <button onClick={() => { if (window.confirm("Clear all transactions?")) setTransactions([]); }} style={{ padding: "5px 12px", borderRadius: 8, border: "1px solid #1e293b", background: "transparent", color: "#334155", fontSize: 11, fontWeight: 700, cursor: "pointer" }}>Reset</button>
          </div>
        </nav>

        <div style={{ maxWidth: 1140, margin: "0 auto", padding: "20px 20px 0" }}>

          {/* ── Top stats ── */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 22 }}>
            {[
              { label: "Total Income",   val: fmt(totalIncome,  currency.symbol), color: "#22c55e",  icon: "📈", sub: `${transactions.filter(t => t.type === "income").length} transactions`  },
              { label: "Total Expenses", val: fmt(totalExpense, currency.symbol), color: "#f87171",  icon: "📉", sub: `${transactions.filter(t => t.type === "expense").length} transactions` },
              { label: "Net Balance",    val: fmt(balance,      currency.symbol), color: balColor,   icon: "⚖️",  sub: balance >= 0 ? "You're in the green!" : "Expenses exceed income"        },
              { label: "Savings Rate",   val: `${Math.max(0, savingsRate)}%`,      color: savingsRate >= 20 ? "#22c55e" : savingsRate >= 10 ? "#f59e0b" : "#ef4444", icon: "🏦", sub: savingsRate >= 20 ? "Excellent!" : savingsRate >= 10 ? "Keep going" : "Needs work" },
            ].map(({ label, val, color, icon, sub }) => (
              <div key={label} style={{ background: "#0f172a", borderRadius: 18, border: `1px solid ${color}18`, padding: "18px 20px", boxShadow: `0 2px 16px ${color}06` }}>
                <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 10 }}>
                  <span style={{ fontSize: 16 }}>{icon}</span>
                  <span style={{ fontSize: 10, fontWeight: 700, color: "#334155", letterSpacing: "1.5px", textTransform: "uppercase" }}>{label}</span>
                </div>
                <div style={{ fontSize: 22, fontWeight: 900, color, fontFamily: "'DM Mono', monospace", marginBottom: 4 }}>{val}</div>
                <div style={{ fontSize: 10, color: "#334155" }}>{sub}</div>
              </div>
            ))}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 20 }}>

            {/* ── LEFT: Transactions ── */}
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

              {/* Add form */}
              <AddForm onAdd={addTx} currency={currency} />

              {/* Filter bar */}
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                <div style={{ display: "flex", gap: 3, background: "#0f172a", borderRadius: 10, padding: 3 }}>
                  {[["all","All"], ["income","Income"], ["expense","Expenses"]].map(([f, l]) => (
                    <button key={f} onClick={() => setFilter(f)} style={{
                      padding: "5px 12px", borderRadius: 7, border: "none",
                      background: filter === f ? "#1e293b" : "transparent",
                      color: filter === f ? "#22c55e" : "#475569",
                      fontSize: 11, fontWeight: 700, cursor: "pointer", transition: "all 0.15s",
                    }}>{l}</button>
                  ))}
                </div>
                {availableMonths.length > 1 && (
                  <select value={month} onChange={e => setMonth(e.target.value)} style={{ padding: "7px 12px", borderRadius: 9, border: "1px solid #1e293b", background: "#0f172a", color: "#64748b", fontSize: 11, fontWeight: 700, outline: "none" }}>
                    <option value="all">All months</option>
                    {availableMonths.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                )}
                <div style={{ display: "flex", gap: 4, marginLeft: "auto" }}>
                  {[["date","Date"], ["amount","Amount"]].map(([s, l]) => (
                    <button key={s} onClick={() => setSortBy(s)} style={{
                      padding: "5px 10px", borderRadius: 8, border: `1px solid ${sortBy === s ? "#22c55e40" : "#1e293b"}`,
                      background: sortBy === s ? "#22c55e12" : "transparent",
                      color: sortBy === s ? "#22c55e" : "#475569",
                      fontSize: 11, fontWeight: 700, cursor: "pointer",
                    }}>{l}</button>
                  ))}
                </div>
              </div>

              {/* Transaction list */}
              <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                {displayed.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "50px", color: "#1e293b" }}>
                    <div style={{ fontSize: 40, marginBottom: 10 }}>💸</div>
                    <div style={{ fontSize: 14, fontWeight: 700 }}>No transactions yet</div>
                    <div style={{ fontSize: 12, marginTop: 5 }}>Add your first transaction above</div>
                  </div>
                ) : (
                  displayed.map((tx, i) => (
                    <div key={tx.id} className="fade-up" style={{ animationDelay: `${i * 0.03}s` }}>
                      <TxRow tx={tx} onDelete={deleteTx} currency={currency} />
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* ── RIGHT: Charts + breakdown ── */}
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

              {/* Savings gauge */}
              <div style={{ background: "#0f172a", borderRadius: 18, border: "1px solid #1e293b", padding: "18px", textAlign: "center" }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: "#334155", letterSpacing: "2px", textTransform: "uppercase", marginBottom: 10 }}>Savings Rate</div>
                <SavingsGauge pct={Math.max(0, savingsRate)} />
                <div style={{ fontSize: 28, fontWeight: 900, color: savingsRate >= 20 ? "#22c55e" : savingsRate >= 10 ? "#f59e0b" : "#ef4444", fontFamily: "'DM Mono', monospace", marginTop: 4 }}>
                  {Math.max(0, savingsRate)}%
                </div>
                <div style={{ fontSize: 11, color: "#334155", marginTop: 4 }}>
                  {savingsRate >= 20 ? "🎉 Excellent savings habit!" : savingsRate >= 10 ? "👍 Good, aim for 20%+" : savingsRate > 0 ? "⚠ Try to reduce expenses" : "🚨 Expenses exceed income"}
                </div>
              </div>

              {/* Donut + category list */}
              {catBreakdown.length > 0 && (
                <div style={{ background: "#0f172a", borderRadius: 18, border: "1px solid #1e293b", padding: "18px" }}>
                  <div style={{ fontSize: 10, fontWeight: 700, color: "#334155", letterSpacing: "2px", textTransform: "uppercase", marginBottom: 14 }}>Expense Breakdown</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 16 }}>
                    <div style={{ position: "relative", flexShrink: 0 }}>
                      <DonutChart segments={donutSegs} size={120} thickness={24} />
                      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                        <div style={{ fontSize: 11, fontWeight: 900, color: "#f87171", fontFamily: "'DM Mono', monospace" }}>{fmt(totalExpense, currency.symbol)}</div>
                        <div style={{ fontSize: 8, color: "#334155" }}>total</div>
                      </div>
                    </div>
                    <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 5 }}>
                      {catBreakdown.slice(0, 5).map(({ id, total, cat }) => (
                        <div key={id} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <div style={{ width: 7, height: 7, borderRadius: "50%", background: cat.color, flexShrink: 0 }} />
                          <span style={{ fontSize: 11, color: "#64748b", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{cat.label}</span>
                          <span style={{ fontSize: 11, color: cat.color, fontWeight: 700, fontFamily: "'DM Mono', monospace" }}>{fmt(total, currency.symbol)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  {/* Progress bars */}
                  {catBreakdown.slice(0, 6).map(({ id, total, cat }) => {
                    const pct = totalExpense > 0 ? (total / totalExpense) * 100 : 0;
                    return (
                      <div key={id} style={{ marginBottom: 8 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                          <span style={{ fontSize: 10, color: "#475569" }}>{cat.icon} {cat.label}</span>
                          <span style={{ fontSize: 10, color: cat.color, fontWeight: 700, fontFamily: "'DM Mono', monospace" }}>{pct.toFixed(0)}%</span>
                        </div>
                        <div style={{ height: 5, background: "#1e293b", borderRadius: 3, overflow: "hidden" }}>
                          <div style={{ height: "100%", width: `${pct}%`, background: cat.color, borderRadius: 3, transition: "width 0.5s" }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Monthly trend */}
              {monthlyData.length > 1 && (
                <div style={{ background: "#0f172a", borderRadius: 18, border: "1px solid #1e293b", padding: "18px" }}>
                  <div style={{ fontSize: 10, fontWeight: 700, color: "#334155", letterSpacing: "2px", textTransform: "uppercase", marginBottom: 14 }}>Monthly Trend</div>
                  {monthlyData.slice(0, 4).map(([m, data]) => {
                    const maxVal = Math.max(...monthlyData.map(([, d]) => Math.max(d.income, d.expense)));
                    const [yr, mo] = m.split("-");
                    const label   = `${MONTHS[parseInt(mo) - 1]} ${yr}`;
                    return (
                      <div key={m} style={{ marginBottom: 12 }}>
                        <div style={{ fontSize: 11, fontWeight: 700, color: "#475569", marginBottom: 5 }}>{label}</div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                          {[["income", "#22c55e", data.income], ["expense", "#f87171", data.expense]].map(([type, color, val]) => (
                            <div key={type} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                              <span style={{ fontSize: 9, color, width: 50, textAlign: "right", fontFamily: "'DM Mono', monospace" }}>{fmt(val, currency.symbol)}</span>
                              <div style={{ flex: 1, height: 6, background: "#1e293b", borderRadius: 3, overflow: "hidden" }}>
                                <div style={{ height: "100%", width: `${maxVal > 0 ? (val / maxVal) * 100 : 0}%`, background: color, borderRadius: 3, transition: "width 0.5s" }} />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        <div style={{ textAlign: "center", marginTop: 50, fontSize: 10, color: "#0f172a", letterSpacing: "2px", textTransform: "uppercase" }}>
          BudgetSnap · Day 25 of 30 · #VibeCoding
        </div>
      </div>
    </>
  );
}