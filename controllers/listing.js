const Listing = require("../models/listing.js");

module.exports.index = async(req,res) => {
  const allListings = await Listing.find({});
  res.render("listings/index",{allListings});
}

module.exports.renderNewForm =  (req,res)=>{
  res.render("listings/new.ejs")
}

module.exports.showListing = async (req, res) => {
  let {id} = req.params;
  const listing = await Listing.findById(id)
  .populate({path: "reviews",
     populate: {path: "author"}})
  .populate("owner");
  if(!listing){
    req.flash("error", "Cannot find that listing!");
    return res.redirect("/listings");
  }
  res.render("listings/show",{listing});
}

module.exports.createListing = async(req,res) =>{
    if (typeof req.body.listing.image === "string") {
        req.body.listing.image = {
            url: req.body.listing.image,
            filename: "listingimage"
        };
    }
  const newListing = new Listing(req.body.listing);
  newListing.owner = req.user._id;  
  await newListing.save();
  req.flash("success", "Successfully created a new listing!");
  res.redirect("/listings");
}   

module.exports.renderEditForm = async (req, res) => {
  let {id} = req.params;
  const listing = await Listing.findById(id);
  if(!listing){
    req.flash("error", "Cannot find that listing!");
    return res.redirect("/listings");
  }
  res.render("listings/edit",{listing});
}

module.exports.updateListing = async (req, res) => {
  let {id} = req.params;
  await Listing.findByIdAndUpdate(id, {...req.body.listing});
  req.flash("success", "Successfully updated the listing!");
  res.redirect(`/listings/${id}`);
}

module.exports.destroyListing = async (req, res) => {
  let {id} = req.params;
  await Listing.findByIdAndDelete(id);
  req.flash("success", "Successfully deleted the listing!");
  res.redirect("/listings");
}