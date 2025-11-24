const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const path = require("path");
const productController = require("../controllers/productController");
const upload = require("../middleware/upload");

router.post("/create", auth, upload.single("image"), productController.createProduct);
router.get("/all", productController.getAllProducts);
router.get("/:id", productController.getProduct);
router.put("/update/:id", auth, productController.updateProduct);
router.delete("/delete/:id", auth, productController.deleteProduct);


module.exports = router;



