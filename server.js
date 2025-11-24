const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv").config();
const connectDB = require("./config/db");
const router = require("./routes");
const path = require("path");

const app = express();
connectDB();
const PORT = process.env.PORT || 5000;


app.use(express.json());
app.use(cors());

// API routes
app.use("/api", router)
// Serve uploaded images
app.use("/uploads", express.static(path.join(__dirname, "uploads")));


app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
