const Blog = require("../model/blogModel.js");

//Create a new blog post
const createBlog = async (req, res) => {
  try {
    const { title, content, image, category } = req.body;
    const userId = req.user._id;

    //check required fields
    if (!title || !content) {
      return res
        .status(400)
        .json({ message: "Please fill in all required fields." });
    }

    //create new blog post
    const blog = new Blog({
      title,
      content,
      image,
      category,
      author: req.user._id,
    });
    //populate author field with user details except password
    const populatedBlog = await blog.populate("author", "-password");
    await blog.save();
    res.status(201).json({
      message: "Blog post created successfully.",
      blog: populatedBlog,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: " Server error." });
  }
};

//Get all blog posts
const getAllBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find().populate("author", "-password");
    res.status(200).json({ blogs });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "server error" });
  }
};

//get blog by id
const getBlogById = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id).populate(
      "author",
      "-password",
    );
    if (!blog) {
      return res.status(404).json({ message: "Blog post not found." });
    }
    res
      .status(200)
      .json({ blog, message: "Blog post retrieved successfully." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "server error" });
  }
};

//update blog by id
const updateBlogById = async (req, res) => {
  try {
    const { title, content, image, category } = req.body;
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ message: "Blog post not found." });
    }

    //Check if the user is the author of the blog post
    if (blog.author.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: "You are not authorized to update this blog post." });
    }

    //update blog fields
    blog.title = title ?? blog.title;
    blog.content = content ?? blog.content;
    blog.image = image ?? blog.image;
    blog.category = category ?? blog.category;
    await blog.save();
    res.status(200).json({ message: "Blog post updated successfully.", blog });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error." });
  }
};

//delete blog by id
const deleteBlogById = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ message: "Blog post not found." });
    }

    //Check if the user is the author of the blog post
    if (blog.author.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: "You are not authorized to delete this blog post." });
    }

    // New working code:
    await blog.deleteOne();

    res.status(200).json({ message: "Blog post deleted successfully." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error." });
  }
};

module.exports = {
  createBlog,
  getAllBlogs,
  getBlogById,
  deleteBlogById,
  updateBlogById,
};
