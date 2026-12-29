require("dotenv").config();
const mongoose = require("mongoose");
const Listing = require("../models/listing");
const User = require("../models/user");

const DEFAULT_ROOMS = [
  {
    type: "Standard Room",
    description: "Clean, comfortable room with queen bed, work desk, and essentials.",
    maxGuests: 2,
    pricePerNight: 2200,
    totalRooms: 4,
    amenities: ["Wi-Fi", "Air Conditioning", "TV"],
  },
  {
    type: "Deluxe Suite",
    description: "Spacious suite with lounge seating, balcony/view, and breakfast option.",
    maxGuests: 4,
    pricePerNight: 3600,
    totalRooms: 2,
    amenities: ["Wi-Fi", "Air Conditioning", "Balcony", "Breakfast"],
  },
];

function buildRooms(basePrice, category) {
  const tierA = Math.max(1200, Math.round(basePrice));
  const tierB = Math.round(basePrice * 1.45);
  const tierC = Math.round(basePrice * 1.9);

  const labelByCategory = {
    "Amazing pools": ["Poolside Room", "Private Plunge Suite", "Lagoon Villa"],
    Camping: ["Safari Tent", "Ridge Canvas Camp", "Family Glamping Dome"],
    Farms: ["Estate Cottage", "Planter's Suite", "Farmhouse Wing"],
    Boats: ["Lower Deck Cabin", "Upper Deck Suite", "Heritage Houseboat"],
    Domes: ["Geodesic Pod", "Skyline Dome", "Panorama Suite"],
    Castles: ["Heritage Chamber", "Royal Courtyard Suite", "Turret Residence"],
    Mountains: ["Valley View Room", "Timber Chalet", "Alpine Suite"],
  };

  const labels = labelByCategory[category] || ["Standard Room", "Deluxe Suite", "Executive Villa"];

  return [
    {
      type: labels[0],
      description: `Comfortable ${labels[0].toLowerCase()} for everyday stays.`,
      maxGuests: 2,
      pricePerNight: tierA,
      totalRooms: 4,
      amenities: ["Wi-Fi", "Air Conditioning", "TV"],
    },
    {
      type: labels[1],
      description: `Upgraded ${labels[1].toLowerCase()} with extra space and views.`,
      maxGuests: 4,
      pricePerNight: tierB,
      totalRooms: 2,
      amenities: ["Wi-Fi", "Air Conditioning", "Balcony", "Breakfast"],
    },
    {
      type: labels[2],
      description: `Large ${labels[2].toLowerCase()} suited for families or groups.`,
      maxGuests: 6,
      pricePerNight: tierC,
      totalRooms: 1,
      amenities: ["Wi-Fi", "Air Conditioning", "Lounge", "Breakfast"],
    },
  ];
}

// 5 real Indian listings per category (55 total) across all 11 enum categories in models/listing.js
const CATEGORY_SEEDS = [
  // Trending (5)
  {
    title: "Hampi Ruins — Evolve Back Kamalapura Stay",
    category: "Trending",
    location: "Hampi, Vijayanagara",
    country: "India",
    price: 9800,
    image: { url: "/images/districts/vijayanagara/hampi-ruins.jpg", filename: "hampi-ruins" },
    geometry: { type: "Point", coordinates: [76.46, 15.335] },
  },
  {
    title: "Mysuru Palace — Royal Orchid Metropole Stay",
    category: "Trending",
    location: "Mysuru",
    country: "India",
    price: 5400,
    image: { url: "/images/districts/mysuru/hero.jpg", filename: "mysuru-hero" },
    geometry: { type: "Point", coordinates: [76.6552, 12.3051] },
  },
  {
    title: "Pink City Heritage Haveli",
    category: "Trending",
    location: "Jaipur",
    country: "India",
    price: 4200,
    image: { url: "/images/cities/jaipur/hero.jpg", filename: "jaipur-hero" },
    geometry: { type: "Point", coordinates: [75.7873, 26.9124] },
  },
  {
    title: "Taj Precinct Courtyard Residency",
    category: "Trending",
    location: "Agra",
    country: "India",
    price: 3800,
    image: { url: "/images/cities/agra/taj-mahal.jpg", filename: "agra-taj" },
    geometry: { type: "Point", coordinates: [78.0421, 27.1751] },
  },
  {
    title: "Golden Temple Heritage Inn",
    category: "Trending",
    location: "Amritsar",
    country: "India",
    price: 3100,
    image: { url: "/images/cities/amritsar/golden-temple.jpg", filename: "amritsar-golden" },
    geometry: { type: "Point", coordinates: [74.8765, 31.62] },
  },

  // Rooms (5)
  {
    title: "MG Road Business Rooms — Taj MG Road Zone",
    category: "Rooms",
    location: "Bengaluru Urban",
    country: "India",
    price: 5200,
    image: { url: "/images/districts/bengaluru-urban/hero.jpg", filename: "blr-urban" },
    geometry: { type: "Point", coordinates: [77.6068, 12.9756] },
  },
  {
    title: "Udupi Temple Residency Rooms",
    category: "Rooms",
    location: "Udupi",
    country: "India",
    price: 2100,
    image: { url: "/images/districts/udupi/hero.jpg", filename: "udupi-hero" },
    geometry: { type: "Point", coordinates: [74.7421, 13.3409] },
  },
  {
    title: "Fort Kochi Courtyard Rooms",
    category: "Rooms",
    location: "Kochi",
    country: "India",
    price: 2600,
    image: { url: "/images/cities/kochi/fort-kochi.jpg", filename: "kochi-fort" },
    geometry: { type: "Point", coordinates: [76.2425, 9.9658] },
  },
  {
    title: "Dharwad Twin-City Comfort Rooms",
    category: "Rooms",
    location: "Dharwad",
    country: "India",
    price: 1950,
    image: { url: "/images/districts/dharwad/hero.jpg", filename: "dharwad-hero" },
    geometry: { type: "Point", coordinates: [75.0078, 15.4589] },
  },
  {
    title: "Mangaluru Coastal Transit Rooms",
    category: "Rooms",
    location: "Dakshina Kannada",
    country: "India",
    price: 2300,
    image: { url: "/images/districts/dakshina-kannada/hero.jpg", filename: "dk-hero" },
    geometry: { type: "Point", coordinates: [74.856, 12.9141] },
  },

  // Iconic cities (5)
  {
    title: "Marine Drive Skyline Residency",
    category: "Iconic cities",
    location: "Mumbai",
    country: "India",
    price: 6800,
    image: { url: "/images/cities/mumbai/marine-drive.jpg", filename: "mumbai-marine" },
    geometry: { type: "Point", coordinates: [72.8235, 18.944] },
  },
  {
    title: "India Gate Lutyens Suites",
    category: "Iconic cities",
    location: "New Delhi",
    country: "India",
    price: 6100,
    image: { url: "/images/cities/new-delhi/india-gate.jpg", filename: "delhi-gate" },
    geometry: { type: "Point", coordinates: [77.2295, 28.6129] },
  },
  {
    title: "Victoria Memorial Heritage House",
    category: "Iconic cities",
    location: "Kolkata",
    country: "India",
    price: 3900,
    image: { url: "/images/cities/kolkata/victoria-memorial.jpg", filename: "kolkata-vic" },
    geometry: { type: "Point", coordinates: [88.3426, 22.5448] },
  },
  {
    title: "Charminar Nizami Boutique Stay",
    category: "Iconic cities",
    location: "Hyderabad",
    country: "India",
    price: 3600,
    image: { url: "/images/cities/hyderabad/charminar.jpg", filename: "hyd-charminar" },
    geometry: { type: "Point", coordinates: [78.4747, 17.3616] },
  },
  {
    title: "Marina Coastline Suites",
    category: "Iconic cities",
    location: "Chennai",
    country: "India",
    price: 4100,
    image: { url: "/images/cities/chennai/marina-beach.jpg", filename: "chennai-marina" },
    geometry: { type: "Point", coordinates: [80.2785, 13.05] },
  },

  // Mountains (5)
  {
    title: "Madikeri Mist Hills — Vivanta Zone",
    category: "Mountains",
    location: "Kodagu",
    country: "India",
    price: 7600,
    image: { url: "/images/districts/kodagu/hero.jpg", filename: "kodagu-mnt" },
    geometry: { type: "Point", coordinates: [75.7382, 12.4244] },
  },
  {
    title: "Mullayanagiri Ridge Homestay",
    category: "Mountains",
    location: "Chikkamagaluru",
    country: "India",
    price: 4900,
    image: { url: "/images/districts/chikkamagaluru/hero.jpg", filename: "ckm-mnt" },
    geometry: { type: "Point", coordinates: [75.772, 13.3161] },
  },
  {
    title: "Solang Valley Pine Chalet",
    category: "Mountains",
    location: "Manali",
    country: "India",
    price: 4400,
    image: { url: "/images/cities/manali/solang-valley.jpg", filename: "manali-solang" },
    geometry: { type: "Point", coordinates: [77.157, 32.3165] },
  },
  {
    title: "Tawang Monastery Ridge Lodge",
    category: "Mountains",
    location: "Tawang",
    country: "India",
    price: 4100,
    image: { url: "/images/cities/tawang/tawang-monastery.jpg", filename: "tawang-mon" },
    geometry: { type: "Point", coordinates: [91.8686, 27.5861] },
  },
  {
    title: "Kedarnath Valley Base Retreat",
    category: "Mountains",
    location: "Kedarnath",
    country: "India",
    price: 3400,
    image: { url: "/images/cities/kedarnath/kedarnath-temple.jpg", filename: "kedarnath-temp" },
    geometry: { type: "Point", coordinates: [79.0669, 30.7352] },
  },

  // Castles (5)
  {
    title: "Chitradurga Fort Rampart Heritage Stay",
    category: "Castles",
    location: "Chitradurga",
    country: "India",
    price: 3700,
    image: { url: "/images/districts/chitradurga/hero.jpg", filename: "cta-fort" },
    geometry: { type: "Point", coordinates: [76.4003, 14.2226] },
  },
  {
    title: "Bidar Fort Deccan Suites",
    category: "Castles",
    location: "Bidar",
    country: "India",
    price: 3200,
    image: { url: "/images/districts/bidar/hero.jpg", filename: "bidar-fort" },
    geometry: { type: "Point", coordinates: [77.5199, 17.9104] },
  },
  {
    title: "Amber Fort Sandstone Haveli",
    category: "Castles",
    location: "Jaipur",
    country: "India",
    price: 7400,
    image: { url: "/images/cities/jaipur/amber-fort.jpg", filename: "jaipur-amber" },
    geometry: { type: "Point", coordinates: [75.8513, 26.9855] },
  },
  {
    title: "Golconda Bastion Heritage Villa",
    category: "Castles",
    location: "Hyderabad",
    country: "India",
    price: 5600,
    image: { url: "/images/cities/hyderabad/golconda-fort.jpg", filename: "hyd-golconda" },
    geometry: { type: "Point", coordinates: [78.4011, 17.3833] },
  },
  {
    title: "Sinhagad Crest Stone Retreat",
    category: "Castles",
    location: "Pune",
    country: "India",
    price: 4300,
    image: { url: "/images/cities/pune/sinhagad-fort.jpg", filename: "pune-sinhagad" },
    geometry: { type: "Point", coordinates: [73.7558, 18.3663] },
  },

  // Amazing pools (5)
  {
    title: "Kabini Backwaters Infinity Pool — The Serai Zone",
    category: "Amazing pools",
    location: "Mysuru",
    country: "India",
    price: 12500,
    image: { url: "/images/districts/mysuru/hero.jpg", filename: "kabini-pool" },
    geometry: { type: "Point", coordinates: [76.342, 11.936] },
  },
  {
    title: "Candolim Infinity Pool Villa",
    category: "Amazing pools",
    location: "Goa",
    country: "India",
    price: 8900,
    image: { url: "/images/cities/goa/baga-beach.jpg", filename: "goa-pool" },
    geometry: { type: "Point", coordinates: [73.763, 15.5189] },
  },
  {
    title: "Ulsoor Lakefront Pool Suites",
    category: "Amazing pools",
    location: "Bengaluru Urban",
    country: "India",
    price: 6700,
    image: { url: "/images/districts/bengaluru-urban/hero.jpg", filename: "blr-pool" },
    geometry: { type: "Point", coordinates: [77.62, 12.9817] },
  },
  {
    title: "Kankaria Courtyard Pool Lodge",
    category: "Amazing pools",
    location: "Ahmedabad",
    country: "India",
    price: 5100,
    image: { url: "/images/cities/ahmedabad/kankaria-lake.jpg", filename: "amd-pool" },
    geometry: { type: "Point", coordinates: [72.6013, 23.0063] },
  },
  {
    title: "Hussain Sagar Sunset Pool Club",
    category: "Amazing pools",
    location: "Hyderabad",
    country: "India",
    price: 6200,
    image: { url: "/images/cities/hyderabad/hussain-sagar-lake.jpg", filename: "hyd-pool" },
    geometry: { type: "Point", coordinates: [78.4738, 17.4239] },
  },

  // Camping (5)
  {
    title: "Dandeli Kali River Jungle Camp",
    category: "Camping",
    location: "Uttara Kannada",
    country: "India",
    price: 2600,
    image: { url: "/images/districts/uttara-kannada/dandeli-wildlife-sanctuary.jpg", filename: "uk-camp" },
    geometry: { type: "Point", coordinates: [74.6177, 15.2361] },
  },
  {
    title: "Hampi Boulder Eco Camp",
    category: "Camping",
    location: "Vijayanagara",
    country: "India",
    price: 2400,
    image: { url: "/images/districts/vijayanagara/hampi-ruins.jpg", filename: "hampi-camp" },
    geometry: { type: "Point", coordinates: [76.465, 15.33] },
  },
  {
    title: "Shillong Mist Canvas Camp",
    category: "Camping",
    location: "Meghalaya",
    country: "India",
    price: 2200,
    image: { url: "/images/cities/meghalaya/nohkalikai-falls.jpg", filename: "meg-camp" },
    geometry: { type: "Point", coordinates: [91.688, 25.272] },
  },
  {
    title: "Yadgir Granite Hill Camp",
    category: "Camping",
    location: "Yadgir",
    country: "India",
    price: 1800,
    image: { url: "/images/districts/yadgir/yadgir-fort.jpg", filename: "yadgir-camp" },
    geometry: { type: "Point", coordinates: [77.138, 16.77] },
  },
  {
    title: "Solang Ridge Starlight Camp",
    category: "Camping",
    location: "Manali",
    country: "India",
    price: 2800,
    image: { url: "/images/cities/manali/rohtang-pass.jpg", filename: "manali-camp" },
    geometry: { type: "Point", coordinates: [77.246, 32.372] },
  },

  // Farms (5)
  {
    title: "Kodagu Coffee Estate Homestay",
    category: "Farms",
    location: "Kodagu",
    country: "India",
    price: 4200,
    image: { url: "/images/districts/kodagu/hero.jpg", filename: "kodagu-farm" },
    geometry: { type: "Point", coordinates: [75.7382, 12.4244] },
  },
  {
    title: "Chikkamagaluru Arabica Planter Villa",
    category: "Farms",
    location: "Chikkamagaluru",
    country: "India",
    price: 4500,
    image: { url: "/images/districts/chikkamagaluru/hero.jpg", filename: "ckm-farm" },
    geometry: { type: "Point", coordinates: [75.772, 13.3161] },
  },
  {
    title: "Shivamogga Arecanut Orchard Stay",
    category: "Farms",
    location: "Shivamogga",
    country: "India",
    price: 2900,
    image: { url: "/images/districts/shivamogga/hero.jpg", filename: "smg-farm" },
    geometry: { type: "Point", coordinates: [75.5681, 13.9299] },
  },
  {
    title: "Bengaluru Rural Vineyard Farmstead",
    category: "Farms",
    location: "Bengaluru Rural",
    country: "India",
    price: 3800,
    image: { url: "/images/districts/bengaluru-rural/hero.jpg", filename: "blr-rural-farm" },
    geometry: { type: "Point", coordinates: [77.717, 13.2257] },
  },
  {
    title: "Sahyadri Agro Heritage Cottage",
    category: "Farms",
    location: "Pune",
    country: "India",
    price: 3300,
    image: { url: "/images/cities/pune/aga-khan-palace.jpg", filename: "pune-farm" },
    geometry: { type: "Point", coordinates: [73.901, 18.552] },
  },

  // Arctic (5)
  {
    title: "Gulmarg Frost Ridge Lodge",
    category: "Arctic",
    location: "Kashmir",
    country: "India",
    price: 6400,
    image: { url: "/images/cities/kashmir/gulmarg.jpg", filename: "kashmir-gulmarg" },
    geometry: { type: "Point", coordinates: [74.3805, 34.0484] },
  },
  {
    title: "Pahalgam Snowline Cabin",
    category: "Arctic",
    location: "Kashmir",
    country: "India",
    price: 5800,
    image: { url: "/images/cities/kashmir/pahalgam.jpg", filename: "kashmir-pahalgam" },
    geometry: { type: "Point", coordinates: [75.315, 34.0161] },
  },
  {
    title: "Sela Pass High-Altitude Shelter",
    category: "Arctic",
    location: "Tawang",
    country: "India",
    price: 4700,
    image: { url: "/images/cities/tawang/sela-pass.jpg", filename: "tawang-sela" },
    geometry: { type: "Point", coordinates: [92.099, 27.508] },
  },
  {
    title: "Rohtang Glacier View Chalet",
    category: "Arctic",
    location: "Manali",
    country: "India",
    price: 5300,
    image: { url: "/images/cities/manali/rohtang-pass.jpg", filename: "manali-rohtang" },
    geometry: { type: "Point", coordinates: [77.246, 32.372] },
  },
  {
    title: "Madhuri Lake Alpine Retreat",
    category: "Arctic",
    location: "Tawang",
    country: "India",
    price: 4900,
    image: { url: "/images/cities/tawang/madhuri-lake.jpg", filename: "tawang-lake" },
    geometry: { type: "Point", coordinates: [91.836, 27.717] },
  },

  // Boats (5)
  {
    title: "Dal Lake Heritage Shikara Houseboat",
    category: "Boats",
    location: "Kashmir",
    country: "India",
    price: 5900,
    image: { url: "/images/cities/kashmir/dal-lake.jpg", filename: "kashmir-dal" },
    geometry: { type: "Point", coordinates: [74.865, 34.112] },
  },
  {
    title: "Malabar Backwater Kettuvallam",
    category: "Boats",
    location: "Kochi",
    country: "India",
    price: 6300,
    image: { url: "/images/cities/kochi/marine-drive.jpg", filename: "kochi-boat" },
    geometry: { type: "Point", coordinates: [76.275, 9.982] },
  },
  {
    title: "Malpe Island Ferry Deck Stay",
    category: "Boats",
    location: "Udupi",
    country: "India",
    price: 3600,
    image: { url: "/images/districts/udupi/malpe-beach.jpg", filename: "udupi-malpe" },
    geometry: { type: "Point", coordinates: [74.702, 13.35] },
  },
  {
    title: "Gokarna Estuary Floating Cabin",
    category: "Boats",
    location: "Uttara Kannada",
    country: "India",
    price: 4100,
    image: { url: "/images/districts/uttara-kannada/om-beach-gokarna.jpg", filename: "uk-boat" },
    geometry: { type: "Point", coordinates: [74.318, 14.547] },
  },
  {
    title: "Tungabhadra Coracle River Lodge",
    category: "Boats",
    location: "Vijayanagara",
    country: "India",
    price: 3900,
    image: { url: "/images/districts/vijayanagara/tungabhadra-dam.jpg", filename: "vij-boat" },
    geometry: { type: "Point", coordinates: [76.336, 15.268] },
  },

  // Domes (5)
  {
    title: "Gol Gumbaz Acoustic Dome Courtyard",
    category: "Domes",
    location: "Vijayapura",
    country: "India",
    price: 3400,
    image: { url: "/images/districts/vijayapura/gol-gumbaz.jpg", filename: "vbp-dome" },
    geometry: { type: "Point", coordinates: [75.736, 16.83] },
  },
  {
    title: "Sahyadri Stargazer Geodesic Dome",
    category: "Domes",
    location: "Pune",
    country: "India",
    price: 4800,
    image: { url: "/images/cities/pune/hero.jpg", filename: "pune-dome" },
    geometry: { type: "Point", coordinates: [73.8567, 18.5204] },
  },
  {
    title: "Ibrahim Rauza Heritage Dome Stay",
    category: "Domes",
    location: "Vijayapura",
    country: "India",
    price: 3200,
    image: { url: "/images/districts/vijayapura/ibrahim-rauza.jpg", filename: "vbp-rauza" },
    geometry: { type: "Point", coordinates: [75.726, 16.824] },
  },
  {
    title: "Hampi Sky Dome Eco Retreat",
    category: "Domes",
    location: "Vijayanagara",
    country: "India",
    price: 4600,
    image: { url: "/images/districts/vijayanagara/vittala-temple-stone-chariot.jpg", filename: "hampi-dome" },
    geometry: { type: "Point", coordinates: [76.476, 15.338] },
  },
  {
    title: "Western Ghats Mist Glass Dome",
    category: "Domes",
    location: "Kodagu",
    country: "India",
    price: 5700,
    image: { url: "/images/districts/kodagu/hero.jpg", filename: "kodagu-dome" },
    geometry: { type: "Point", coordinates: [75.74, 12.42] },
  },
];

async function main() {
  const dbUrl = process.env.ATLASDB_URL || process.env.MONGO_URL;
  if (!dbUrl) {
    throw new Error("Missing ATLASDB_URL or MONGO_URL in .env");
  }

  await mongoose.connect(dbUrl);
  const owner = await User.findOne();

  const countsByCategory = {};

  for (const seed of CATEGORY_SEEDS) {
    countsByCategory[seed.category] = (countsByCategory[seed.category] || 0) + 1;
    const rooms = buildRooms(seed.price, seed.category);

    await Listing.findOneAndUpdate(
      { title: seed.title },
      {
        $setOnInsert: {
          ...seed,
          description: `Curated ${seed.category} stay near ${seed.location} on Travel Host with multi-tier room availability.`,
          owner: owner ? owner._id : undefined,
        },
        $set: { rooms },
      },
      { upsert: true, new: true }
    );
  }

  // Backfill any older listings that still lack rooms or owner
  await Listing.updateMany(
    { $or: [{ rooms: { $exists: false } }, { rooms: { $size: 0 } }] },
    { $set: { rooms: DEFAULT_ROOMS } }
  );
  if (owner) {
    await Listing.updateMany(
      { $or: [{ owner: { $exists: false } }, { owner: null }] },
      { $set: { owner: owner._id } }
    );
  }

  console.log(`Seeded ${CATEGORY_SEEDS.length} listings across all 11 categories:`);
  Object.entries(countsByCategory).forEach(([cat, n]) => console.log(`  - ${cat}: ${n}`));

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});