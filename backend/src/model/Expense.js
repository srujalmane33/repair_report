const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  amount: { type: Number, required: true },
  category: { 
    type: String, 
    enum: ['Engine', 'Transmission', 'Brake', 'Tyre', 'Electrical', 'Battery', 'Oil', 'General Service'], 
    required: true 
  },
  invoiceNumber: { type: String, required: true, unique: true },
  repair: { type: mongoose.Schema.Types.ObjectId, ref: 'Repair' },
  car: { type: mongoose.Schema.Types.ObjectId, ref: 'Car' },
  paymentStatus: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Expense', expenseSchema);