const express = require('express');
const router = express.Router();
const Office = require('../model/Office');
const ActivityLog = require('../model/ActivityLog');
const { protect, authorize } = require('../middleware/auth');

// Get all offices
router.get('/', protect, async (req, res) => {
  try {
    const offices = await Office.find();
    res.json(offices);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create Office (Super Admin Only)
router.post('/', protect, authorize('Super Admin'), async (req, res) => {
  try {
    const office = new Office(req.body);
    const createdOffice = await office.save();

    await ActivityLog.create({
      user: req.user._id,
      action: 'CREATE_OFFICE',
      details: `Created office ${createdOffice.name}`,
      ip: req.ip
    });

    res.status(201).json(createdOffice);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete Office (Super Admin Only)
router.delete('/:id', protect, authorize('Super Admin'), async (req, res) => {
  try {
    await Office.findByIdAndDelete(req.params.id);
    res.json({ message: 'Office deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;