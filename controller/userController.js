const User = require("../model/userModel.js");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Register a new user.
const registerUser = async (req, res) => {
  try {
    const {
      username,
      name,
      email,
      password,
      phoneNumber,
      state,
      country,
      profileImage,
      sex,
      dateOfBirth,
    } = req.body;

    //Check required fields
    if (
      !username ||
      !name ||
      !email ||
      !password ||
      !phoneNumber ||
      !state ||
      !country ||
      !profileImage ||
      !sex ||
      !dateOfBirth
    ) {
      return res
        .status(400)
        .json({ message: "Please fill in all required fields." });
    }

    // Check if the user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists." });
    }

    // check if user is under 18 years old and reject registration if so
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    const age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }
    if (age < 18) {
      return res
        .status(400)
        .json({ message: "You must be at least 18 years old to register" });
    }

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create a new user
    const newUser = new User({
      username,
      name,
      email,
      password: hashedPassword,
      state,
      country,
      profileImage,
      sex,
      dateOfBirth,
      phoneNumber,
    });
    await newUser.save();
    res.status(201).json({
      message: "User registered successfully.",
      user: {
        id: newUser._id,
        username: newUser.username,
        name: newUser.name,
        email: newUser.email,
        phoneNumber: newUser.phoneNumber,
        state: newUser.state,
        country: newUser.country,
        sex: newUser.sex,
        dateOfBirth: newUser.dateOfBirth,
        profileImage: newUser.profileImage,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error." });
  }
};

//login user
let loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    //check required fields
    if (!email) {
      return res.status(400).json({ message: "Please fill in your email." });
    }

    if (!password) {
      return res.status(400).json({ message: "Please fill in your password." });
    }

    //find user and include  password hash
    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password." });
    }

    //compare password
    let isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password." });
    }

    //generate jwt token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN,
    });
    res.status(200).json({
      message: "User logged in successfully",
      token,
      user: {
        id: user._id,
        username: user.username,
        name: user.name,
        email: user.email,
        phoneNumber: user.phoneNumber,
        state: user.state,
        sex: user.sex,
        country: user.country,
        dateOfBirth: user.dateOfBirth,
        profileImage: user.profileImage,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "server error." });
  }
};

//GET ALL USERS
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");

    res.status(200).json({ users });
  } catch (error) {
    console.error(error);

    res.status(500).json({ message: "Server error." });
  }
};

//GET USER BY ID
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password"); // Exclude the password field from the response
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }
    res.status(200).json({ user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error." });
  }
};

//DELETE USER BY ID
const deleteUserById = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }
    res.status(200).json({ message: "User deleted successfully." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error." });
  }
};

//GET USER BY USERNAME
const getUserByUsername = async (req, res) => {
  try {
    const { username } = req.params;

    const user = await User.findOne({ username }).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    res.status(200).json({ user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error." });
  }
};

//get user by phone number
const getUserByPhoneNumber = async (req, res) => {
  try {
    const { phoneNumber } = req.params;

    const user = await User.findOne({ phoneNumber }).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    res.status(200).json({ user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error." });
  }
};

//update user by id
const updateUserById = async (req, res) => {
  try {
    const {
      username,
      name,
      email,
      phoneNumber,
      state,
      country,
      profileImage,
      sex,
      dateOfBirth,
    } = req.body;

    //check if user exists
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    //update user fields
    user.username = username ?? user.username;
    user.name = name ?? user.name;
    user.email = email ?? user.email;
    user.phoneNumber = phoneNumber ?? user.phoneNumber;
    user.state = state ?? user.state;
    user.country = country ?? user.country;
    user.profileImage = profileImage ?? user.profileImage;
    user.sex = sex ?? user.sex;
    user.dateOfBirth = dateOfBirth ?? user.dateOfBirth;

    //save updated user
    await user.save();

    //send response
    res.status(200).json({
      message: "User updated successfully.",
      user: {
        _id: user._id,
        username: user.username,
        name: user.name,
        email: user.email,
        phoneNumber: user.phoneNumber,
        state: user.state,
        country: user.country,
        profileImage: user.profileImage,
        sex: user.sex,
        dateOfBirth: user.dateOfBirth,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error.", error: error.message });
  }
};
module.exports = {
  registerUser,
  getAllUsers,
  getUserById,
  deleteUserById,
  getUserByUsername,
  getUserByPhoneNumber,
  loginUser,
  updateUserById,
};
