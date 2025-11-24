const express = require("express");
const router = express.Router();
const productRoutes = require("./product.route");
const userRoutes = require("./user.route");

router.use("/products", productRoutes);
router.use("/user", userRoutes);

// 404 handler - changed from "*" to catch-all middleware
router.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

module.exports = router;
