const express = require("express");
const router = express.Router();
const Factory = require("../models/Factory");
const Listing = require("../models/Listing");

router.get("/", async (req, res) => {
  try {
    const filter = {};
    if (req.query.type) filter.type = req.query.type;
    const factories = await Factory.find(filter);
    res.json({ success: true, data: factories });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const factory = await Factory.findById(req.params.id);
    if (!factory) return res.status(404).json({ success: false, error: "Factory not found" });
    const listings = await Listing.find({ factory_id: req.params.id });
    res.json({ success: true, data: { ...factory.toObject(), listings } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const factory = await Factory.create(req.body);
    res.status(201).json({ success: true, data: factory });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

module.exports = router;
