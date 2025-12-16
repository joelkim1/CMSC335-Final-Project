const express = require("express");
const Spot = require("../models/Spot");
const router = express.Router();

// Show saved spots (MongoDB retrieve)
router.get("/saved", async (req, res) => {
  const spots = await Spot.find({}).sort({ createdAt: -1 });
  res.render("saved", { spots });
});

// Save a spot (MongoDB store)
router.post("/spots/save", async (req, res) => {
  const { name, address, city, note, lat, lon, osmType, osmId } = req.body;

  // basic validation
  if (!name || !lat || !lon) return res.redirect("/saved");

  await Spot.create({
    name: String(name),
    address: String(address || ""),
    city: String(city || ""),
    note: String(note || ""),
    lat: Number(lat),
    lon: Number(lon),
    osmType: String(osmType || ""),
    osmId: String(osmId || "")
  });

  res.redirect("/saved");
});

// Delete a spot (optional but nice)
router.post("/spots/delete", async (req, res) => {
  const { id } = req.body;
  if (id) await Spot.findByIdAndDelete(id);
  res.redirect("/saved");
});

module.exports = router;
