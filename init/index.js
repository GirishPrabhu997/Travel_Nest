if (process.env.NODE_ENV !== "production") {
  require("dotenv").config();
}

const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");
const axios = require("axios");

const dbUrl = process.env.ATLASDB_URL;

async function main() {
  if (!dbUrl) {
    throw new Error("ATLASDB_URL is missing from .env");
  }

  await mongoose.connect(dbUrl, { serverSelectionTimeoutMS: 15000 });
  console.log("Connected to MongoDB Atlas");

  await initDB();
}

const initDB = async () => {
  await Listing.deleteMany({});

  const updatedData = await Promise.all(
    initData.data.map(async (obj) => {
      let geometry = {
        type: "Point",
        coordinates: [77.5946, 12.9716], // default Bangalore
      };

      try {
        const response = await axios.get(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(obj.location)}`,
          {
            headers: {
              "User-Agent": "TRAVEL-NEST-APP",
            },
          }
        );

        const data = response.data;

        if (data.length > 0) {
          geometry = {
            type: "Point",
            coordinates: [parseFloat(data[0].lon), parseFloat(data[0].lat)],
          };
        }
      } catch (err) {
        console.log("Geocoding Error:", err.message);
      }

      return {
        ...obj,
        owner: "69d7dfa3ad216cc619472b0f",
        geometry,
      };
    })
  );

  await Listing.insertMany(updatedData);
  console.log(`Data initialized: ${updatedData.length} listings seeded`);
};

main()
  .catch((err) => {
    console.error("Error initializing DB:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.connection.close();
  });