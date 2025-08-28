const request = require("supertest");
const app = require("../src/server");

describe("Booking APIs", () => {
  let vehicleId;
  let bookingId;

  beforeAll(async () => {
    const res = await request(app)
      .post("/api/vehicles")
      .send({ name: "Truck", capacityKg: 1000, tyres: 6 });
    vehicleId = res.body._id;
  });

  it("should create a booking", async () => {
    const res = await request(app).post("/api/bookings").send({
      vehicleId,
      fromPincode: "100001",
      toPincode: "100010",
      startTime: "2025-08-29T10:00:00Z",
      customerId: "cust1",
    });
    expect(res.status).toBe(201);
    bookingId = res.body._id;
  });

  it("should reject overlapping booking", async () => {
    const res = await request(app).post("/api/getBookings").send({
      vehicleId,
      fromPincode: "100001",
      toPincode: "100010",
      startTime: "2025-08-29T10:00:00Z",
      customerId: "cust2",
    });
    expect(res.status).toBe(409);
  });

  it("should delete a booking", async () => {
    const res = await request(app).delete(`/api/bookings/${bookingId}`);
    expect(res.status).toBe(200);
    expect(res.body.message).toBe("Booking cancelled successfully");
  });

  it("should return 404 for non-existent booking", async () => {
    const res = await request(app).delete(
      `/api/bookings/507f1f77bcf86cd799439011`
    );
    expect(res.status).toBe(404);
    expect(res.body.error).toBe("Booking not found");
  });
});
