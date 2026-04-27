const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const swaggerUi = require('swagger-ui-express');

require("./config");
const routes = require("./routes");
const { error: errorMiddleware } = require("./middlewares");
const { swagger } = require("./config");

const app = express();

// Security middleware
app.use(helmet());
app.use(cors());

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files
app.use("/uploads", express.static("uploads"));

// Swagger documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swagger));

// Routes
app.use("/api/v1", routes);

// Error middleware MUST be after routes
app.use(errorMiddleware);

module.exports = app;
