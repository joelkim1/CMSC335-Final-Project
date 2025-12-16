const mongoose = require("mongoose");

const SpotSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    address: { type: String, default: "" },
    city: { type: String, default: "" },
    note: { type: String, default: "" },
    lat: { type: Number, required: true },
    lon: { type: Number, required: true },
    osmType: { type: String, default: "" },
    osmId: { type: String, default: "" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Spot", SpotSchema);
