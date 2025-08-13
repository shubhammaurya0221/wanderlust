const Listing = require("../models/listing");

// for Index route
module.exports.index = async (req, res) => {
  const allListings = await Listing.find({}); // all data coming from DB
  res.render("listings/index", { allListings }); // ✅ Correct way
};

// for new route
module.exports.renderNewForm = (req, res) => {
  res.render("listings/new");
};

// for create route
module.exports.createListing = async (req, res, next) => {
  let url = req.file.path;
  let filename = req.file.filename;

  const newListing = new Listing(req.body.listing);
  newListing.owner = req.user._id;
  newListing.image = { url, filename };
  await newListing.save();
  req.flash("success", "New Listing created!");
  res.redirect("/listings");
};

// for show route
module.exports.showListing = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id)
    .populate({
      path: "reviews",
      populate: {
        path: "author",
      },
    })
    .populate("owner");
  if (!listing) {
    req.flash("error", "You requested listing does not exist!");
    return res.redirect("/listings"); // Add 'return' here!
  }
  console.log(listing);
  res.render("listings/show", { listing });
};

// edit route
module.exports.renderEditForm = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        res.redirect("/listings");
    }

    let originalImageUrl = listing.image.url;
    originalImageUrl = originalImageUrl.replace("/upload", "/upload/w_250");
    res.render("listings/edit.ejs", { listing , originalImageUrl });
};

// for update route
module.exports.updateListing = async (req, res) => {
  let { id } = req.params;
  let listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });

  if (typeof req.file !=='undefined') {
    let url = req.file.path;
    let filename = req.file.filename;
    listing.image = { url, filename };
    await listing.save();
  }

  req.flash("success", "Listing Updated !");
  res.redirect(`/listings/${id}`); // ✅ Redirects to show page
};

// for delete route
module.exports.destroyListing = async (req, res) => {
  let { id } = req.params;
  let deletedListing = await Listing.findByIdAndDelete(id);
  //   console.log(deletedListing);
  req.flash("success", "Listing Deleted!");
  res.redirect("/listings");
};
