const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Review = require("./review.js");

const roomSchema = new Schema(
    {
        type: {
            type: String,
            required: true,
            trim: true, // e.g. "Standard Room", "Deluxe Suite", "Family Villa"
        },
        description: {
            type: String,
            default: "",
        },
        maxGuests: {
            type: Number,
            default: 2,
            min: 1,
        },
        pricePerNight: {
            type: Number,
            required: true,
            min: 0,
        },
        totalRooms: {
            type: Number,
            default: 2,
            min: 1,
        },
        amenities: {
            type: [String],
            default: ["Wi-Fi", "Air Conditioning"],
        },
    },
    { _id: true }
);

const listingSchema = new Schema({
    title: {
        type: String,
        required: true,
    },
    description: String,
    image: {
        url: String,
        filename: String,
    },
    price: Number,
    rooms: {
        type: [roomSchema],
        default: [],
    },
    maxGuests: {
        type: Number,
        default: 4,
    },
    checkInTime: {
        type: String,
        default: "12:00 PM",
    },
    checkOutTime: {
        type: String,
        default: "11:00 AM",
    },
    location: String,
    country: String,
    category: {
        type: String,
        enum: [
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
        ],
        default: "Trending",
    },
    reviews: [
        {
            type: Schema.Types.ObjectId,
            ref: "Review",
        },
    ],
    owner: {
        type: Schema.Types.ObjectId,
        ref: "User",
    },
    geometry: {
        type: {
            type: String,
            enum: ["Point"],
            required: true,
        },
        coordinates: {
            type: [Number],
            required: true,
        },
    },
});

listingSchema.post("findOneAndDelete", async (listing) => {
    if (listing) {
        await Review.deleteMany({ _id: { $in: listing.reviews } });
    }
});

const Listing = mongoose.model("Listing", listingSchema);
module.exports = Listing;