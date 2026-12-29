if (process.env.NODE_ENV !== "production") {
  require("dotenv").config();
}

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError.js");
const { karnatakaDistricts = {} } = require("./utils/karnatakaData.js");
const listingRouter = require("./routes/listing.js");
const reviewsRouter = require("./routes/review.js");
const userRoutes = require("./routes/user.js");
const bookingRoutes = require("./routes/bookings");
const categoryRoutes = require("./routes/category");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const flash = require("connect-flash");
const User = require("./models/user.js");
const passport = require("passport");
const LocalStrategy = require("passport-local");

// const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";
const dbUrl = process.env.ATLASDB_URL;

main()
  .then(() => {
    console.log("Connected to MongoDB");
  })
  .catch((err) => {
    console.log("Error connecting to MongoDB:", err);
  });

async function main() {
  await mongoose.connect(dbUrl);
}

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.engine("ejs", ejsMate);
app.use(express.static(path.join(__dirname, "/public")));

const store = MongoStore.create({
  mongoUrl: dbUrl,
  crypto: {
    secret: process.env.SECRET,
  },
  touchAfter: 24 * 60 * 60,
});

const sessionOptions = {
  store,
  secret: process.env.SECRET,
  resave: false,
  saveUninitialized: true,
  cookie: {
    httpOnly: true,
    expires: Date.now() + 1000 * 60 * 60 * 24 * 7, // 1 week
    maxAge: 1000 * 60 * 60 * 24 * 7,
  },
};

app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// Must run AFTER session(), flash(), and passport.session(), and BEFORE all route routers
app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.currUser = req.user || null;
  next();
});

app.use("/", categoryRoutes);
app.use("/", bookingRoutes);
app.use("/listings", listingRouter);
app.use("/listings/:id/reviews", reviewsRouter);
app.use("/", userRoutes);

app.get("/", (req, res) => {
  res.redirect("/listings");
});

// Dedicated Karnataka District Page (e.g., /districts/Udupi)
app.get("/districts/:name", (req, res) => {
  const districtsObj = karnatakaDistricts && typeof karnatakaDistricts === "object" ? karnatakaDistricts : {};
  const inputName = (req.params.name || "").toLowerCase();
  const matchedKey = Object.keys(districtsObj).find(
    (k) => k.toLowerCase() === inputName
  );

  if (!matchedKey || !districtsObj[matchedKey]) {
    req.flash("error", "District not found.");
    return res.redirect("/listings");
  }

  res.render("districts/show.ejs", {
    districtName: matchedKey,
    district: districtsObj[matchedKey],
  });
});

// Single Unified Search Handler
app.get("/search", (req, res) => {
  const q = (req.query.q || "").trim();
  if (!q) return res.redirect("/listings");

  const districtsObj = karnatakaDistricts && typeof karnatakaDistricts === "object" ? karnatakaDistricts : {};
  const lower = q.toLowerCase();
  const matchedDistrict = Object.keys(districtsObj).find((name) => {
    const d = districtsObj[name];
    if (!d || typeof d !== "object") return false;
    return (
      name.toLowerCase().includes(lower) ||
      (d.speciality || "").toLowerCase().includes(lower) ||
      (Array.isArray(d.foods) ? d.foods : []).some((f) =>
        String(f).toLowerCase().includes(lower)
      ) ||
      (Array.isArray(d.places) ? d.places : []).some((p) =>
        (typeof p === "string" ? p : p?.name || "").toLowerCase().includes(lower)
      )
    );
  });

  if (matchedDistrict) {
    return res.redirect(`/districts/${encodeURIComponent(matchedDistrict)}`);
  }

  return res.redirect(`/listings?q=${encodeURIComponent(q)}`);
});

app.use((req, res, next) => {
  next(new ExpressError(404, "Page Not Found!"));
});

app.use((err, req, res, next) => {
  let { statusCode = 500, message = "Something went wrong!" } = err;
  res.status(statusCode).render("listings/Error", { message });
});

app.listen(8080, () => {
  console.log("Server is running on port 8080");
});