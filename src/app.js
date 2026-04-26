require("dotenv").config();
const express = require("express");
const authRoutes = require("./routes/auth.routes");

const PORT = process.env.PORT || 5000;
const app = express();

app.use(express.json());



app.get("/", (req, res) => {
    res.send("API Running...");
});
app.use("/auth", authRoutes);


app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});