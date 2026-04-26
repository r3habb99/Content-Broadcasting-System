require("dotenv").config();
const express = require("express");
const indexRoutes = require('./routes/index')

const PORT = process.env.PORT || 5000;
const app = express();

app.use(express.json());

app.use('/api/v1', indexRoutes)


app.listen(PORT, () => {
  try {
    console.log(`Server running on port ${PORT}`);
  } catch (error) {
    console.log("Error while starting server", error)
  }
});