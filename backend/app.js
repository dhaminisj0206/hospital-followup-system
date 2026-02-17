const express = require("express");
require("dotenv").config();
require("./cron/followup.cron");

const followupRoutes = require("./routes/followup.routes");

const app = express();
app.use(express.json());

app.use("/api", followupRoutes);

module.exports = app;
