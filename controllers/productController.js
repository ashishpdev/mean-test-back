const Product = require("../models/product.model");
const { deleteFile } = require("../utils/deleteFile");

const productController = {};

/* ============================================================
   CREATE PRODUCT 
============================================================ */
productController.createProduct = async (req, res) => {
  try {
    const {
      name,
      productCode,
      price,
      category,
      manufactureDate,
      expiryDate,
      status,
    } = req.body;

    // image path from multer
    const image = req.file ? `/uploads/${req.file.filename}` : null;

    // VALIDATION
    if (!name || !productCode || !price) {
      if (image) deleteFile(image);
      return res
        .status(400)
        .json({ message: "Name, productCode, and price required" });
    }

    const existing = await Product.findOne({ productCode });
    if (existing) {
      if (image) deleteFile(image);
      return res.status(400).json({ message: "Product code already exists" });
    }

    const product = await Product.create({
      name,
      productCode,
      price,
      category,
      manufactureDate,
      expiryDate,
      status,
      owner: req.user.id,
      image,
    });

    res.status(201).json({
      message: "Product created successfully",
      product,
    });
  } catch (error) {
    // delete file if any error occurs
    if (req.file) deleteFile(`/uploads/${req.file.filename}`);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

/* ============================================================
   GET ALL PRODUCTS (Search + Filter + Pagination)
============================================================ */
productController.getAllProducts = async (req, res) => {
  try {
    const { q, category, page = 1, limit = 20 } = req.query;

    const filter = {};

    if (category) filter.category = category;

    if (q) {
      const regex = new RegExp(q, "i");
      filter.$or = [{ name: regex }, { productCode: regex }];
    }

    const skipCount = (page - 1) * limit;

    const products = await Product.find(filter)
      .populate("owner", "name email")
      .skip(skipCount)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Product.countDocuments(filter);

    res.status(200).json({
      total,
      page: Number(page),
      limit: Number(limit),
      data: products,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

/* ============================================================
   GET SINGLE PRODUCT
============================================================ */
productController.getProduct = async (req, res) => {
  try {
    const prod = await Product.findById(req.params.id).populate(
      "owner",
      "name email"
    );

    if (!prod) return res.status(404).json({ message: "Product not found" });

    res.json(prod);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

/* ============================================================
   UPDATE PRODUCT (Only owner can update)
   + Price update allowed only ±10%
============================================================ */
productController.updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) return res.status(404).json({ message: "Product not found" });

    // owner check
    if (String(product.owner) !== String(req.user.id)) {
      return res
        .status(403)
        .json({ message: "Only owner can update this product" });
    }

    // If new image uploaded
    if (req.file) {
      product.image = `/uploads/${req.file.filename}`;
    }

    // Price update check ±10%
    if (req.body.price !== undefined) {
      const oldPrice = product.price;
      const newPrice = Number(req.body.price);

      const minAllowed = oldPrice * 0.9;
      const maxAllowed = oldPrice * 1.1;

      if (newPrice < minAllowed || newPrice > maxAllowed) {
        return res.status(400).json({
          message: `Price must be between ${minAllowed} and ${maxAllowed}`,
        });
      }

      product.price = newPrice;
    }

    // Update simple fields
    const fields = [
      "name",
      "category",
      "manufactureDate",
      "expiryDate",
      "status",
    ];
    fields.forEach((key) => {
      if (req.body[key] !== undefined) product[key] = req.body[key];
    });

    await product.save();

    res.json({
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

/* ============================================================
   DELETE PRODUCT (Only owner)
============================================================ */
productController.deleteProduct = async (req, res) => {
  try {
    const prod = await Product.findById(req.params.id);

    if (!prod) return res.status(404).json({ message: "Product not found" });

    // Check owner
    if (String(prod.owner) !== String(req.user.id)) {
      return res.status(403).json({
        message: "Only the owner of the product can delete it",
      });
    }

    await prod.deleteOne();

    res.json({ message: "Product deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

module.exports = productController;
