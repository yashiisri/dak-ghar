const mongoose = require('mongoose');

const RequestSchema = new mongoose.Schema({
  trackingId: { type: String, unique: true, required: true },    // NEW FIELD

  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  title: { type: String, required: true },
  description: { type: String },

  pickup_location: { type: String },
  destination: { type: String },

  export_docs: [{ type: String }],

  status: { 
    type: String, 
    enum: ['submitted','processing','shipped','delivered','rejected'],
    default: 'submitted'
  },

  tracking_updates: [{ text: String, date: Date }],
}, { timestamps: true });

module.exports = mongoose.model('Request', RequestSchema);
