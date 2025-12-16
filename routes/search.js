const express = require("express");
const fetch = require("node-fetch");
const router = express.Router();

/**
 * Overpass API helper:
 * - Uses "area" based on city name
 * - Searches for amenities commonly used for studying
 * - You can tweak the amenity list easily
 */
function buildOverpassQuery(city, keyword) {
  // escape quotes in user input to be safe-ish for Overpass string usage
  const safeCity = String(city || "").replace(/"/g, '\\"').trim();
  const safeKeyword = String(keyword || "").replace(/"/g, '\\"').trim();

  // If keyword empty, we still return results by amenity type
  const nameFilter = safeKeyword
    ? `["name"~"${safeKeyword}", i]`
    : "";

  // City -> area -> nodes/ways/relations for amenities
  return `
[out:json][timeout:25];
area["name"="${safeCity}"]["boundary"="administrative"]->.searchArea;

(
  nwr["amenity"="cafe"]${nameFilter}(area.searchArea);
  nwr["amenity"="library"]${nameFilter}(area.searchArea);
  nwr["amenity"="coworking_space"]${nameFilter}(area.searchArea);
  nwr["amenity"="college"]${nameFilter}(area.searchArea);
  nwr["amenity"="university"]${nameFilter}(area.searchArea);
  nwr["amenity"="community_centre"]${nameFilter}(area.searchArea);
);
out center 40;
`;
}

function normalizeOverpassElements(elements, city) {
  return (elements || []).map((el) => {
    const tags = el.tags || {};
    const name = tags.name || "(No name listed)";
    const addressParts = [
      tags["addr:housenumber"],
      tags["addr:street"],
      tags["addr:city"],
      tags["addr:state"],
      tags["addr:postcode"]
    ].filter(Boolean);

    // nodes have lat/lon; ways/relations have center.lat/center.lon
    const lat = el.lat ?? el.center?.lat;
    const lon = el.lon ?? el.center?.lon;

    return {
      name,
      address: addressParts.join(" "),
      city,
      lat,
      lon,
      osmType: el.type,
      osmId: String(el.id)
    };
  }).filter(x => typeof x.lat === "number" && typeof x.lon === "number");
}

// GET home (form)
router.get("/", (req, res) => {
  res.render("index", { error: null });
});

// POST search (API call)
router.post("/search", async (req, res) => {
  const { city, keyword } = req.body;

  const trimmedCity = String(city || "").trim();
  if (!trimmedCity) {
    return res.render("index", { error: "Please enter a city." });
  }

  try {
    const query = buildOverpassQuery(trimmedCity, keyword);
    const url = "https://overpass-api.de/api/interpreter";

    const resp = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8" },
      body: new URLSearchParams({ data: query })
    });

    if (!resp.ok) {
      throw new Error(`Overpass error: HTTP ${resp.status}`);
    }

    const data = await resp.json();
    const results = normalizeOverpassElements(data.elements, trimmedCity);

    res.render("results", {
      city: trimmedCity,
      keyword: String(keyword || "").trim(),
      results
    });
  } catch (err) {
    res.render("index", { error: `Search failed: ${err.message}` });
  }
});

module.exports = router;
