// Part B: MongoDB Queries for Hotel Room Booking Application
// Run in mongosh (`mongosh --file hotel.mongodb.js`) or MongoDB Compass / VS Code Playground

// Switch to hotelDB (equivalent to `use hotelDB`)
db = db.getSiblingDB("hotelDB");

// Setup: reset collection and insert the 6 initial room records
db.rooms.drop();
db.rooms.insertMany([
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
  },
  {
    id: 4,
    name: "Ocean Deluxe",
    type: "Deluxe",
    view: "Sea View",
    pricePerNight: 5200,
    roomsLeft: 2
  },
  {
    id: 5,
    name: "Presidential Suite",
    type: "Suite",
    view: "City View",
    pricePerNight: 9000,
    roomsLeft: 1
  },
  {
    id: 6,
    name: "Family Suite",
    type: "Suite",
    view: "Garden View",
    pricePerNight: 7500,
    roomsLeft: 0
  }
]);

// Q5. New room type
// Insert a new Standard room (id 7, "Budget Single", City View, 1800, roomsLeft 10) and display all Standard rooms
print("=== Q5: Insert Budget Single and display all Standard rooms ===");
printjson(
  db.rooms.insertOne({
    id: 7,
    name: "Budget Single",
    type: "Standard",
    view: "City View",
    pricePerNight: 1800,
    roomsLeft: 10
  })
);
printjson(db.rooms.find({ type: "Standard" }).toArray());

// Q6. Budget search
// Display only name and pricePerNight of rooms priced from 2500 to 5000 (inclusive)
print("=== Q6: Rooms priced between 2500 and 5000 (name and pricePerNight only) ===");
printjson(
  db.rooms
    .find(
      { pricePerNight: { $gte: 2500, $lte: 5000 } },
      { _id: 0, name: 1, pricePerNight: 1 }
    )
    .toArray()
);

// Q7. Available premium rooms
// List Deluxe and Suite rooms with at least one room left, sorted by pricePerNight high to low
print("=== Q7: Available Deluxe and Suite rooms sorted by pricePerNight descending ===");
printjson(
  db.rooms
    .find({
      type: { $in: ["Deluxe", "Suite"] },
      roomsLeft: { $gte: 1 }
    })
    .sort({ pricePerNight: -1 })
    .toArray()
);

// Q8. Season rates
// Increase pricePerNight of every Suite by 500, then add "free-breakfast" to room id 3 without duplicates
print("=== Q8: Increase Suite pricePerNight by 500 and add free-breakfast amenity to id 3 ===");
printjson(
  db.rooms.updateMany(
    { type: "Suite" },
    { $inc: { pricePerNight: 500 } }
  )
);
printjson(
  db.rooms.updateOne(
    { id: 3 },
    { $addToSet: { amenities: "free-breakfast" } }
  )
);
printjson(
  db.rooms.find({ $or: [{ type: "Suite" }, { id: 3 }] }).toArray()
);

// Q9. End-of-day room update
// Single bulkWrite() call performing all 4 operations in order
print("=== Q9: End-of-day bulkWrite() ===");
printjson(
  db.rooms.bulkWrite([
    {
      insertOne: {
        document: {
          id: 8,
          name: "Executive Suite",
          type: "Suite",
          view: "Sea View",
          pricePerNight: 8200,
          roomsLeft: 3
        }
      }
    },
    {
      updateOne: {
        filter: { id: 1 },
        update: { $inc: { roomsLeft: -1 } }
      }
    },
    {
      updateOne: {
        filter: { id: 40 },
        update: { $set: { pricePerNight: 3200 } },
        upsert: true
      }
    },
    {
      deleteMany: {
        filter: { roomsLeft: 0 }
      }
    }
  ])
);
print("=== Final rooms collection after Q9 ===");
printjson(db.rooms.find().toArray());
