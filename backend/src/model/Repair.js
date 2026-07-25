const mongoose = require('mongoose');

const repairSchema = new mongoose.Schema({
  repairId: { type: String, required: true, unique: true },
  car: { type: mongoose.Schema.Types.ObjectId, ref: 'Car', required: true },
  mechanic: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  issueTitle: { type: String, required: true },
  issueDescription: { type: String },
  priority: { type: String, enum: ['Low', 'Medium', 'High', 'Urgent'], default: 'Medium' },
  repairStatus: { 
    type: String, 
    enum: ['Pending', 'In Progress', 'Completed', 'Cancelled'], 
    default: 'Pending' 
  },
  estimatedCost: { type: Number, default: 0 },
  actualCost: { type: Number, default: 0 },
  startedDate: { type: Date },
  completedDate: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('Repair', repairSchema);