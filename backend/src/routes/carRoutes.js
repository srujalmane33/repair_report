const express = require('express');
const router = express.Router();
const Car = require('../model/Car');
const { protect, authorize } = require('../middleware/auth');

// Get all cars
router.get('/', protect, async (req, res) => {
  try {
    const cars = await Car.find();
    res.json(cars);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add new car
router.post('/', protect, authorize('Super Admin', 'Admin'), async (req, res) => {
  try {
    const car = new Car(req.body);
    const createdCar = await car.save();
    res.status(201).json(createdCar);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;