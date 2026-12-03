const assert = require('node:assert/strict');
const { calculateBalances } = require('../utils/balanceCalculator');

function runAllTests() {
  const roommates = [
    { name: 'Rajwant Raj' },
    { name: 'Subhodip Chatterjee' },
    { name: 'Manish Kumar Sahu' },
    { name: 'Satyanshu Suman' },
  ];

  const expenses = [
    {
      title: 'Hostel Monthly Rent (Room 402)',
      amount: 16000,
      paidBy: 'Rajwant Raj',
      splitAmong: ['Rajwant Raj', 'Subhodip Chatterjee', 'Manish Kumar Sahu', 'Satyanshu Suman'],
      category: 'Rent',
      isSettlement: false,
    },
    {
      title: 'Weekly Groceries',
      amount: 3200,
      paidBy: 'Subhodip Chatterjee',
      splitAmong: ['Rajwant Raj', 'Subhodip Chatterjee', 'Manish Kumar Sahu', 'Satyanshu Suman'],
      category: 'Groceries',
      isSettlement: false,
    },
  ];

  const res1 = calculateBalances(roommates, expenses);
  assert.equal(res1.totalSpent, 19200);
  assert.equal(res1.topCategory.category, 'Rent');
  assert.equal(res1.topCategory.amount, 16000);
  assert.equal(res1.balances.find((b) => b.name === 'Rajwant Raj').net, 11200);
  assert.equal(res1.settlements.length, 3);

  // Settle all 3 debts and verify totalSpent is unchanged and settlements drop to 0
  const settledExpenses = [
    ...expenses,
    ...res1.settlements.map((s) => ({
      title: `Settlement: ${s.from} -> ${s.to}`,
      amount: s.amount,
      paidBy: s.from,
      splitAmong: [s.to],
      category: 'Settlement',
      isSettlement: true,
    })),
  ];

  const res2 = calculateBalances(roommates, settledExpenses);
  assert.equal(res2.totalSpent, 19200);
  assert.equal(res2.settlements.length, 0);

  console.log('All SplitBuddy backend balance & settlement tests passed!');
}

runAllTests();
