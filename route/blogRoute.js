const express = require("express");
const router = express.Router();
const {
  createBlog,
  getAllBlogs,
  getBlogById,
  updateBlogById,
  deleteBlogById,
} = require("../controller/blogController.js");
const Protect = require("../middleWare/authmiddleware.js");

//Route to create a new blog post
router.post("/create", Protect, createBlog);

//Route to get all blog posts
router.get("/all", getAllBlogs);

//Route to get a blog post by ID
router.get("/:id", getBlogById);

//Route to update a blog post by ID
router.put("/:id", Protect, updateBlogById);

//Route to delete a blog post by ID
router.delete("/:id", Protect, deleteBlogById);

module.exports = router;
