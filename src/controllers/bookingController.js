const Vehicle = require("../models/Vehicle.model");
const Booking = require("../models/Booking.model");

const createBooking = async (req, res) => {
  const { vehicleId, fromPincode, toPincode, startTime, customerId } = req.body;
  const start = new Date(startTime);
  if (
    !vehicleId ||
    !fromPincode ||
    !toPincode ||
    isNaN(start.getTime()) ||
    !customerId
  ) {
    return res.status(400).json({ error: "Invalid Input" });
  }
  try {
    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) {
      return res.status(404).json({ error: "Vehicle Not found" });
    }
    const estimatedRideDurationHours =
      Math.abs(parseInt(toPincode) - parseInt(fromPincode)) % 24;
    const endTime = new Date(
      start.getTime() + estimatedRideDurationHours * 60 * 60 * 1000
    );

    const overlapping = await Booking.find({
      vehicleId,
      $or: [
        { startTime: { $lt: endTime, $gte: start } },
        { endTime: { $gt: start, $lte: endTime } },
        { startTime: { $lte: start }, endTime: { $gte: endTime } },
      ],
    });
    if (overlapping.length > 0) {
      return res.status(409).json({ error: "Vehicle Already Booked" });
    }

    const booking = new Booking({
      vehicleId,
      fromPincode,
      toPincode,
      startTime: start,
      endTime,
      customerId,
    });
    await booking.save();
    res.status(201).json(booking);
  } catch (error) {
    res.status(500).json({ error: "Server Error" });
  }
};

const deleteBooking = async (req, res) => {
  const { id } = req.params;
  try {
    const booking = await Booking.findById(id);
    if (!booking) {
      return res.status(404).json({ error: "Booking not found" });
    }
    await booking.deleteOne();
    res.status(200).json({ message: "Booking cancelled successfully" });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

const getBookings = async (req, res) => {
  try {
    const bookings = await Booking.find().populate(
      "vehicleId",
      "name capacityKg tyres"
    );
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};
module.exports = { createBooking, deleteBooking, getBookings };
