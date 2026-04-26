const express = require("express");
const router = express.Router();

const auth = require("../middlewares/auth.middleware");
const role = require("../middlewares/role.middleware");
const upload = require("../utils/multer");

const contentController = require("../controllers/content.controller");

// Teacher upload
router.post(
  "/",
  auth,
  role(["teacher"]),
  upload.single("file"),
  contentController.uploadContent
);

module.exports = router;