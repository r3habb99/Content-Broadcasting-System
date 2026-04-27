const express = require("express");
const authRoutes = require("./auth.routes");
const contentRoutes = require("./content.routes");
const publicContentRoutes = require("./public.routes");
const { auth } = require("../middlewares");

const router = express.Router();
const publicRouter = express.Router();
const securedRouter = express.Router();

publicRouter.use("/auth", authRoutes);
publicRouter.use("/content", publicContentRoutes);

securedRouter.use("/content", auth, contentRoutes);

router.use(publicRouter);
router.use(securedRouter);

module.exports = router;
