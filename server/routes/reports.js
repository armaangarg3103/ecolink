const express = require("express");
const router = express.Router();
const Factory = require("../models/Factory");
const Listing = require("../models/Listing");
const Match = require("../models/Match");

router.get("/compliance", async (req, res) => {
  try {
    const factory_id = req.query.factory_id;
    const filter = factory_id ? { seller_id: factory_id } : {};

    const [listings, matches] = await Promise.all([
      factory_id ? Listing.find({ factory_id }) : Listing.find(),
      Match.find(filter).populate("buyer_id", "name"),
    ]);

    const total_matched = listings.filter((l) => l.status === "matched").length;
    const total_tonnes_diverted = matches
      .filter((m) => m.status === "active" || m.status === "completed")
      .reduce((sum, m) => sum + (m.quantity || 0), 0);

    const materials_exchanged = matches.map((m) => ({
      material: m.material,
      quantity: m.quantity,
      buyer: m.buyer_id?.name || "Unknown",
    }));

    const active_matches = matches.filter((m) => m.status === "active");

    const report = {
      factory_id: factory_id || "all",
      generated_at: new Date(),
      total_listings: listings.length,
      total_matched,
      total_tonnes_diverted,
      materials_exchanged,
      active_matches,
    };

    res.setHeader("Content-Disposition", "attachment; filename=ecolink_compliance_report.json");
    res.setHeader("Content-Type", "application/json");
    res.json({ success: true, data: report });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
