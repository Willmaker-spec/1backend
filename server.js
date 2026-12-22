require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const userRoutes = require("./route/userRoute.js");
const blogRoutes = require("./route/blogRoute.js");
const productRoutes = require("./route/productRoute.js");

const app = express();

// 1. CORS must be the very first middleware (before express.json and routes)
app.use(
  cors({
    origin: ["http://localhost:5173", "https://vercel.app"], // or "*" if not using cookies
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
app.options("*", cors()); // Explicitly respond to preflight OPTIONS requests

app.use(express.json());

// 2. Ensure DB is connected before handling any API request (prevents Vercel cold-start crashes)
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error("Database connection failed:", err);
    res.status(500).json({ message: "Database connection error" });
  }
});

// HOME ROUTE
app.get("/", (req, res) => {
  res.send("Eden Enterprise Backend Server is running");
});

// API Routes
app.use("/api/users", userRoutes);
app.use("/api/blogs", blogRoutes);
app.use("/api/products", productRoutes);

// 3. Only call app.listen() when running locally, not on Vercel
if (process.env.NODE_ENV !== "production") {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

// 4. Export app for Vercel serverless
module.exports = app;
