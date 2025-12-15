const mongoose = require('mongoose');

const LogSchema = new mongoose.Schema({
  type: String,
  confidence: Number,
  timestamp: { type: Date, default: Date.now },
  extra: Object
});

module.exports = mongoose.model('Log', LogSchema);
