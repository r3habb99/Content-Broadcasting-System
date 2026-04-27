const express = require("express");
const router = express.Router();

const auth = require("../middlewares/auth.middleware");
const role = require("../middlewares/role.middleware");
const upload = require("../utils/multer");
const { validateUpload } = require("../validators/content.validator");

const contentController = require("../controllers/content.controller");

// Validation middleware factory
const validate = (validatorFn) => (req, res, next) => {
  const error = validatorFn(req.body);
  if (error) {
    return res.status(400).json({ success: false, message: error });
  }
  next();
};

// Teacher upload (validate after multer parses body)
router.post(
  "/",
  auth,
  role(["teacher"]),
  upload.single("file"),
  validate(validateUpload),
  contentController.uploadContent
);

// Principal - view pending (supports ?page=1&limit=10)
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

// Public - Get Live Content (no auth required)
router.get("/live/:teacherId", contentController.getLiveContent);

module.exports = router;