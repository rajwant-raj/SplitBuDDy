import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BedDouble,
  Bolt,
  Building2,
  CheckCircle2,
  CreditCard,
  Filter,
  Handshake,
  Home,
  LayoutDashboard,
  Luggage,
  Plus,
  Receipt,
  ShoppingCart,
  Sparkles,
  Tag,
  Trash2,
  UserPlus,
  Users,
  Wallet,
  Wifi,
} from 'lucide-react';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const CATEGORIES = ['Rent', 'Groceries', 'Utilities', 'Internet', 'Household', 'Other'];

const SPACES = {
  hostel: {
    id: 'hostel',
    name: 'Hostel Room',
    subtitle: 'Hostel Block B · 402',
    headerTitle: 'Hostel Expense Overview',
    headerSubtitle: 'Track shared hostel bills, split costs fairly, and settle balances in INR.',
    ctaLabel: 'Open Hostel Splitter →',
    description: 'Split rent, Wi-Fi, electricity, and late-night snacks with your hostel roommates.',
  },
  apartment: {
    id: 'apartment',
    name: 'Shared Apartment / Flat',
    subtitle: 'Greenview Flats · 3B',
    headerTitle: 'Apartment Expense Overview',
    headerSubtitle: 'Manage monthly rent, groceries, maid, and household supplies with flatmates.',
    ctaLabel: 'Open Flat Splitter →',
    description: 'Manage monthly rent, groceries, maid, and household supplies with flatmates.',
  },
  trip: {
    id: 'trip',
    name: 'College Trip / Group Outing',
    subtitle: 'Group Outing',
    headerTitle: 'Trip Expense Overview',
    headerSubtitle: 'Track travel, hotel, and food expenses across friends and simplify transfers.',
    ctaLabel: 'Open Trip Splitter →',
    description: 'Track travel, hotel, and food expenses across friends and simplify transfers.',
  },
};

function CategoryIcon({ category, className = 'w-4 h-4' }) {
  switch (category) {
    case 'Rent':
      return <Home className={className} />;
    case 'Groceries':
      return <ShoppingCart className={className} />;
    case 'Utilities':
      return <Bolt className={className} />;
    case 'Internet':
      return <Wifi className={className} />;
    case 'Household':
      return <Sparkles className={className} />;
    case 'Settlement':
      return <Handshake className={className} />;
    default:
      return <Tag className={className} />;
  }
}

function formatINR(val) {
  return '₹' + Math.round(val || 0).toLocaleString('en-IN');
}

function getInitials(name) {
  const parts = String(name || '').trim().split(/\s+/);
  if (!parts[0]) return '??';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function App() {
  const [view, setView] = useState('landing');
  const [activeSpace, setActiveSpace] = useState('hostel');
  const [roommates, setRoommates] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState({
    totalSpent: 0,
    balances: [],
    settlements: [],
    categoryBreakdown: CATEGORIES.map((c) => ({ category: c, amount: 0 })),
    topCategory: { category: 'None', amount: 0 },
  });

  const [activeFilter, setActiveFilter] = useState('All');
  const [newRoommate, setNewRoommate] = useState('');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Groceries');
  const [paidBy, setPaidBy] = useState('');
  const [splitAmong, setSplitAmong] = useState([]);
  const [error, setError] = useState('');

  const addExpenseRef = useRef(null);
  const descInputRef = useRef(null);

  async function fetchSpaceData(spaceKey = activeSpace) {
    try {
      const res = await fetch(`${API_BASE}/expenses?space=${spaceKey}`);
      if (!res.ok) throw new Error('Could not connect to SplitBuddy API server.');
      const data = await res.json();
      setRoommates(data.roommates);
      setExpenses(data.expenses);
      setSummary(data.summary);

      const names = data.roommates.map((r) => r.name);
      if (names.length > 0) {
        setPaidBy((prev) => (names.includes(prev) ? prev : names[0]));
        setSplitAmong((prev) => {
          const valid = prev.filter((n) => names.includes(n));
          return valid.length > 0 ? valid : names;
        });
      } else {
        setPaidBy('');
        setSplitAmong([]);
      }
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    if (view === 'dashboard') {
      fetchSpaceData(activeSpace);
    }
  }, [view, activeSpace]);

  function openSpace(spaceKey) {
    setActiveSpace(spaceKey);
    setActiveFilter('All');
    setView('dashboard');
  }

  async function handleAddRoommate(e) {
    e.preventDefault();
    if (!newRoommate.trim()) return;
    try {
      const res = await fetch(`${API_BASE}/roommates`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newRoommate.trim(), space: activeSpace }),
      });
      if (!res.ok) throw new Error('Could not add roommate.');
      setNewRoommate('');
      await fetchSpaceData(activeSpace);
    } catch (err) {
      setError(err.message);
    }
  }

  function toggleSplit(name) {
    setSplitAmong((prev) => {
      if (prev.includes(name)) {
        return prev.length > 1 ? prev.filter((item) => item !== name) : prev;
      }
      return [...prev, name];
    });
  }

  async function handleAddExpense(e) {
    e.preventDefault();
    if (!title.trim() || !amount || !paidBy || splitAmong.length === 0) {
      setError('Fill all expense fields and select at least one roommate.');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/expenses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          amount: Number(amount),
          paidBy,
          splitAmong,
          category,
          space: activeSpace,
          isSettlement: false,
        }),
      });
      if (!res.ok) throw new Error('Failed to save expense.');
      setTitle('');
      setAmount('');
      await fetchSpaceData(activeSpace);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSettleUp(settlement) {
    try {
      const res = await fetch(`${API_BASE}/expenses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: `Settlement: ${settlement.from} → ${settlement.to}`,
          amount: settlement.amount,
          paidBy: settlement.from,
          splitAmong: [settlement.to],
          category: 'Settlement',
          space: activeSpace,
          isSettlement: true,
        }),
      });
      if (!res.ok) throw new Error('Failed to record settlement.');
      await fetchSpaceData(activeSpace);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteExpense(id) {
    try {
      const res = await fetch(`${API_BASE}/expenses/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete expense.');
      await fetchSpaceData(activeSpace);
    } catch (err) {
      setError(err.message);
    }
  }

  const currentMeta = SPACES[activeSpace];
  const filteredExpenses =
    activeFilter === 'All' ? expenses : expenses.filter((e) => e.category === activeFilter);
  const maxCatAmt = Math.max(...summary.categoryBreakdown.map((c) => c.amount), 1);

  if (view === 'landing') {
    return (
      <div
        className="min-h-screen flex flex-col justify-between text-[#1a1c1c]"
        style={{ background: 'linear-gradient(135deg, #f1eeff 0%, #f9f9f9 48%, #eaf3ff 100%)' }}
      >
        <header className="w-full border-b border-slate-200 bg-white/85 sticky top-0 z-20">
          <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center shadow-sm"
                style={{ background: 'linear-gradient(135deg, #07006c 0%, #2421A8 100%)' }}
              >
                <Wallet className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-semibold tracking-tight">SplitBuddy</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => openSpace('hostel')}
                className="px-4 py-2 rounded-lg bg-[#2421A8] hover:bg-[#07006c] text-white text-sm font-medium cursor-pointer"
              >
                Open Splitter →
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-6xl mx-auto px-6 py-16 flex flex-col gap-14">
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 flex flex-col items-start gap-5">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-medium text-[#2421A8]">
                Built for College Hostels & Shared Apartments
              </span>
              <h1 className="text-4xl sm:text-[44px] leading-[1.15] font-bold tracking-tight">
                Split Roommate Bills Without the Awkward Math.
              </h1>
              <p className="text-base text-[#444748]">
                Track shared rent, groceries, Wi-Fi, and utilities in INR (₹), see who owes whom
                instantly, and settle up in one click.
              </p>
              <button
                type="button"
                onClick={() => openSpace('hostel')}
                className="px-6 py-3 rounded-xl bg-[#2421A8] hover:bg-[#07006c] text-white text-sm font-medium cursor-pointer"
              >
                Get Started Free →
              </button>
            </div>
          </section>

          <section id="rooms" className="flex flex-col gap-6">
            <div className="text-center">
              <h2 className="text-3xl font-bold">Choose Your Space</h2>
              <p className="text-sm text-[#444748] mt-1">
                Pick your living setup and jump straight into your expense splitter.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { key: 'hostel', icon: BedDouble },
                { key: 'apartment', icon: Building2 },
                { key: 'trip', icon: Luggage },
              ].map(({ key, icon: Icon }) => {
                const sp = SPACES[key];
                return (
                  <div
                    key={key}
                    className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-6 shadow-sm"
                  >
                    <div className="flex flex-col gap-3">
                      <div className="w-11 h-11 rounded-xl bg-[#f3f3f3] border border-slate-200 flex items-center justify-center">
                        <Icon className="w-5 h-5 text-[#2421A8]" />
                      </div>
                      <h3 className="text-lg font-semibold">{sp.name}</h3>
                      <p className="text-sm text-[#444748]">{sp.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openSpace(key)}
                      className="w-full py-2.5 px-4 rounded-xl bg-[#2421A8] hover:bg-[#07006c] text-white text-sm font-medium cursor-pointer"
                    >
                      {sp.ctaLabel}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#f9f9f9] text-[#1a1c1c]">
      <aside className="w-full lg:w-64 shrink-0 bg-white border-r border-slate-200 flex flex-col justify-between p-5 gap-6">
        <div className="flex flex-col gap-6">
          <button
            type="button"
            onClick={() => setView('landing')}
            className="flex items-center gap-3 text-left cursor-pointer"
          >
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #07006c 0%, #2f2ebe 100%)' }}
            >
              <Wallet className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-lg font-semibold">SplitBuddy</div>
              <div className="text-xs text-slate-500">{currentMeta.subtitle}</div>
            </div>
          </button>

          <div className="flex flex-col gap-1">
            {Object.values(SPACES).map((sp) => (
              <button
                key={sp.id}
                type="button"
                onClick={() => openSpace(sp.id)}
                className={`text-left px-3 py-2 rounded-lg text-xs font-medium cursor-pointer ${
                  activeSpace === sp.id ? 'bg-[#2421A8]/10 text-[#2421A8]' : 'text-slate-600'
                }`}
              >
                {sp.name}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200 flex flex-col gap-2">
          <span className="text-xs font-medium text-slate-500 uppercase">Quick Add Roommate</span>
          <form onSubmit={handleAddRoommate} className="flex flex-col gap-2">
            <input
              type="text"
              placeholder="Roommate name..."
              value={newRoommate}
              onChange={(e) => setNewRoommate(e.target.value)}
              className="w-full bg-[#f9f9f9] border border-slate-200 rounded-lg px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="w-full text-white text-sm font-medium py-2 rounded-lg flex items-center justify-center gap-1.5 cursor-pointer"
              style={{ background: 'linear-gradient(135deg, #07006c 0%, #2f2ebe 100%)' }}
            >
              <UserPlus className="w-4 h-4" />
              <span>Add</span>
            </button>
          </form>
          <button
            type="button"
            onClick={() => setView('landing')}
            className="flex items-center justify-center gap-1.5 text-xs text-slate-600 hover:text-[#2421A8] py-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 p-6 lg:p-8 flex flex-col gap-6">
        <header className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-200">
          <div>
            <h1 className="text-2xl font-bold">{currentMeta.headerTitle}</h1>
            <p className="text-sm text-slate-600">{currentMeta.headerSubtitle}</p>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={activeFilter}
              onChange={(e) => setActiveFilter(e.target.value)}
              className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm"
            >
              <option value="All">All Categories</option>
              {[...CATEGORIES, 'Settlement'].map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => descInputRef.current && descInputRef.current.focus()}
              className="text-white text-sm font-medium px-4 py-2 rounded-lg flex items-center gap-1.5 cursor-pointer"
              style={{ background: 'linear-gradient(135deg, #07006c 0%, #2f2ebe 100%)' }}
            >
              <Plus className="w-4 h-4" />
              <span>Add Expense</span>
            </button>
          </div>
        </header>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
            {error}
          </div>
        )}

        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="text-xs text-slate-600">Total Group Spend</div>
            <div className="text-2xl font-bold mt-1">{formatINR(summary.totalSpent)}</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="text-xs text-slate-600">Active Roommates</div>
            <div className="text-2xl font-bold mt-1">{roommates.length}</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="text-xs text-slate-600">Pending Settlements</div>
            <div className="text-2xl font-bold mt-1">{summary.settlements.length}</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="text-xs text-slate-600">Top Category</div>
            <div className="text-2xl font-bold mt-1">
              {summary.topCategory.amount > 0 ? summary.topCategory.category : '—'}
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 flex flex-col gap-6">
            <section className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-4">
              <h2 className="text-lg font-semibold">Roommate Balances</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {summary.balances.map((b) => (
                  <div
                    key={b.name}
                    className="bg-[#f9f9f9] border border-slate-200 rounded-xl p-4 flex flex-col gap-2"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-8 h-8 rounded-full text-white text-xs font-medium flex items-center justify-center"
                        style={{ background: 'linear-gradient(135deg, #07006c 0%, #2f2ebe 100%)' }}
                      >
                        {b.initials}
                      </div>
                      <span className="font-semibold text-sm">{b.name}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-200">
                      <span className="text-slate-600">
                        Paid {formatINR(b.paid)} · Share {formatINR(b.share)}
                      </span>
                      <span
                        className={`font-semibold ${
                          b.net > 0.5
                            ? 'text-[#166534]'
                            : b.net < -0.5
                            ? 'text-[#b91c1c]'
                            : 'text-slate-500'
                        }`}
                      >
                        {b.net > 0.5
                          ? `Is Owed ${formatINR(b.net)}`
                          : b.net < -0.5
                          ? `Owes ${formatINR(Math.abs(b.net))}`
                          : 'Settled'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-3">
              <h2 className="text-lg font-semibold">Spending by Category</h2>
              {summary.categoryBreakdown.map(({ category: cat, amount: amt }) => {
                const width = amt > 0 ? Math.max(Math.round((amt / maxCatAmt) * 100), 4) : 0;
                return (
                  <div key={cat} className="flex flex-col gap-1">
                    <div className="flex justify-between text-xs">
                      <span className="flex items-center gap-1.5">
                        <CategoryIcon category={cat} className="w-3.5 h-3.5 text-[#4f46e5]" />
                        {cat}
                      </span>
                      <span>{formatINR(amt)}</span>
                    </div>
                    <div className="w-full h-2 bg-[#f9f9f9] border border-slate-200 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${width}%`,
                          background: 'linear-gradient(90deg, #07006c 0%, #4f46e5 100%)',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </section>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-6">
            <section className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-3">
              <h2 className="text-lg font-semibold">Who Owes Whom</h2>
              {summary.settlements.length === 0 ? (
                <div className="text-sm text-[#166534] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  All roommates are settled up!
                </div>
              ) : (
                summary.settlements.map((s, idx) => (
                  <div
                    key={`${s.from}-${s.to}-${idx}`}
                    className="bg-[#f9f9f9] border border-slate-200 rounded-xl px-4 py-3 flex items-center justify-between gap-2 text-sm"
                  >
                    <span>
                      <strong>{s.from}</strong> owes <strong>{s.to}</strong>{' '}
                      <span className="text-[#b91c1c] font-semibold">{formatINR(s.amount)}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleSettleUp(s)}
                      className="px-3 py-1 rounded-lg bg-[#f3f3f3] hover:bg-[#2f2ebe] hover:text-white text-xs font-medium cursor-pointer"
                    >
                      Settle Up
                    </button>
                  </div>
                ))
              )}
            </section>

            <section ref={addExpenseRef} className="bg-white border border-slate-200 rounded-xl p-5">
              <h2 className="text-lg font-semibold mb-3">Add New Expense</h2>
              <form onSubmit={handleAddExpense} className="flex flex-col gap-3">
                <input
                  ref={descInputRef}
                  type="text"
                  required
                  placeholder="Description (e.g. Wi-Fi Bill)"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-[#f9f9f9] border border-slate-200 rounded-lg px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="number"
                    min="1"
                    required
                    placeholder="Amount (₹)"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full bg-[#f9f9f9] border border-slate-200 rounded-lg px-3 py-2 text-sm"
                  />
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-[#f9f9f9] border border-slate-200 rounded-lg px-3 py-2 text-sm"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <select
                  value={paidBy}
                  onChange={(e) => setPaidBy(e.target.value)}
                  className="w-full bg-[#f9f9f9] border border-slate-200 rounded-lg px-3 py-2 text-sm"
                >
                  {roommates.map((r) => (
                    <option key={r._id} value={r.name}>
                      {r.name}
                    </option>
                  ))}
                </select>
                <div className="flex flex-wrap gap-2">
                  {roommates.map((r) => {
                    const active = splitAmong.includes(r.name);
                    return (
                      <button
                        key={r._id}
                        type="button"
                        onClick={() => toggleSplit(r.name)}
                        className={`px-3 py-1 rounded-full text-xs font-medium border cursor-pointer ${
                          active ? 'bg-[#2421A8] text-white border-[#2421A8]' : 'bg-[#f9f9f9] text-slate-600'
                        }`}
                      >
                        {r.name.split(' ')[0]}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="submit"
                  className="w-full text-white text-sm font-medium py-2.5 rounded-lg cursor-pointer"
                  style={{ background: 'linear-gradient(135deg, #07006c 0%, #2f2ebe 100%)' }}
                >
                  Save Expense
                </button>
              </form>
            </section>
          </div>
        </div>

        <section className="bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="text-lg font-semibold mb-3">Expense History</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-2 pr-4">Expense</th>
                  <th className="py-2 px-4">Paid By</th>
                  <th className="py-2 px-4">Split Among</th>
                  <th className="py-2 px-4 text-right">Amount</th>
                  <th className="py-2 pl-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredExpenses.map((exp) => (
                  <tr key={exp._id}>
                    <td className="py-3 pr-4">
                      <div className="font-medium">{exp.title}</div>
                      <div className="text-xs text-slate-500">{exp.category}</div>
                    </td>
                    <td className="py-3 px-4">{exp.paidBy}</td>
                    <td className="py-3 px-4">
                      <div className="flex gap-1 flex-wrap">
                        {exp.splitAmong.map((name) => (
                          <span
                            key={name}
                            className="px-2 py-0.5 rounded bg-[#f9f9f9] border border-slate-200 text-xs"
                          >
                            {getInitials(name)}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-medium">{formatINR(exp.amount)}</td>
                    <td className="py-3 pl-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteExpense(exp._id)}
                        className="p-1.5 text-slate-500 hover:text-[#b91c1c] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
