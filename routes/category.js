const express = require("express");
const router = express.Router();
const Listing = require("../models/listing");
const { CATEGORY_META, findCategoryBySlug, getCategorySlug } = require("../utils/categoryData");

router.get("/categories", (req, res) => {
  const first = CATEGORY_META[0];
  res.redirect(`/categories/${first.slug}`);
});

router.get("/categories/:slug", async (req, res) => {
  const categoryMeta = findCategoryBySlug(req.params.slug);
  if (!categoryMeta) {
    req.flash("error", "Category not found.");
    return res.redirect("/listings");
  }

  const listings = await Listing.find({ category: categoryMeta.name }).populate("owner");

  res.render("categories/show.ejs", {
    categoryMeta,
    categories: CATEGORY_META,
    getCategorySlug,
    listings,
  });
});

module.exports = router;