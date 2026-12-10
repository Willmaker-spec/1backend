require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const userRoutes = require("./route/userRoute.js");
const blogRoutes = require("./route/blogRoute.js");
const productRoutes = require("./route/productRoute.js");
const app = express();
//MIDDLEWARE
app.use(express.json());
app.use(cors());

const PORT = process.env.PORT;

//HOME ROUTE
app.get("/", (req, res) => {
  res.send("Eden Enterprise Backend Server is running");
});

//User routes
app.use("/api/users", userRoutes);

//Blog routes
app.use("/api/blogs", blogRoutes);

//Product routes
app.use("/api/products", productRoutes);

// app.listen(PORT, () => {
//   console.log(`Server is running on port ${PORT}`);
// });

// Only listen on a port when running locally
if (process.env.NODE_ENV !== "production") {
  const PORT = process.env.PORT;
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}
//connect to database
connectDB();
