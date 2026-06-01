const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");
const axios = require("axios");

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";

main()
  .then(() => {
    console.log("Connected to MongoDB");
  })
  .catch((err) => {
    console.log("Error connecting to MongoDB:", err);
  });

async function main() {
  await mongoose.connect(MONGO_URL);
}

const initDB = async () => {
  await Listing.deleteMany({});

  const updatedData = await Promise.all(
    initData.data.map(async (obj) => {

      let geometry = {
        type: "Point",
        coordinates: [77.5946, 12.9716] // default Bangalore
      };

      try {
       const response = await axios.get(
  `https://nominatim.openstreetmap.org/search?format=json&q=${obj.location}`,
  {
    headers: {
      "User-Agent": "AIRBNB-CLONE"
    }
  }
);

        const data = response.data;

        if (data.length > 0) {
          geometry = {
            type: "Point",
            coordinates: [
              parseFloat(data[0].lon),
              parseFloat(data[0].lat)
            ]
          };
        }
      } catch (err) {
        console.log("Geocoding Error:", err.message);
      }

      return {
        ...obj,
        owner: "69d7dfa3ad216cc619472b0f",
        geometry
      };
    })
  );

  await Listing.insertMany(updatedData);

  console.log("Data initialized");
};

initDB();