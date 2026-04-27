const { createLogger, format, transports } = require("winston");

const { combine, timestamp, printf, colorize, errors, splat } = format;

const logFormat = printf(({ timestamp, level, message, stack }) => {
  const base = `[${timestamp}] ${level}:`;
  return stack ? `${base} ${stack}` : `${base} ${message}`;
});

const logger = createLogger({
  level: process.env.LOG_LEVEL || "info",
  format: combine(
    errors({ stack: true }),
    timestamp(),
    splat(),
    colorize({ all: true }),
    logFormat
  ),
  transports: [new transports.Console()],
  exitOnError: false,
});

module.exports = logger;
