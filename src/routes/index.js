const express = require('express')
const contentRoutes = require('./content.routes');
const authRoutes = require('./auth.routes')


const app = express();
app.use("/auth", authRoutes);
app.use("/content", contentRoutes);

module.exports = app