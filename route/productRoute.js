const express = require("express");
const router = express.Router();
const {
  createProduct,
  getAllProducts,
  getProductById,
  updateProductById,
  deleteProductById,
} = require("../controller/productController.js");
const Protect = require("../middleWare/authmiddleware.js");

//Route to create a new product
router.post("/create", Protect, createProduct);

//Route to get all products
router.get("/all", getAllProducts);

//Route to get a product by ID
router.get("/:id", getProductById);

//Route to update a product by ID
router.put("/:id", Protect, updateProductById);

//Route to delete a product by ID
router.delete("/:id", Protect, deleteProductById);

module.exports = router;
