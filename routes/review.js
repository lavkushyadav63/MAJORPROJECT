const express = require("express");
const router = express.Router({mergeParams:true});
const wrapAsync =require("../utils/wrapAsync.js")
const ExpressError = require("../utils/ExpressError.js");
const{listingSchema,reviewSchema} = require("../schema.js");
const Review=   require("../models/reviews.js");
const Listing=require("../models/listing.js");
const{validateReview,isloggedIn,isReviewAuthor} = require("../middleware.js")
const ReviewController= require("../controllers/review.js");




router.post("/",isloggedIn,validateReview,wrapAsync(ReviewController.createReview));


// DELETE  REVIEW ROUTE
router.delete("/:reviewId",isloggedIn,isReviewAuthor, wrapAsync(ReviewController.destroyReview));

module.exports=router;