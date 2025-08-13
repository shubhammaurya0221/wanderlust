// requiring main things
const Listing = require("./models/listing.js");
const ExpressError = require("./utils/ExpressError.js");
const { listingSchema, reviewSchema } = require("./schema.js");
const Review = require("./models/review.js");

// middleware to check user is login or not before 'add listing'
module.exports.isLoggedIn = (req, res, next)=>{
    if(!req.isAuthenticated()){
    req.session.redirectUrl = req.originalUrl;
    req.flash("error","You must be Logged In to create Listing");
    return res.redirect("/login");
  }
  next();
}

// middleware to store redirectUrl
module.exports.saveRedirectUrl = (req, res, next)=>{
    if(req.session.redirectUrl){
        res.locals.redirectUrl = req.session.redirectUrl;
    }
    next();
}

// middleware to check current user is an owner of listing or not for 'edit and delete'
module.exports.isOwner = async (req, res, next) => {
    let { id } = req.params;
    let listing = await Listing.findById(id);
    if (!listing.owner._id.equals(res.locals.currUser._id)) {
        req.flash("error", "You are not the real owner of the listing");
        return res.redirect(`/listings/${id}`);
    }
    next();
}

// validation for input in new-listing-form of middleware(using joi's result)
// used it after initializing
module.exports.validateListing = (req, res, next) => {
  let { error } = listingSchema.validate(req.body); // directly distructuring 'error' from 'result'

  if (error) {
    let errMsg = error.details.map((el) => el.message).join(",");
    throw new ExpressError(400, errMsg);
  } else {
    next();
  }
}

// ✅ Middleware to validate review using Joi
module.exports.validateReview = (req, res, next) => {
  const { error } = reviewSchema.validate(req.body);
  if (error) {
    const errMsg = error.details.map((el) => el.message).join(", ");
    throw new ExpressError(400, errMsg);
  } else {
    next();
  }
};

// middleware to check 'user who delete review , is thier real writer r not' is real so allow him/her tp delte review
module.exports.isReviewAuthor = async(req, res, next) => {
  let { id, reviewId } = req.params;
    let review = await Review.findById(reviewId);
    if (!review.author.equals(res.locals.currUser._id)) {
        req.flash("error", "You are not the real owner of the review");
        return res.redirect(`/listings/${id}`);
    }
    next();
};
