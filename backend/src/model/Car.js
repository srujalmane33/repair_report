const mongoose = require('mongoose');

const carSchema = new mongoose.Schema({
  carNumber: { type: String, required: true, unique: true },
  vehicleName: { type: String, required: true },
  brand: { type: String, required: true },
  model: { type: String, required: true },
  year: { type: Number, required: true },
  fuelType: { type: String, enum: ['Petrol', 'Diesel', 'EV', 'Hybrid'], required: true },
  currentKilometer: { type: Number, default: 0 },
  status: { type: String, enum: ['Active', 'Under Repair', 'Inactive'], default: 'Active' },
  office: { type: String, default: 'Headquarters' }
}, { timestamps: true });

module.exports = mongoose.model('Car', carSchema);