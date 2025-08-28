const request = require("supertest");
const app = require("../app");
describe("Vehicle APIs", () => {
  let vehicleId;
  it("should add a vehicle", async () => {
    const res = await request(app)
      .post("/api/vehicles")
      .send({ name: "Truck", capacityKg: 1000, tyres: 6 });
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty("_id");
    vehicleId = res.body._id;
  });
  it("should get available vehicles", async () => {
    const res = await request(app).get("/api/vehicles/available").query({
      capacityRequired: 500,
      fromPincode: "100001",
      toPincode: "100010",
      startTime: "2023-10-27T10:00:00Z",
    });
    // console.log("Available vehicles response:", res.body);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});
