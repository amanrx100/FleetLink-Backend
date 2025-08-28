const mongoose = require("mongoose");
const dotenv = require("dotenv");
dotenv.config();

function connectToDb() {
  mongoose
    .connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    })
    .then(() => {
      console.log("Connect To MongoDB");
    })
    .catch((err) => {
      console.error("Error in Connecting with MongoDB:", err.message);
    });
}

module.exports = connectToDb;
