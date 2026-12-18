# MT2 Lab Examination (Set H) — Hotel Room Booking Application

A Node.js, Express.js, and MongoDB lab project for managing hotel room types, rates, and availability.

- **Part A (`expressApp.js`)**: Express.js REST API (port `4500`) storing rooms in an in-memory JavaScript array.
- **Part B (`hotel.mongodb.js`)**: MongoDB (`mongosh`) queries against `hotelDB.rooms`.

---

## Project Structure

```text
MT2-LABEXAM/
|-- package.json
|-- package-lock.json
|-- .gitignore
|-- README.md
|-- expressApp.js
|-- hotel.mongodb.js
|-- screenshots/
```

---

## Setup & Installation

```bash
npm install
```

*(Uses ES Modules via `"type": "module"` in `package.json`.)*

---

## Part A: Express.js REST API

### Run the Server

```bash
node expressApp.js
```

Expected console output:

```text
Express Server running at http://localhost:4500
```

### Endpoints

| Method | Endpoint | Description | Status Codes |
| --- | --- | --- | --- |
| `GET` | `/` | Welcome HTML page | `200` |
| `GET` | `/facilities` | Hotel name, check-in/out times, and facilities in HTML | `200` |
| `GET` | `/rooms` | List all rooms (JSON) | `200` |
| `GET` | `/rooms/available` | List rooms where `roomsLeft > 0` (JSON) | `200` |
| `GET` | `/rooms/:id` | Get a single room by `id` (JSON) | `200`, `400`, `404` |
| `POST` | `/rooms` | Add a new room | `201`, `400`, `409` |
| `PUT` | `/rooms/:id` | Update room details without changing `id` | `200`, `400`, `404` |
| `DELETE` | `/rooms/:id` | Delete a room by `id` | `200`, `400`, `404` |

### Sample `POST /rooms` Request Body

```json
{
  "id": 4,
  "name": "Premium Deluxe",
  "type": "Deluxe",
  "view": "City View",
  "pricePerNight": 4800,
  "roomsLeft": 3
}
```

### Sample `201 Created` Response

```json
{
  "message": "Room added successfully",
  "room": {
    "id": 4,
    "name": "Premium Deluxe",
    "type": "Deluxe",
    "view": "City View",
    "pricePerNight": 4800,
    "roomsLeft": 3
  }
}
```

### Middleware & Error Handling

- Request logging middleware prints `<METHOD> <URL>` for every incoming request.
- Unknown routes return `404` with `{ "error": "Route not found" }`.
- Malformed JSON payloads return `400` with `{ "error": "Invalid JSON in request body" }`.
- Any other unhandled server error returns `500` with `{ "error": "Internal server error" }`.

---

## Part B: MongoDB Queries

Ensure MongoDB (`mongod`) is running locally, then execute `hotel.mongodb.js` using `mongosh`:

```bash
mongosh --file hotel.mongodb.js
```

Queries covered in `hotel.mongodb.js`:
1. **Setup**: Switch to `hotelDB` and insert the 6 initial room documents into `db.rooms`.
2. **Q5**: Insert room `id: 7` (`Budget Single`) and display all `Standard` rooms.
3. **Q6**: Project only `name` and `pricePerNight` for rooms priced between `2500` and `5000` (inclusive).
4. **Q7**: List available (`roomsLeft >= 1`) `Deluxe` and `Suite` rooms sorted by `pricePerNight` descending.
5. **Q8**: Increase `pricePerNight` of all `Suite` rooms by `500` and add `"free-breakfast"` to `amenities` of room `id: 3` without duplicates (`$addToSet`).
6. **Q9**: Run a single `bulkWrite()` to insert room `id: 8`, decrement `roomsLeft` of room `id: 1` by `1`, upsert `pricePerNight: 3200` for room `id: 40`, and delete all rooms with `roomsLeft: 0`.
