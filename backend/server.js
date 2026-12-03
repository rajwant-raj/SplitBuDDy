require("dotenv").config()
const dns = require('node:dns');

dns.setServers(['8.8.8.8', '8.8.4.4']);
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const Roommate = require('./models/Roommate');
const Expense = require('./models/Expense');
const { calculateBalances } = require('./utils/balanceCalculator');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;
console.log(MONGODB_URI);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', app: 'SplitBuddy' });
});

app.get('/api/roommates', async (req, res) => {
  try {
    const space = req.query.space || 'hostel';
    const roommates = await Roommate.find({ space }).sort({ createdAt: 1 });
    res.json(roommates);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/roommates', async (req, res) => {
  try {
    const { name, space = 'hostel' } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Roommate name is required.' });
    }
    const roommate = await Roommate.create({ name: name.trim(), space });
    res.status(201).json(roommate);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/roommates/:id', async (req, res) => {
  try {
    const deleted = await Roommate.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Roommate not found.' });
    res.json({ message: 'Roommate removed.', id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/expenses', async (req, res) => {
  try {
    const space = req.query.space || 'hostel';
    const [roommates, expenses] = await Promise.all([
      Roommate.find({ space }).sort({ createdAt: 1 }),
      Expense.find({ space }).sort({ createdAt: -1 }),
    ]);
    const summary = calculateBalances(roommates, expenses);
    res.json({ space, roommates, expenses, summary });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/expenses', async (req, res) => {
  try {
    const {
      title,
      amount,
      paidBy,
      splitAmong,
      category,
      space = 'hostel',
      isSettlement = false,
    } = req.body;
    const expense = await Expense.create({
      title,
      amount: Number(amount),
      paidBy,
      splitAmong,
      category: isSettlement ? 'Settlement' : category || 'Other',
      space,
      isSettlement: Boolean(isSettlement),
    });
    res.status(201).json(expense);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/expenses/:id', async (req, res) => {
  try {
    const deleted = await Expense.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Expense not found.' });
    res.json({ message: 'Expense deleted.', id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`SplitBuddy API running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });
