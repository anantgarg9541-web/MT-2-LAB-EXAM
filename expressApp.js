import express from "express";

const app = express();
const PORT = 4500;

const HOTEL_NAME = "Sunrise Grand Hotel";

const rooms = [
  {
    id: 1,
    name: "Cozy Standard",
    type: "Standard",
    view: "City View",
    pricePerNight: 2500,
    roomsLeft: 6
  },
  {
    id: 2,
    name: "Royal Deluxe",
    type: "Deluxe",
    view: "Sea View",
    pricePerNight: 4500,
    roomsLeft: 0
  },
  {
    id: 3,
    name: "Garden Standard",
    type: "Standard",
    view: "Garden View",
    pricePerNight: 2800,
    roomsLeft: 4
  }
];

// Logging middleware: prints HTTP method and URL for every request
app.use((req, res, next) => {
  console.log(`${req.method} ${req.originalUrl}`);
  next();
});

app.use(express.json());

const isNonEmptyString = (value) => typeof value === "string" && value.trim() !== "";
const isPositiveNumber = (value) => typeof value === "number" && Number.isFinite(value) && value > 0;
const isNonNegativeInt = (value) => typeof value === "number" && Number.isInteger(value) && value >= 0;

const parseRoomId = (rawId) => {
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : null;
};

const validateNewRoom = (data) => {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return "Request body must be a JSON object";
  }

  const { id, name, type, view, pricePerNight, roomsLeft } = data;

  if (
    id === undefined ||
    id === null ||
    !isNonEmptyString(name) ||
    !isNonEmptyString(type) ||
    !isNonEmptyString(view) ||
    pricePerNight === undefined ||
    roomsLeft === undefined
  ) {
    return "All fields (id, name, type, view, pricePerNight, roomsLeft) are required";
  }

  if (typeof id !== "number" || !Number.isInteger(id) || id <= 0) {
    return "id must be a positive integer";
  }

  if (!isPositiveNumber(pricePerNight)) {
    return "pricePerNight must be a positive number";
  }

  if (!isNonNegativeInt(roomsLeft)) {
    return "roomsLeft must be a non-negative integer";
  }

  return null;
};

// Q1. HTML responses
app.get("/", (req, res) => {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${HOTEL_NAME} - Welcome</title>
</head>
<body>
  <h1>Welcome to ${HOTEL_NAME}</h1>
  <p>Manage room availability, rates, and bookings through our front-desk portal.</p>
  <p>Visit <a href="/facilities">/facilities</a> to view hotel timings and amenities.</p>
</body>
</html>`;
  res.status(200).type("text/html").send(html);
});

app.get("/facilities", (req, res) => {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${HOTEL_NAME} - Facilities</title>
</head>
<body>
  <h1>${HOTEL_NAME}</h1>
  <p><strong>Check-in Time:</strong> 2:00 PM</p>
  <p><strong>Check-out Time:</strong> 11:00 AM</p>
  <h2>Hotel Facilities</h2>
  <ul>
    <li>24/7 Front Desk &amp; Concierge</li>
    <li>Complimentary High-Speed Wi-Fi</li>
    <li>In-House Multi-Cuisine Restaurant</li>
    <li>Rooftop Swimming Pool &amp; Fitness Center</li>
    <li>Free Valet Parking</li>
    <li>Room Service &amp; Laundry</li>
  </ul>
</body>
</html>`;
  res.status(200).type("text/html").send(html);
});

// Q2. JSON responses
app.get("/rooms", (req, res) => {
  res.status(200).json(rooms);
});

// Defined before /rooms/:id so "available" is not treated as an :id param
app.get("/rooms/available", (req, res) => {
  const availableRooms = rooms.filter((room) => room.roomsLeft > 0);
  res.status(200).json(availableRooms);
});

app.get("/rooms/:id", (req, res) => {
  const roomId = parseRoomId(req.params.id);
  if (roomId === null) {
    return res.status(400).json({ error: "Invalid room ID" });
  }

  const room = rooms.find((item) => item.id === roomId);
  if (!room) {
    return res.status(404).json({ error: "Room not found" });
  }

  return res.status(200).json(room);
});

// Q3. Add, update and delete rooms
app.post("/rooms", (req, res) => {
  const validationError = validateNewRoom(req.body);
  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  const { id, name, type, view, pricePerNight, roomsLeft } = req.body;

  if (rooms.some((item) => item.id === id)) {
    return res.status(409).json({ error: `Room with id ${id} already exists` });
  }

  const newRoom = {
    id,
    name: name.trim(),
    type: type.trim(),
    view: view.trim(),
    pricePerNight,
    roomsLeft
  };

  rooms.push(newRoom);
  return res.status(201).json({
    message: "Room added successfully",
    room: newRoom
  });
});

app.put("/rooms/:id", (req, res) => {
  const roomId = parseRoomId(req.params.id);
  if (roomId === null) {
    return res.status(400).json({ error: "Invalid room ID" });
  }

  const room = rooms.find((item) => item.id === roomId);
  if (!room) {
    return res.status(404).json({ error: "Room not found" });
  }

  const body = req.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({ error: "Request body must be a JSON object" });
  }

  const { name, type, view, pricePerNight, roomsLeft } = body;
  const hasUpdatableField =
    name !== undefined ||
    type !== undefined ||
    view !== undefined ||
    pricePerNight !== undefined ||
    roomsLeft !== undefined;

  if (!hasUpdatableField) {
    return res.status(400).json({ error: "At least one room field is required to update" });
  }

  if (name !== undefined && !isNonEmptyString(name)) {
    return res.status(400).json({ error: "name must be a non-empty string" });
  }
  if (type !== undefined && !isNonEmptyString(type)) {
    return res.status(400).json({ error: "type must be a non-empty string" });
  }
  if (view !== undefined && !isNonEmptyString(view)) {
    return res.status(400).json({ error: "view must be a non-empty string" });
  }
  if (pricePerNight !== undefined && !isPositiveNumber(pricePerNight)) {
    return res.status(400).json({ error: "pricePerNight must be a positive number" });
  }
  if (roomsLeft !== undefined && !isNonNegativeInt(roomsLeft)) {
    return res.status(400).json({ error: "roomsLeft must be a non-negative integer" });
  }

  // Update room details while keeping room.id unchanged
  if (name !== undefined) room.name = name.trim();
  if (type !== undefined) room.type = type.trim();
  if (view !== undefined) room.view = view.trim();
  if (pricePerNight !== undefined) room.pricePerNight = pricePerNight;
  if (roomsLeft !== undefined) room.roomsLeft = roomsLeft;

  return res.status(200).json({
    message: "Room updated successfully",
    room
  });
});

app.delete("/rooms/:id", (req, res) => {
  const roomId = parseRoomId(req.params.id);
  if (roomId === null) {
    return res.status(400).json({ error: "Invalid room ID" });
  }

  const index = rooms.findIndex((item) => item.id === roomId);
  if (index === -1) {
    return res.status(404).json({ error: "Room not found" });
  }

  const [deletedRoom] = rooms.splice(index, 1);
  return res.status(200).json({
    message: "Room deleted successfully",
    room: deletedRoom
  });
});

// Q4. Unknown route handler (404 JSON)
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Q4. Error-handling middleware: 400 for invalid JSON, 500 for any other server error
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ error: "Invalid JSON in request body" });
  }
  console.error(err);
  return res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Express Server running at http://localhost:${PORT}`);
});
