const express = require('express');
const router = express.Router();
const Repair = require('../model/Repair');
const { protect } = require('../middleware/auth');

// Get all repairs
router.get('/', protect, async (req, res) => {
  try {
    const repairs = await Repair.find().populate('car').populate('mechanic', 'name email');
    res.json(repairs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create repair job
router.post('/', protect, async (req, res) => {
  try {
    const repair = new Repair(req.body);
    const createdRepair = await repair.save();
    res.status(201).json(createdRepair);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;