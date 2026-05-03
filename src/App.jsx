
import { useState, useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

const INCOME_CATEGORIES = ["Sales", "Services", "Consulting", "Refunds Received", "Loans", "Other Income"];
const EXPENSE_CATEGORIES = ["Rent", "Utilities", "Payroll", "Supplies", "Marketing", "Insurance", "Software", "Travel", "Taxes", "Other Expense"];

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

const initialTransactions = [
  // May 2026
  { id: 1, date: "2026-05-01", type: "income", category: "Sales", description: "Product sales - Nairobi", amount: 85000 },
  { id: 2, date: "2026-05-02", type: "expense", category: "Rent", description: "Shop rent - Westlands", amount: 35000 },
  { id: 3, date: "2026-05-05", type: "income", category: "Services", description: "Service fee - corporate client", amount: 45000 },
  { id: 4, date: "2026-05-07", type: "expense", category: "Supplies", description: "Packaging & stationery", amount: 8500 },
  { id: 5, date: "2026-05-10", type: "expense", category: "Marketing", description: "Facebook & Instagram ads", amount: 6000 },
  { id: 6, date: "2026-05-12", type: "income", category: "Sales", description: "Walk-in customers", amount: 32000 },
  { id: 7, date: "2026-05-15", type: "expense", category: "Utilities", description: "KPLC electricity bill", amount: 4500 },
  { id: 8, date: "2026-05-18", type: "expense", category: "Payroll", description: "Staff wages - 2 employees", amount: 42000 },
  { id: 9, date: "2026-05-22", type: "income", category: "Consulting", description: "Business advisory fee", amount: 25000 },
  { id: 10, date: "2026-05-28", type: "expense", category: "Travel", description: "Uber & matatu business trips", amount: 3200 },

  // April 2026
  { id: 11, date: "2026-04-01", type: "expense", category: "Rent", description: "Shop rent - Westlands", amount: 35000 },
  { id: 12, date: "2026-04-03", type: "income", category: "Sales", description: "April product sales", amount: 78000 },
  { id: 13, date: "2026-04-10", type: "expense", category: "Payroll", description: "Staff wages", amount: 42000 },
  { id: 14, date: "2026-04-14", type: "income", category: "Services", description: "Event setup service", amount: 38000 },
  { id: 15, date: "2026-04-20", type: "expense", category: "Supplies", description: "Stock replenishment", amount: 15000 },
  { id: 16, date: "2026-04-25", type: "expense", category: "Insurance", description: "Business insurance premium", amount: 8000 },

  // March 2026
  { id: 17, date: "2026-03-01", type: "expense", category: "Rent", description: "Shop rent - Westlands", amount: 35000 },
  { id: 18, date: "2026-03-05", type: "income", category: "Sales", description: "March product sales", amount: 92000 },
  { id: 19, date: "2026-03-12", type: "income", category: "Consulting", description: "Strategy consulting", amount: 30000 },
  { id: 20, date: "2026-03-15", type: "expense", category: "Payroll", description: "Staff wages", amount: 42000 },
  { id: 21, date: "2026-03-20", type: "expense", category: "Software", description: "QuickBooks subscription", amount: 3500 },
  { id: 22, date: "2026-03-28", type: "expense", category: "Taxes", description: "KRA monthly tax", amount: 12000 },
];

const fmt = (n) => new Intl.NumberFormat("en-KE", { style: "currency", currency: "KES", minimumFractionDigits: 2 }).format(n);

export default function CashFlowTracker() {
  const [transactions, setTransactions] = useState(initialTransactions);
  const [showForm, setShowForm] = useState(false);
  const [filterMonth, setFilterMonth] = useState(new Date().getMonth());
  const [filterYear, setFilterYear] = useState(new Date().getFullYear());
  const [activeTab, setActiveTab] = useState("overview");
  const [form, setForm] = useState({ date: new Date().toISOString().split("T")[0], type: "income", category: "Sales", description: "", amount: "" });
  const [nextId, setNextId] = useState(100);
  const [deleteId, setDeleteId] = useState(null);

  const filtered = useMemo(() =>
    transactions.filter(t => {
      const d = new Date(t.date);
      return d.getMonth() === filterMonth && d.getFullYear() === filterYear;
    }),
    [transactions, filterMonth, filterYear]
  );

  const totalIn = filtered.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const totalOut = filtered.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const net = totalIn - totalOut;

  const chartData = useMemo(() => {
    return MONTHS.map((m, i) => {
      const txs = transactions.filter(t => {
        const d = new Date(t.date);
        return d.getMonth() === i && d.getFullYear() === filterYear;
      });
      return {
        month: m,
        income: txs.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0),
        expense: txs.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0),
      };
    });
  }, [transactions, filterYear]);

  const categoryBreakdown = useMemo(() => {
    const map = {};
    filtered.forEach(t => {
      if (!map[t.category]) map[t.category] = { type: t.type, total: 0 };
      map[t.category].total += t.amount;
    });
    return Object.entries(map).sort((a, b) => b[1].total - a[1].total);
  }, [filtered]);

  const handleAdd = () => {
    if (!form.description || !form.amount || isNaN(parseFloat(form.amount))) return;
    setTransactions(prev => [...prev, { ...form, id: nextId, amount: parseFloat(form.amount) }]);
    setNextId(n => n + 1);
    setForm({ date: new Date().toISOString().split("T")[0], type: "income", category: "Sales", description: "", amount: "" });
    setShowForm(false);
  };

  const handleDelete = (id) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
    setDeleteId(null);
  };

  const cats = form.type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  return (
    <div style={{ fontFamily: "'Georgia', serif", background: "#faf7f2", minHeight: "100vh", color: "#2c2416" }}>
      {/* Header */}
      <div style={{ background: "#2c2416", padding: "24px 32px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
        <div>
          <div style={{ color: "#c9a96e", fontSize: 11, letterSpacing: 4, textTransform: "uppercase", marginBottom: 4 }}>Biashara yangu · My Business</div>
          <h1 style={{ color: "#faf7f2", fontSize: 22, fontWeight: "normal", margin: 0, letterSpacing: 1 }}>Cash Flow Tracker</h1>
        </div>
        <button onClick={() => setShowForm(true)} style={{ background: "#c9a96e", color: "#2c2416", border: "none", borderRadius: 4, padding: "10px 22px", fontFamily: "Georgia, serif", fontSize: 13, cursor: "pointer", fontWeight: "bold", letterSpacing: 1 }}>
          + Add Entry
        </button>
      </div>

      {/* Month Selector */}
      <div style={{ background: "#f0ebe0", borderBottom: "1px solid #ddd5c2", padding: "14px 32px", display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <span style={{ fontSize: 12, letterSpacing: 2, textTransform: "uppercase", color: "#7a6a52" }}>Period</span>
        <select value={filterMonth} onChange={e => setFilterMonth(+e.target.value)} style={selectStyle}>
          {MONTHS.map((m, i) => <option key={i} value={i}>{m}</option>)}
        </select>
        <select value={filterYear} onChange={e => setFilterYear(+e.target.value)} style={selectStyle}>
          {[2024, 2025, 2026, 2027].map(y => <option key={y}>{y}</option>)}
        </select>
        <div style={{ marginLeft: "auto", display: "flex", gap: 0, borderRadius: 4, overflow: "hidden", border: "1px solid #c9a96e" }}>
          {["overview", "transactions", "chart"].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} style={{
              padding: "7px 16px", fontSize: 11, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", border: "none",
              background: activeTab === tab ? "#c9a96e" : "transparent",
              color: activeTab === tab ? "#2c2416" : "#7a6a52", fontFamily: "Georgia, serif"
            }}>{tab}</button>
          ))}
        </div>
      </div>

      <div style={{ padding: "28px 32px", maxWidth: 900, margin: "0 auto" }}>

        {/* Summary Cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16, marginBottom: 32 }}>
          <SummaryCard label="Total Income" value={fmt(totalIn)} accent="#4a7c59" />
          <SummaryCard label="Total Expenses" value={fmt(totalOut)} accent="#b85c38" />
          <SummaryCard label="Net Cash Flow" value={fmt(net)} accent={net >= 0 ? "#4a7c59" : "#b85c38"} highlight />
        </div>

        {/* OVERVIEW TAB */}
        {activeTab === "overview" && (
          <div>
            <h2 style={sectionTitle}>{MONTHS[filterMonth]} {filterYear} — Breakdown</h2>
            {categoryBreakdown.length === 0 ? (
              <p style={{ color: "#7a6a52", fontSize: 14, fontStyle: "italic" }}>No transactions for this period. Add your first entry!</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {categoryBreakdown.map(([cat, { type, total }]) => {
                  const max = Math.max(...categoryBreakdown.map(([, v]) => v.total));
                  const pct = (total / max) * 100;
                  return (
                    <div key={cat} style={{ background: "#fff", borderRadius: 6, padding: "14px 18px", border: "1px solid #e8e0d0" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                        <span style={{ fontSize: 13, fontWeight: "bold" }}>{cat}</span>
                        <span style={{ fontSize: 13, color: type === "income" ? "#4a7c59" : "#b85c38", fontWeight: "bold" }}>
                          {type === "income" ? "+" : "-"}{fmt(total)}
                        </span>
                      </div>
                      <div style={{ background: "#f0ebe0", borderRadius: 99, height: 6 }}>
                        <div style={{ width: `${pct}%`, height: "100%", borderRadius: 99, background: type === "income" ? "#4a7c59" : "#b85c38", transition: "width 0.5s" }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TRANSACTIONS TAB */}
        {activeTab === "transactions" && (
          <div>
            <h2 style={sectionTitle}>{MONTHS[filterMonth]} {filterYear} — All Entries ({filtered.length})</h2>
            {filtered.length === 0 ? (
              <p style={{ color: "#7a6a52", fontSize: 14, fontStyle: "italic" }}>No transactions for this period.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {[...filtered].sort((a, b) => new Date(b.date) - new Date(a.date)).map(t => (
                  <div key={t.id} style={{ background: "#fff", borderRadius: 6, padding: "14px 18px", border: "1px solid #e8e0d0", display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
                    <div style={{ width: 44, height: 44, borderRadius: "50%", background: t.type === "income" ? "#e8f4ee" : "#faeee9", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>
                      {t.type === "income" ? "↑" : "↓"}
                    </div>
                    <div style={{ flex: 1, minWidth: 120 }}>
                      <div style={{ fontWeight: "bold", fontSize: 13 }}>{t.description}</div>
                      <div style={{ fontSize: 11, color: "#7a6a52", marginTop: 2 }}>{t.category} · {t.date}</div>
                    </div>
                    <span style={{ fontSize: 15, fontWeight: "bold", color: t.type === "income" ? "#4a7c59" : "#b85c38" }}>
                      {t.type === "income" ? "+" : "-"}{fmt(t.amount)}
                    </span>
                    <button onClick={() => setDeleteId(t.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "#ccc", fontSize: 16, padding: 4 }} title="Delete">✕</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* CHART TAB */}
        {activeTab === "chart" && (
          <div>
            <h2 style={sectionTitle}>{filterYear} — Monthly Overview</h2>
            <div style={{ background: "#fff", borderRadius: 8, padding: "24px 16px", border: "1px solid #e8e0d0" }}>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={chartData} barGap={4}>
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#7a6a52", fontFamily: "Georgia" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "#7a6a52" }} axisLine={false} tickLine={false} tickFormatter={v => `${v >= 1000 ? "KSh "+(v/1000).toFixed(0)+"k" : v}`} />
                  <Tooltip formatter={(v) => fmt(v)} contentStyle={{ fontFamily: "Georgia", fontSize: 12, border: "1px solid #e8e0d0", borderRadius: 6 }} />
                  <Bar dataKey="income" name="Income" radius={[3,3,0,0]} fill="#4a7c59" />
                  <Bar dataKey="expense" name="Expenses" radius={[3,3,0,0]} fill="#b85c38" />
                </BarChart>
              </ResponsiveContainer>
              <div style={{ display: "flex", gap: 20, justifyContent: "center", marginTop: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#7a6a52" }}><span style={{ width: 12, height: 12, borderRadius: 2, background: "#4a7c59", display: "inline-block" }} />Income</div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#7a6a52" }}><span style={{ width: 12, height: 12, borderRadius: 2, background: "#b85c38", display: "inline-block" }} />Expenses</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add Entry Modal */}
      {showForm && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(44,36,22,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, padding: 20 }}>
          <div style={{ background: "#faf7f2", borderRadius: 10, padding: 32, width: "100%", maxWidth: 420, boxShadow: "0 20px 60px rgba(0,0,0,0.3)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: "normal" }}>Add Transaction</h2>
              <button onClick={() => setShowForm(false)} style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer", color: "#7a6a52" }}>✕</button>
            </div>

            <div style={{ display: "flex", gap: 0, marginBottom: 20, borderRadius: 6, overflow: "hidden", border: "1px solid #c9a96e" }}>
              {["income", "expense"].map(type => (
                <button key={type} onClick={() => setForm(f => ({ ...f, type, category: type === "income" ? "Sales" : "Rent" }))}
                  style={{ flex: 1, padding: "10px", border: "none", cursor: "pointer", fontFamily: "Georgia, serif", fontSize: 13, textTransform: "capitalize", letterSpacing: 1,
                    background: form.type === type ? (type === "income" ? "#4a7c59" : "#b85c38") : "transparent",
                    color: form.type === type ? "#fff" : "#7a6a52" }}>
                  {type === "income" ? "↑ Income" : "↓ Expense"}
                </button>
              ))}
            </div>

            <div style={{ marginBottom: 14 }}>
              <label style={labelStyle}>Date</label>
              <input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} style={inputStyle} />
            </div>

            <div style={{ marginBottom: 14 }}>
              <label style={labelStyle}>Category</label>
              <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} style={inputStyle}>
                {cats.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>

            <div style={{ marginBottom: 14 }}>
              <label style={labelStyle}>Description</label>
              <input type="text" value={form.description} placeholder="e.g. M-Pesa payment from client" onChange={e => setForm(f => ({ ...f, description: e.target.value }))} style={inputStyle} />
            </div>

            <div style={{ marginBottom: 24 }}>
              <label style={labelStyle}>Amount (KES)</label>
              <input type="number" value={form.amount} placeholder="0.00" min="0" step="1" onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} style={inputStyle} />
            </div>

            <button onClick={handleAdd} style={{ width: "100%", padding: "13px", background: "#2c2416", color: "#c9a96e", border: "none", borderRadius: 6, fontFamily: "Georgia, serif", fontSize: 14, cursor: "pointer", letterSpacing: 2, textTransform: "uppercase" }}>
              Save Entry
            </button>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteId && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(44,36,22,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, padding: 20 }}>
          <div style={{ background: "#faf7f2", borderRadius: 10, padding: 28, maxWidth: 340, width: "100%", textAlign: "center" }}>
            <p style={{ fontSize: 15, marginBottom: 24 }}>Delete this transaction?</p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button onClick={() => setDeleteId(null)} style={{ padding: "9px 24px", borderRadius: 4, border: "1px solid #ccc", background: "transparent", cursor: "pointer", fontFamily: "Georgia, serif" }}>Cancel</button>
              <button onClick={() => handleDelete(deleteId)} style={{ padding: "9px 24px", borderRadius: 4, border: "none", background: "#b85c38", color: "#fff", cursor: "pointer", fontFamily: "Georgia, serif" }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryCard({ label, value, accent, highlight }) {
  return (
    <div style={{ background: highlight ? accent : "#fff", borderRadius: 8, padding: "20px 22px", border: highlight ? "none" : "1px solid #e8e0d0", boxShadow: highlight ? "0 4px 20px rgba(0,0,0,0.12)" : "none" }}>
      <div style={{ fontSize: 10, letterSpacing: 3, textTransform: "uppercase", color: highlight ? "rgba(255,255,255,0.75)" : "#7a6a52", marginBottom: 8 }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: "bold", color: highlight ? "#fff" : accent }}>{value}</div>
    </div>
  );
}

const selectStyle = { background: "#fff", border: "1px solid #ddd5c2", borderRadius: 4, padding: "6px 10px", fontFamily: "Georgia, serif", fontSize: 13, color: "#2c2416", cursor: "pointer" };
const inputStyle = { width: "100%", background: "#fff", border: "1px solid #ddd5c2", borderRadius: 6, padding: "10px 12px", fontFamily: "Georgia, serif", fontSize: 13, color: "#2c2416", boxSizing: "border-box" };
const labelStyle = { display: "block", fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: "#7a6a52", marginBottom: 6 };
const sectionTitle = { fontSize: 14, letterSpacing: 2, textTransform: "uppercase", color: "#7a6a52", marginBottom: 20, fontWeight: "normal", borderBottom: "1px solid #e8e0d0", paddingBottom: 10 };
