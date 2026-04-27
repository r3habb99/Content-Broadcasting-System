const authService = require("../services/auth.service");

exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    const user = await authService.register({ name, email, password, role });

    res.json({ success: true, message: "User registered", data: user });
  } catch (err) {
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({ success: false, message: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const result = await authService.login({ email, password });

    res.json({ success: true, message: "Login successful", data: result });
  } catch (err) {
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({ success: false, message: err.message });
  }
};