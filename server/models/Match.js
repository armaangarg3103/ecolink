const mongoose = require("mongoose");

const matchSchema = new mongoose.Schema({
  listing_id: { type: mongoose.Schema.Types.ObjectId, ref: "Listing" },
  seller_id: { type: mongoose.Schema.Types.ObjectId, ref: "Factory", required: true },
  buyer_id: { type: mongoose.Schema.Types.ObjectId, ref: "Factory", required: true },
  material: { type: String, required: true },
  quantity: { type: Number },
  status: { type: String, enum: ["active", "pending", "completed"], default: "pending" },
  matched_at: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Match", matchSchema);
