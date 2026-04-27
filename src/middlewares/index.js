const auth = require("./auth.middleware");
const error = require("./error.middleware");
const role = require("./role.middleware");

module.exports = {
  auth,
  error,
  role,
};
