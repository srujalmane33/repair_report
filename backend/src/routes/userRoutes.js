const express = require('express');
const router = express.Router();
const User = require('../model/User');
const { protect, authorize } = require('../middleware/auth');

// Get all system users
router.get('/', protect, authorize('Super Admin'), async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create user/mechanic
router.post('/', protect, authorize('Super Admin'), async (req, res) => {
  try {
    const { name, email, password, role, office } = req.body;
    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: 'User already exists' });

    const user = await User.create({ name, email, password, role, office });
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      office: user.office
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;