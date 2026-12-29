const CATEGORY_META = [
  {
    name: "Trending",
    slug: "trending",
    tagline: "Most-booked Indian heritage hubs and iconic landmarks.",
    highlights: "Ideal for first-time visitors, palace architecture, and food walks.",
    bestSeason: "October to March",
  },
  {
    name: "Rooms",
    slug: "rooms",
    tagline: "Comfortable city rooms, business stays, and temple-town residencies.",
    highlights: "Easy transit access, reliable Wi-Fi, and short-stay value.",
    bestSeason: "Year-round",
  },
  {
    name: "Iconic cities",
    slug: "iconic-cities",
    tagline: "Major metros and historic capitals across India.",
    highlights: "Promenades, museums, cafes, and neighborhood dining.",
    bestSeason: "November to February",
  },
  {
    name: "Mountains",
    slug: "mountains",
    tagline: "Western Ghats estates and Himalayan hill stations.",
    highlights: "Misty viewpoints, coffee trails, and cool ridge weather.",
    bestSeason: "March to June & September to November",
  },
  {
    name: "Castles",
    slug: "castles",
    tagline: "Hilltop forts, Deccan citadels, and royal havelis.",
    highlights: "Stone ramparts, courtyard architecture, and sunset views.",
    bestSeason: "October to February",
  },
  {
    name: "Amazing pools",
    slug: "amazing-pools",
    tagline: "Backwater resorts, coastal villas, and lakefront pool stays.",
    highlights: "Infinity decks, private plunge options, and resort dining.",
    bestSeason: "November to March",
  },
  {
    name: "Camping",
    slug: "camping",
    tagline: "Jungle camps, boulder sites, and river-edge tents.",
    highlights: "Guided nature walks, bonfires, and starlit nights.",
    bestSeason: "October to February",
  },
  {
    name: "Farms",
    slug: "farms",
    tagline: "Coffee plantations, arecanut orchards, and rural homestays.",
    highlights: "Estate tours, local meals, and quiet countryside mornings.",
    bestSeason: "July to February",
  },
  {
    name: "Arctic",
    slug: "arctic",
    tagline: "High-altitude passes, snow valleys, and frost-belt lodges.",
    highlights: "Alpine scenery, thermal comfort, and scenic mountain drives.",
    bestSeason: "December to March (or May–June for passes)",
  },
  {
    name: "Boats",
    slug: "boats",
    tagline: "Houseboats, backwater cruisers, and ferry-linked stays.",
    highlights: "Waterfront sunrises, local boat rides, and calm lagoons.",
    bestSeason: "October to March",
  },
  {
    name: "Domes",
    slug: "domes",
    tagline: "Geodesic pods, acoustic halls, and sky-view stays.",
    highlights: "Distinctive silhouettes, stargazing decks, and heritage domes.",
    bestSeason: "October to March",
  },
];

function findCategoryBySlug(slug) {
  const normalized = String(slug || "").trim().toLowerCase();
  return CATEGORY_META.find((c) => c.slug === normalized) || null;
}

function getCategorySlug(name) {
  const match = CATEGORY_META.find((c) => c.name === name);
  return match
    ? match.slug
    : encodeURIComponent(String(name || "").toLowerCase().replace(/\s+/g, "-"));
}

module.exports = { CATEGORY_META, findCategoryBySlug, getCategorySlug };