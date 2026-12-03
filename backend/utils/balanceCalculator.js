const CATEGORIES = ['Rent', 'Groceries', 'Utilities', 'Internet', 'Household', 'Other'];

function round2(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function getInitials(name) {
  const parts = String(name || '').trim().split(/\s+/);
  if (!parts[0]) return '??';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function calculateBalances(roommates, expenses) {
  const names = roommates.map((r) => (typeof r === 'string' ? r : r.name));
  const paidMap = {};
  const shareMap = {};
  const categoryTotals = {};

  CATEGORIES.forEach((c) => {
    categoryTotals[c] = 0;
  });

  names.forEach((name) => {
    paidMap[name] = 0;
    shareMap[name] = 0;
  });

  let totalSpent = 0;

  expenses.forEach((exp) => {
    const amount = Number(exp.amount) || 0;
    if (amount <= 0) return;

    if (!exp.isSettlement) {
      totalSpent += amount;
      if (categoryTotals[exp.category] !== undefined) {
        categoryTotals[exp.category] += amount;
      } else {
        categoryTotals.Other += amount;
      }
    }

    if (paidMap[exp.paidBy] === undefined) {
      paidMap[exp.paidBy] = 0;
      shareMap[exp.paidBy] = 0;
    }
    paidMap[exp.paidBy] += amount;

    const participants =
      Array.isArray(exp.splitAmong) && exp.splitAmong.length > 0 ? exp.splitAmong : names;

    if (participants.length > 0) {
      const perPerson = amount / participants.length;
      participants.forEach((person) => {
        if (shareMap[person] === undefined) {
          paidMap[person] = 0;
          shareMap[person] = 0;
        }
        shareMap[person] += perPerson;
      });
    }
  });

  const balances = Object.keys(paidMap).map((name) => {
    const paid = round2(paidMap[name]);
    const share = round2(shareMap[name]);
    const net = round2(paid - share);
    return { name, initials: getInitials(name), paid, share, net };
  });

  const debtors = balances
    .filter((b) => b.net < -0.5)
    .map((b) => ({ name: b.name, amount: -b.net }))
    .sort((a, b) => b.amount - a.amount);

  const creditors = balances
    .filter((b) => b.net > 0.5)
    .map((b) => ({ name: b.name, amount: b.net }))
    .sort((a, b) => b.amount - a.amount);

  const settlements = [];
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const transfer = round2(Math.min(debtors[i].amount, creditors[j].amount));
    if (transfer >= 1) {
      settlements.push({
        from: debtors[i].name,
        to: creditors[j].name,
        amount: Math.round(transfer),
      });
    }
    debtors[i].amount = round2(debtors[i].amount - transfer);
    creditors[j].amount = round2(creditors[j].amount - transfer);
    if (debtors[i].amount < 0.5) i += 1;
    if (creditors[j].amount < 0.5) j += 1;
  }

  const categoryBreakdown = Object.entries(categoryTotals)
    .map(([category, amount]) => ({ category, amount: round2(amount) }))
    .sort((a, b) => b.amount - a.amount);

  return {
    totalSpent: round2(totalSpent),
    balances,
    settlements,
    categoryBreakdown,
    topCategory: categoryBreakdown[0] || { category: 'None', amount: 0 },
  };
}

module.exports = { calculateBalances, getInitials, round2 };
