const app = require("./app");
const config = require("./config");
const routes = require("./routes");
const controllers = require("./controllers");
const middlewares = require("./middlewares");
const repositories = require("./repositories");
const services = require("./services");
const utils = require("./utils");
const validators = require("./validators");

module.exports = {
  app,
  config,
  routes,
  controllers,
  middlewares,
  repositories,
  services,
  utils,
  validators,
};
