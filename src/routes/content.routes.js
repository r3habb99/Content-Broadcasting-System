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

// Principal - view pending
router.get(
  "/pending",
  auth,
  role(["principal"]),
  contentController.getPendingContent
);

// Principal - approve
router.post(
  "/:id/approve",
  auth,
  role(["principal"]),
  contentController.approveContent
);

// Principal - reject
router.post(
  "/:id/reject",
  auth,
  role(["principal"]),
  contentController.rejectContent
);
// Get Live Content
router.get(
  "/live/:teacherId", 
  contentController.getLiveContent
);

module.exports = router;