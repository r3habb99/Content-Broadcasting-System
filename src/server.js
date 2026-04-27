const app = require("./app");
const { env } = require("./config");
const { logger } = require("./utils");

const PORT = env.port;

app.listen(PORT, () => {
  logger.info(`Postgres database connected`);
  logger.info(`Server running on port ${PORT}`);
});
