const Vehicle = require("../models/Vehicle.model");
const Booking = require("../models/Booking.model");

const addVehicle = async (req, res) => {
  const { name, capacityKg, tyres } = req.body;
  if (!name || typeof capacityKg !== "number" || typeof tyres !== "number") {
    return res.status(400).json({ message: "Invalid input data" });
  }
  try {
    const vehicle = new Vehicle({ name, capacityKg, tyres });
    await vehicle.save();
    res.status(201).json(vehicle);
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};

const getAvailableVehicle = async (req, res) => {
  const { capacityRequired, fromPincode, toPincode, startTime } = req.query;
  console.log("Query Params:", {
    capacityRequired,
    fromPincode,
    toPincode,
    startTime,
  });
  const capacity = parseFloat(capacityRequired);
  const start = new Date(startTime);
  if (isNaN(capacity) || isNaN(start.getTime()) || !fromPincode || !toPincode) {
    return res.status(400).json({ message: "Invalid query parameters" });
  }

  const estimatedRideDurationHours =
    Math.abs(parseInt(toPincode) - parseInt(fromPincode)) % 24;
  const endTime = new Date(
    start.getTime() + estimatedRideDurationHours * 60 * 60 * 1000
  );

  try {
    const vehicles = await Vehicle.find({ capacityKg: { $gte: capacity } });
    const available = [];
    for (const v of vehicles) {
      const overlapping = await Booking.find({
        vehicleId: vehicles._id,
        $or: [
          { startTime: { $lt: endTime, $gte: start } },
          { endTime: { $gt: start, $lte: endTime } },
          { startTime: { $lte: start }, endTime: { $gte: endTime } },
        ],
      });
      if (overlapping.length === 0) {
        available.push({ ...v.toObject(), estimatedRideDurationHours });
      }
    }
    res.json(available);
  } catch (error) {
    console.error("Error in getAvailableVehicles:", err.message);
    res.status(500).json({ message: "Server Error" });
  }
};

module.exports = { addVehicle, getAvailableVehicle };
