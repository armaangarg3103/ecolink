const mongoose = require("mongoose");

const factorySchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ["seller", "buyer"], required: true },
  industry: { type: String, required: true },
  location: { type: String, required: true },
  contact_email: { type: String },
  created_at: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Factory", factorySchema);
