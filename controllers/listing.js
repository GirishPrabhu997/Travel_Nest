const Listing = require("../models/listing.js");
const axios = require("axios");
const {
  karnatakaDistricts,
  famousIndianCities,
} = require("../utils/karnatakaData.js");

const ALLOWED_CATEGORIES = [
  "Trending",
  "Rooms",
  "Iconic cities",
  "Mountains",
  "Castles",
  "Amazing pools",
  "Camping",
  "Farms",
  "Arctic",
  "Boats",
  "Domes",
];

module.exports.index = async (req, res) => {
  const { category, q } = req.query;
  const filter = {};

  if (category && ALLOWED_CATEGORIES.includes(category)) {
    filter.category = category;
  }

  if (q && q.trim()) {
    const trimmed = q.trim();
    filter.$or = [
      { title: { $regex: trimmed, $options: "i" } },
      { location: { $regex: trimmed, $options: "i" } },
      { country: { $regex: trimmed, $options: "i" } },
      { category: { $regex: trimmed, $options: "i" } },
    ];
  }

  const allListings = await Listing.find(filter);

  res.render("listings/index.ejs", {
    allListings,
    karnatakaDistricts,
    famousIndianCities,
    searchQuery: q ? q.trim() : "",
    activeCategory: filter.category || "",
    categories: ALLOWED_CATEGORIES,
  });
};

module.exports.renderNewForm = (req, res) => {
  res.render("listings/new.ejs");
};

module.exports.showListing = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id)
    .populate({ path: "reviews", populate: { path: "author" } })
    .populate("owner");
  if (!listing) {
    req.flash("error", "Cannot find that listing!");
    return res.redirect("/listings");
  }
  res.render("listings/show", { listing });
};

module.exports.createListing = async (req, res) => {
  if (!req.file) {
    req.flash("error", "Image upload failed. Please try again.");
    return res.redirect("/listings/new");
  }

  let url = req.file.path;
  let filename = req.file.filename;
  let location = req.body.listing.location;
  const newListing = new Listing(req.body.listing);

  const response = await axios.get(
    `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(location)}`,
    {
      headers: {
        "User-Agent": "TravelNestApp",
      },
    }
  );

  const data = response.data;
  if (data.length > 0) {
    newListing.geometry = {
      type: "Point",
      coordinates: [parseFloat(data[0].lon), parseFloat(data[0].lat)],
    };
  }

  newListing.owner = req.user._id;
  newListing.image = { url, filename };
  await newListing.save();
  req.flash("success", "Successfully created a new listing!");
  res.redirect("/listings");
};

module.exports.renderEditForm = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
  if (!listing) {
    req.flash("error", "Cannot find that listing!");
    return res.redirect("/listings");
  }

  let originalImageUrl = "";
  if (listing.image && listing.image.url) {
    originalImageUrl = listing.image.url.replace("/upload", "/upload/w_250");
  }

  res.render("listings/edit", { listing, originalImageUrl });
};

module.exports.updateListing = async (req, res) => {
  let { id } = req.params;

  let listing = await Listing.findByIdAndUpdate(
    id,
    { ...req.body.listing },
    { new: true }
  );

  if (typeof req.file !== "undefined") {
    let url = req.file.path;
    let filename = req.file.filename;
    listing.image = { url, filename };
    await listing.save();
  }

  req.flash("success", "Successfully updated the listing!");
  res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req, res) => {
  let { id } = req.params;
  await Listing.findByIdAndDelete(id);
  req.flash("success", "Successfully deleted the listing!");
  res.redirect("/listings");
};