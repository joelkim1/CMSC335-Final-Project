const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config();

const searchRouter = require("./routes/search");
const spotsRouter = require("./routes/spots");

const app = express();

// View engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// Mongo
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);
    process.exit(1);
  });

// Routes (uses express.Router())
app.use("/", searchRouter);
app.use("/", spotsRouter);

// Basic 404
app.use((req, res) => {
  res.status(404).send("404 - Not Found");
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Server running on http://localhost:${port}`));
