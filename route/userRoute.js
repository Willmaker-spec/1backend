const express = require("express");
const router = express.Router();
const {
  registerUser,
  loginUser,
  getAllUsers,
  getUserById,
  deleteUserById,
  getUserByUsername,
  getUserByPhoneNumber,
  updateUserById,
} = require("../controller/userController.js");

// Register a new user route
router.post("/register", registerUser);

//Login user route
router.post("/login", loginUser);

// Get all users route
router.get("/", getAllUsers);

// Get user by ID route
router.get("/:id", getUserById);

// Delete user by ID route
router.delete("/:id", deleteUserById);

// Get user by username route
router.get("/username/:username", getUserByUsername);

// Get user by phone number route
router.get("/phone/:phoneNumber", getUserByPhoneNumber);

//update user by ID route
router.put("/update/:id", updateUserById);

module.exports = router;
