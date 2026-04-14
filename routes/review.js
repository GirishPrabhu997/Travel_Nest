const express = require("express");
const router = express.Router({mergeParams: true});
const wrapAsync = require("../utils/wrapAsync.js")
const Reveiw = require("../models/review.js");
const Listing = require("../models/listing.js");
const mongoose = require("mongoose");
const {validateReview, isLoggedIn , isReviewAuthor} = require("../middleware.js");



//post review route
router.post("/",
  isLoggedIn,
  validateReview,
   wrapAsync(async (req, res) => {
  let listing = await Listing.findById(req.params.id);
  let newReview = new Reveiw(req.body.review);
  newReview.author = req.user._id;
  listing.reviews.push(newReview);
  await newReview.save();
  await listing.save();
  req.flash("success", "Successfully created a new review!");
  res.redirect(`/listings/${listing._id}`);
}));

//delete review
router.delete("/:reviewId",
  isLoggedIn,
  isReviewAuthor,
  wrapAsync(async (req, res) => {
  let { id, reviewId } = req.params;
  await Listing.findByIdAndUpdate(id, { $pull: { reviews:new mongoose.Types.ObjectId(reviewId) } });
  await Reveiw.findByIdAndDelete(reviewId);
  req.flash("success", "Successfully deleted the review!");
  res.redirect(`/listings/${id}`);
}));

module.exports = router;