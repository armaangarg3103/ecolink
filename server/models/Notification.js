const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema({
  factory_id: { type: mongoose.Schema.Types.ObjectId, ref: "Factory", required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ["match", "delivery", "expiry"] },
  read: { type: Boolean, default: false },
  created_at: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Notification", notificationSchema);
