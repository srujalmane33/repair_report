const express = require('express');
const router = express.Router();
const Expense = require('../model/Expense');
const { protect } = require('../middleware/auth');

// Get all expenses
router.get('/', protect, async (req, res) => {
  try {
    const expenses = await Expense.find().populate('car').populate('repair');
    res.json(expenses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create an expense
router.post('/', protect, async (req, res) => {
  try {
    const expense = new Expense(req.body);
    const createdExpense = await expense.save();
    res.status(201).json(createdExpense);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;