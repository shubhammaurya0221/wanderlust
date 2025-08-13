// day 19
const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const { listingSchema } = require("../schema.js");
const Listing = require("../models/listing");
const { isLoggedIn, isOwner, validateListing } = require("../middleware.js");
const multer  = require('multer') // require multer
const {storage} = require('../cloudConfig.js');
const upload = multer({ storage }) // initialize multer

const listingController = require("../controllers/listings.js");

// Index + Create routes
router.route("/")
    .get(wrapAsync(listingController.index)) // index
    .post(
        isLoggedIn,
        upload.single('listing[image]'),
        validateListing,
        wrapAsync(listingController.createListing) // create
    );

// New listing form (must be before /:id)
router.get("/new", isLoggedIn, listingController.renderNewForm);

// Show + Update + Delete routes
router.route("/:id")
    .get(wrapAsync(listingController.showListing)) // show
    .put(
        isLoggedIn,
        isOwner,
        upload.single('listing[image]'),
        validateListing,
        wrapAsync(listingController.updateListing) // update
    )
    .delete(
        isLoggedIn,
        isOwner,
        listingController.destroyListing // delete
    );

// Edit form (no validateListing here — it’s just rendering a page)
router.get(
    "/:id/edit",
    isLoggedIn,
    isOwner,
    wrapAsync(listingController.renderEditForm)
);

module.exports = router;
