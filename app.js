const express = require("express");
const bodyParser = require("body-parser");
const connectToDb = require("./src/config/db");
const apiRoutes = require("./src/routes/api");
require("dotenv").config();
const cors = require("cors");

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);

app.use(bodyParser.json());

connectToDb();

app.use("/api", apiRoutes);

module.exports = app;
