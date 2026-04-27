require("dotenv").config();
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");

const indexRoutes = require('./routes/index')
const errorMiddleware = require("./middlewares/error.middleware");

const PORT = process.env.PORT || 5000;
const app = express();

app.use(express.json());
app.use(helmet());
app.use(cors());

app.use("/uploads", express.static("uploads"));
app.use(errorMiddleware);
app.use('/api/v1', indexRoutes)


app.listen(PORT, () => {
  try {
    console.log(`Server running on port ${PORT}`);
  } catch (error) {
    console.log("Error while starting server", error)
  }
});