const express = require("express");
const router = express.Router();
const Match = require("../models/Match");
const Listing = require("../models/Listing");

router.get("/", async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 0;
    const sort = req.query.sort === "recent" ? { matched_at: -1 } : { matched_at: -1 };
    const matches = await Match.find()
      .populate("seller_id", "name industry location")
      .populate("buyer_id", "name industry location")
      .sort(sort)
      .limit(limit);
    res.json({ success: true, data: matches });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const match = await Match.findById(req.params.id)
      .populate("seller_id")
      .populate("buyer_id")
      .populate("listing_id");
    if (!match) return res.status(404).json({ success: false, error: "Match not found" });
    res.json({ success: true, data: match });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const match = await Match.create(req.body);
    if (req.body.listing_id) {
      await Listing.findByIdAndUpdate(req.body.listing_id, { status: "matched" });
    }
    res.status(201).json({ success: true, data: match });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

module.exports = router;
