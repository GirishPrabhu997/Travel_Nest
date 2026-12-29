const crypto = require("crypto");
const express = require("express");
const router = express.Router({ mergeParams: true });

const Listing = require("../models/listing");
const Booking = require("../models/booking");

function parseStayDates(checkInStr, checkOutStr) {
    const checkIn = new Date(checkInStr);
    const checkOut = new Date(checkOutStr);
    if (Number.isNaN(checkIn.getTime()) || Number.isNaN(checkOut.getTime())) {
        return { error: "Please select valid check-in and check-out dates." };
    }
    const msPerDay = 1000 * 60 * 60 * 24;
    const nights = Math.round((checkOut - checkIn) / msPerDay);
    if (nights < 1) {
        return { error: "Check-out must be at least 1 day after check-in." };
    }
    return { checkIn, checkOut, nights };
}

function generateReferenceCode() {
    const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
    return `TN-${suffix}`;
}

async function getAvailableRoomsCount(listing, roomId, checkIn, checkOut) {
    const roomDoc = roomId ? listing.rooms.id(roomId) : null;
    const totalRooms = roomDoc ? roomDoc.totalRooms : 3;
    const roomType = roomDoc ? roomDoc.type : "Standard Stay";
    const pricePerNight = roomDoc ? roomDoc.pricePerNight : listing.price || 1500;
    const maxGuests = roomDoc ? roomDoc.maxGuests : listing.maxGuests || 2;

    const overlapQuery = {
        listing: listing._id,
        status: "confirmed",
        checkIn: { $lt: checkOut },
        checkOut: { $gt: checkIn },
    };
    if (roomDoc) {
        overlapQuery.roomId = roomDoc._id;
    } else {
        overlapQuery.roomType = roomType;
    }

    const overlapping = await Booking.find(overlapQuery).select("roomsBooked");
    const bookedRooms = overlapping.reduce((sum, b) => sum + (b.roomsBooked || 1), 0);
    const availableRooms = Math.max(0, totalRooms - bookedRooms);

    return { roomDoc, roomType, pricePerNight, maxGuests, totalRooms, availableRooms };
}

// GET /bookings — My Bookings dashboard
router.get("/bookings", async (req, res) => {
    const filter = {};
    if (req.user) {
        filter.user = req.user._id;
    }
    const bookings = await Booking.find(filter)
        .populate("listing")
        .sort({ createdAt: -1 });
    res.render("bookings/index", { bookings });
});

// POST /listings/:id/bookings — Reserve rooms & go to checkout
router.post("/listings/:id/bookings", async (req, res) => {
    const listing = await Listing.findById(req.params.id);
    if (!listing) {
        req.flash("error", "Listing not found.");
        return res.redirect("/listings");
    }

    const { checkIn: checkInStr, checkOut: checkOutStr, guests, roomsBooked, roomId, guestName, guestPhone } = req.body;
    const dateResult = parseStayDates(checkInStr, checkOutStr);
    if (dateResult.error) {
        req.flash("error", dateResult.error);
        return res.redirect(`/listings/${listing._id}`);
    }

    const { checkIn, checkOut, nights } = dateResult;
    const requestedRooms = Math.max(1, parseInt(roomsBooked, 10) || 1);
    const guestCount = Math.max(1, parseInt(guests, 10) || 1);

    const roomInfo = await getAvailableRoomsCount(listing, roomId, checkIn, checkOut);
    if (requestedRooms > roomInfo.availableRooms) {
        req.flash(
            "error",
            `Only ${roomInfo.availableRooms} ${roomInfo.roomType} room(s) available for those dates.`
        );
        return res.redirect(`/listings/${listing._id}`);
    }

    const subtotal = roomInfo.pricePerNight * requestedRooms * nights;
    const taxesAndFees = Math.round(subtotal * 0.12);
    const totalAmount = subtotal + taxesAndFees;

    const booking = await Booking.create({
        referenceCode: generateReferenceCode(),
        listing: listing._id,
        user: req.user ? req.user._id : undefined,
        roomId: roomInfo.roomDoc ? roomInfo.roomDoc._id : undefined,
        roomType: roomInfo.roomType,
        roomsBooked: requestedRooms,
        guests: guestCount,
        checkIn,
        checkOut,
        nights,
        pricePerNight: roomInfo.pricePerNight,
        subtotal,
        taxesAndFees,
        totalAmount,
        guestName: guestName || (req.user && req.user.username) || "Guest",
        guestPhone: guestPhone || "",
        paymentStatus: "pending",
        status: "confirmed",
    });

    res.redirect(`/bookings/${booking._id}/checkout`);
});

// GET /bookings/:id/checkout — Payment & price summary screen
router.get("/bookings/:id/checkout", async (req, res) => {
    const booking = await Booking.findById(req.params.id).populate("listing");
    if (!booking) {
        req.flash("error", "Booking not found.");
        return res.redirect("/bookings");
    }
    res.render("bookings/checkout", { booking });
});

// POST /bookings/:id/pay — Complete demo payment
router.post("/bookings/:id/pay", async (req, res) => {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
        req.flash("error", "Booking not found.");
        return res.redirect("/bookings");
    }
    if (booking.status === "cancelled") {
        req.flash("error", "Cancelled bookings cannot be paid.");
        return res.redirect(`/bookings/${booking._id}/checkout`);
    }

    const allowedMethods = ["upi", "demo_card", "pay_at_property"];
    const paymentMethod = allowedMethods.includes(req.body.paymentMethod)
        ? req.body.paymentMethod
        : "upi";

    booking.paymentMethod = paymentMethod;
    booking.paymentStatus = paymentMethod === "pay_at_property" ? "pending" : "paid";
    await booking.save();

    req.flash("success", `Payment recorded for booking ${booking.referenceCode}.`);
    res.redirect(`/bookings/${booking._id}/checkout`);
});

// POST /bookings/:id/cancel — Cancel reservation & release room availability
router.post("/bookings/:id/cancel", async (req, res) => {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
        req.flash("error", "Booking not found.");
        return res.redirect("/bookings");
    }

    booking.status = "cancelled";
    booking.cancelledAt = new Date();
    if (booking.paymentStatus === "paid") {
        booking.paymentStatus = "refunded";
    }
    await booking.save();

    req.flash("success", `Booking ${booking.referenceCode} has been cancelled.`);
    res.redirect("/bookings");
});

module.exports = router;