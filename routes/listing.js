const express = require("express");
const router = express.Router();
const wrapAsync =require("../utils/wrapAsync");
const ExpressError = require("../utils/ExpressError.js");
const{listingSchema,reviewSchema} = require("../schema.js");
const Listing=require("../models/listing.js");
const{isloggedIn,isOwner,validateListing} = require("../middleware.js");
const listingController = require("../controllers/listing.js");
const multer  = require('multer')
const{storage}= require("../cloudConfig.js")
const upload = multer({ storage })

router.route("/")
.get( wrapAsync(listingController.index))
.post(isloggedIn,
    upload.single("listing[image]"),
    validateListing,
 wrapAsync(listingController.createListing));


// new Route
router.get("/new",isloggedIn,listingController.renderNewForm);

router.route("/:id")
.get( wrapAsync(listingController.showListing))
.put(isloggedIn,isOwner,validateListing,
 upload.single("listing[image]"),
wrapAsync(listingController.updateListing))
.delete(isloggedIn,isOwner,wrapAsync(listingController.deleteListing));

//edit Route
router.get("/:id/edit",isloggedIn,isOwner,wrapAsync(listingController.renderEditForm));


module.exports=router;