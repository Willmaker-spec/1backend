const Product = require("../model/productModel.js");

// Create a new product

const createProduct = async (req, res) => {
  try {
    const { name, quantity, price, image } = req.body;
    const userId = req.user._id;

    //check required fields
    if (!name || !quantity || !price) {
      return res
        .status(400)
        .json({ message: "Please fill in all required fields." });
    }

    //create new Product
    const product = new Product({
      name,
      quantity,
      price,
      image,
      author: req.user._id,
    });

    //populate author field with user details except password
    const populatedProduct = await product.populate("author", "-password");
    await product.save();
    res.status(201).json({
      message: "Product created successfully.",
      product: populatedProduct,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: " Server error." });
  }
};

//Get all products
const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find().populate("author", "-password");
    res.status(200).json({ products });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "server error" });
  }
};

//get product by id
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate(
      "author",
      "-password",
    );
    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }
    res
      .status(200)
      .json({ product, message: "Product retrieved successfully." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "server error" });
  }
};

//update product by id
const updateProductById = async (req, res) => {
  try {
    const { name, quantity, price, image } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }

    //Check if the user is the author of the product
    if (product.author.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: "You are not authorized to update this product." });
    }

    //update product fields
    product.name = name ?? product.name;
    product.quantity = quantity ?? product.quantity;
    product.price = price ?? product.price;
    product.image = image ?? product.image;
    await product.save();
    res.status(200).json({ message: "Product updated successfully.", product });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error." });
  }
};

//delete product by id
const deleteProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }

    //Check if the user is the author of the product
    if (product.author.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: "You are not authorized to delete this product." });
    }

    // New working code:
    await product.deleteOne();

    res.status(200).json({ message: "Product deleted successfully." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error." });
  }
};

module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
  deleteProductById,
  updateProductById,
};
