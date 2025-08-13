const Listing = require('../models/listing');
const Review = require('../models/review');

// for create review route
module.exports.createReview = async (req, res) => {
        let listing = await Listing.findById(req.params.id);
        let newReview = new Review(req.body.review);
        newReview.author = req.user._id;
        console.log(newReview);
        listing.reviews.push(newReview);

        await newReview.save();
        await listing.save();
        req.flash("success", "New Review Created!");
        res.redirect(`/listings/${listing._id}`);
    }

// for delete review route
module.exports.destroyReview = async (req, res) => {
    const { id, reviewId } = req.params;

    // Remove the review reference from listing
    await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });

    // Delete the review from the Review collection
    await Review.findByIdAndDelete(reviewId);

    console.log("❌ Review deleted");
    req.flash("success","Review Deleted!")
    res.redirect(`/listings/${id}`);
  }