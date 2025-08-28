# FleetLink Documentation

## Overview

**FleetLink** is a full-stack B2B logistics platform designed to manage and book vehicles. It allows users to add vehicles, search for available vehicles based on capacity and route, view bookings, and cancel bookings. The backend is built with Node.js, Express, and MongoDB, providing robust APIs for vehicle and booking management. The frontend is developed using React.js with Tailwind CSS, offering a modern, responsive user interface.

### Key Features

- **Backend**:
  - Add vehicles with name, capacity, and tyre count.
  - Search for available vehicles based on capacity, route (pincodes), and start time, accounting for existing bookings.
  - Create and cancel bookings with conflict checking to prevent overlaps.
- **Frontend**:
  - Add new vehicles via a form.
  - Search for available vehicles with filters for capacity, route, and time.
  - Display search results with vehicle details and estimated ride duration.
  - View and cancel existing bookings.
  - Responsive UI with loading states, success/error feedback, and a professional design.

### Tech Stack

- **Backend**: Node.js, Express, MongoDB, Jest (for testing)
- **Frontend**: React.js, Tailwind CSS, Axios, Heroicons, Headless UI
- **Environment**: MongoDB running locally, Node.js v14+, npm

---

## Backend Documentation

### Setup Instructions

1. **Create Project Directory**:

   ```bash
   mkdir fleetlink-backend
   cd fleetlink-backend
   npm init -y
   ```

2. **Install Dependencies**:

   ```bash
   npm install express mongoose body-parser dotenv
   npm install --save-dev jest supertest
   ```

3. **Project Structure**:

   ```
   fleetlink-backend/
   ├── src/
   │   ├── config/
   │   │   └── db.js
   │   ├── models/
   │   │   ├── Vehicle.js
   │   │   └── Booking.js
   │   ├── controllers/
   │   │   ├── vehicleController.js
   │   │   └── bookingController.js
   │   ├── routes/
   │   │   └── api.js
   │   └── server.js
   ├── tests/
   │   ├── vehicle.test.js
   │   └── booking.test.js
   ├── .env
   ├── package.json
   ```

4. **Configure Environment**:
   Create `.env`:

   ```
   MONGODB_URI=mongodb://localhost:27017/fleetlink
   PORT=4000
   ```

   Ensure MongoDB is running locally.

5. **Run the Backend**:

   ```bash
   npm start
   ```

   The server runs on `http://localhost:4000`.

6. **Run Tests**:
   ```bash
   npm test
   ```

### API Endpoints

#### 1. **POST /api/vehicles**

Adds a new vehicle to the fleet.

- **Request Body**:
  ```json
  {
    "name": "Delivery Truck",
    "capacityKg": 1000,
    "tyres": 6
  }
  ```
- **Validation**: `name` (string, required), `capacityKg` (number, required), `tyres` (number, required).
- **Response**:
  - **201 Created**: Returns the created vehicle.
    ```json
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "Delivery Truck",
      "capacityKg": 1000,
      "tyres": 6,
      "__v": 0
    }
    ```
  - **400 Bad Request**: Invalid input.
    ```json
    { "error": "Invalid input" }
    ```

#### 2. **GET /api/vehicles/available**

Finds vehicles available for a given capacity, route, and time.

- **Query Parameters**:
  - `capacityRequired`: Number (e.g., 500)
  - `fromPincode`: String (e.g., "100001")
  - `toPincode`: String (e.g., "100010")
  - `startTime`: ISO Date string (e.g., "2025-08-29T10:00:00Z")
- **Logic**:
  - Calculates `estimatedRideDurationHours` as `Math.abs(parseInt(toPincode) - parseInt(fromPincode)) % 24` (simplified placeholder).
  - Computes `endTime` as `startTime + estimatedRideDurationHours`.
  - Filters vehicles with `capacityKg >= capacityRequired` and no overlapping bookings in the time window.
- **Response**:
  - **200 OK**: Array of available vehicles with estimated duration.
    ```json
    [
      {
        "_id": "507f1f77bcf86cd799439011",
        "name": "Delivery Truck",
        "capacityKg": 1000,
        "tyres": 6,
        "estimatedRideDurationHours": 9
      }
    ]
    ```
  - **400 Bad Request**: Invalid parameters.
    ```json
    { "error": "Invalid parameters" }
    ```

#### 3. **POST /api/bookings**

Creates a new booking for a vehicle.

- **Request Body**:
  ```json
  {
    "vehicleId": "507f1f77bcf86cd799439011",
    "fromPincode": "100001",
    "toPincode": "100010",
    "startTime": "2025-08-29T10:00:00Z",
    "customerId": "cust123"
  }
  ```
- **Logic**:
  - Validates inputs and checks if `vehicleId` exists.
  - Calculates `estimatedRideDurationHours` and `endTime`.
  - Ensures no overlapping bookings exist.
  - Creates a booking document.
- **Response**:
  - **201 Created**: Returns the created booking.
    ```json
    {
      "_id": "507f1f77bcf86cd799439012",
      "vehicleId": "507f1f77bcf86cd799439011",
      "fromPincode": "100001",
      "toPincode": "100010",
      "startTime": "2025-08-29T10:00:00Z",
      "endTime": "2025-08-29T19:00:00Z",
      "customerId": "cust123",
      "__v": 0
    }
    ```
  - **400 Bad Request**: Invalid input.
    ```json
    { "error": "Invalid input" }
    ```
  - **404 Not Found**: Vehicle not found.
    ```json
    { "error": "Vehicle not found" }
    ```
  - **409 Conflict**: Overlapping booking.
    ```json
    { "error": "Vehicle already booked" }
    ```

#### 4. **DELETE /api/bookings/:id**

Cancels a booking by ID.

- **Request**:
  ```
  DELETE /api/bookings/507f1f77bcf86cd799439012
  ```
- **Logic**: Checks if the booking exists and deletes it.
- **Response**:
  - **200 OK**: Booking deleted.
    ```json
    { "message": "Booking cancelled successfully" }
    ```
  - **404 Not Found**: Booking not found.
    ```json
    { "error": "Booking not found" }
    ```
  - **500 Server Error**: Internal error.
    ```json
    { "error": "Server error" }
    ```

#### 5. **GET /api/bookings**

Fetches all bookings (added for frontend integration).

- **Response**:
  - **200 OK**: Array of bookings with populated vehicle details.
    ```json
    [
      {
        "_id": "507f1f77bcf86cd799439012",
        "vehicleId": {
          "_id": "507f1f77bcf86cd799439011",
          "name": "Delivery Truck",
          "capacityKg": 1000,
          "tyres": 6
        },
        "fromPincode": "100001",
        "toPincode": "100010",
        "startTime": "2025-08-29T10:00:00Z",
        "endTime": "2025-08-29T19:00:00Z",
        "customerId": "cust123"
      }
    ]
    ```
  - **500 Server Error**: Internal error.
    ```json
    { "error": "Server error" }
    ```

### Backend Notes

- **Ride Duration Calculation**: The simplified formula `Math.abs(parseInt(toPincode) - parseInt(fromPincode)) % 24` is a placeholder. In production, use a real routing API (e.g., Google Maps) for accurate duration estimates.
- **Data Integrity**: The backend validates inputs and checks for booking conflicts to ensure reliability.
- **Testing**: Jest tests cover vehicle addition, availability checks, booking creation, and cancellation, including edge cases like overlapping bookings.

---
