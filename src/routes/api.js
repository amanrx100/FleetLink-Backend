const express = require("express");
const {
  addVehicle,
  getAvailableVehicle,
} = require("../controllers/vehicleController");
const {
  createBooking,
  getBookings,
  deleteBooking,
} = require("../controllers/bookingController");

const router = express.Router();

router.post("/vehicles", addVehicle);
router.get("/vehicles/available", getAvailableVehicle);
router.post("/bookings", createBooking);
router.get("/getBookings", getBookings);
router.delete("/bookings/:id", deleteBooking);

module.exports = router;
