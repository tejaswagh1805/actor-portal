const mongoose = require('mongoose');

const hireRequestSchema = new mongoose.Schema({
  agency:    { type: mongoose.Schema.Types.ObjectId, ref: 'Agency', required: true },
  talent:    { type: mongoose.Schema.Types.ObjectId, ref: 'User',   required: true },
  role:      { type: String, required: true },
  message:   { type: String, default: '' },
  budget:    { type: String, default: '' },
  status:    { type: String, enum: ['pending', 'accepted', 'declined'], default: 'pending' }
}, { timestamps: true });

module.exports = mongoose.model('HireRequest', hireRequestSchema);
