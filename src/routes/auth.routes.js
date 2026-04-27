const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth.controller");
const { validateRegister, validateLogin } = require("../validators/auth.validator");

// Validation middleware factory
const validate = (validatorFn) => (req, res, next) => {
  const error = validatorFn(req.body);
  if (error) {
    return res.status(400).json({ success: false, message: error });
  }
  next();
};

router.post("/register", validate(validateRegister), authController.register);
router.post("/login", validate(validateLogin), authController.login);

module.exports = router;