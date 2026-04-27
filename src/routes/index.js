const express = require("express");
const router = express.Router();

const contentRoutes = require("./content.routes");
const authRoutes = require("./auth.routes");

router.use("/auth", authRoutes);
router.use("/content", contentRoutes);

module.exports = router;