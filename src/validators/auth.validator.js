const VALID_ROLES = ["teacher", "principal"];

exports.validateRegister = (body) => {
  if (!body.name || !body.name.trim()) return "Name is required";
  if (!body.email || !body.email.trim()) return "Email is required";

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(body.email)) return "Invalid email format";

  if (!body.password) return "Password is required";
  if (body.password.length < 6) return "Password must be at least 6 characters";

  if (!body.role) return "Role is required";
  if (!VALID_ROLES.includes(body.role)) {
    return `Invalid role. Must be one of: ${VALID_ROLES.join(", ")}`;
  }

  return null;
};

exports.validateLogin = (body) => {
  if (!body.email || !body.email.trim()) return "Email is required";
  if (!body.password) return "Password is required";
  return null;
};
