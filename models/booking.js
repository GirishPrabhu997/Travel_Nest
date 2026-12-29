const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const bookingSchema = new Schema(
    {
        referenceCode: {
            type: String,
            required: true,
            unique: true,
            trim: true, // e.g. "TN-8F3A12"
        },
        listing: {
            type: Schema.Types.ObjectId,
            ref: "Listing",
            required: true,
        },
        user: {
            type: Schema.Types.ObjectId,
            ref: "User",
        },
        roomId: {
            type: Schema.Types.ObjectId, // matches listing.rooms[i]._id when a room tier is chosen
        },
        roomType: {
            type: String,
            required: true,
            trim: true, // e.g. "Deluxe Suite" or "Standard Stay"
        },
        roomsBooked: {
            type: Number,
            required: true,
            min: 1,
            default: 1,
        },
        guests: {
            type: Number,
            required: true,
            min: 1,
            default: 2,
        },
        checkIn: {
            type: Date,
            required: true,
        },
        checkOut: {
            type: Date,
            required: true,
        },
        nights: {
            type: Number,
            required: true,
            min: 1,
        },
        pricePerNight: {
            type: Number,
            required: true,
            min: 0,
        },
        subtotal: {
            type: Number,
            required: true,
            min: 0,
        },
        taxesAndFees: {
            type: Number,
            required: true,
            min: 0,
            default: 0,
        },
        totalAmount: {
            type: Number,
            required: true,
            min: 0,
        },
        guestName: {
            type: String,
            trim: true,
        },
        guestPhone: {
            type: String,
            trim: true,
        },
        paymentMethod: {
            type: String,
            enum: ["demo_card", "upi", "pay_at_property"],
            default: "upi",
        },
        paymentStatus: {
            type: String,
            enum: ["pending", "paid", "refunded"],
            default: "pending",
        },
        status: {
            type: String,
            enum: ["confirmed", "cancelled"],
            default: "confirmed",
        },
        cancelledAt: {
            type: Date,
        },
    },
    { timestamps: true }
);

bookingSchema.index({ listing: 1, checkIn: 1, checkOut: 1, status: 1 });

const Booking = mongoose.model("Booking", bookingSchema);
module.exports = Booking;