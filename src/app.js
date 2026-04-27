require("dotenv").config();
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");

const indexRoutes = require("./routes/index");
const errorMiddleware = require("./middlewares/error.middleware");

const PORT = process.env.PORT || 5000;
const app = express();

// Security middleware
app.use(helmet());
app.use(cors());

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files
app.use("/uploads", express.static("uploads"));

// Routes
app.use("/api/v1", indexRoutes);

// Error middleware MUST be after routes
app.use(errorMiddleware);

app.listen(PORT, () => {
  try {
    console.log(`Server running on port ${PORT}`);
  } catch (error) {
    console.log("Error while starting server", error);
  }
});