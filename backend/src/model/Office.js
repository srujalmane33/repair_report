const mongoose = require('mongoose');

const officeSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  code: { type: String, required: true, unique: true },
  location: { type: String, required: true },
  contactEmail: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Office', officeSchema);