const mongoose = require('mongoose');

const timelineItem = new mongoose.Schema({
  action: String,
  by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  at: { type: Date, default: Date.now },
  note: String
}, { _id: false });

const ticketSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  status: { type: String, enum: ['open','in_progress','resolved','closed'], default: 'open' },
  priority: { type: String, enum: ['low','medium','high'], default: 'medium' },
  assignee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  slaDeadline: Date,
  latestComment: String,
  timeline: [timelineItem]
}, { timestamps: true });

module.exports = mongoose.model('Ticket', ticketSchema);
