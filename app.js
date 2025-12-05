if(process.env.NODE_ENV!="production"){
    require("dotenv").config();
}
const express = require("express");
const MongoStore = require("connect-mongo");
const app = express();
const mongoose= require("mongoose");
const path = require("path");
const methodOverride=require("method-override");
const ejsMate= require("ejs-mate");
const ExpressError = require("./utils/ExpressError.js");
const listingsRouter = require("./routes/listing.js")
const reviewsRouter =require("./routes/review.js");
const session = require("express-session");
const flash = require("connect-flash");
const passport= require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js")
const userRouter= require("./routes/user.js")


 const MONGO_URL=("mongodb://127.0.0.1:27017/wanderlust");
// const dbUrl=process.env.ATLUS_URL;
main()
.then(()=>{
    console.log("connected  to DB");

})
.catch((err)=>
    console.log(err));

async function main(){
    await mongoose.connect(MONGO_URL)
}
app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.urlencoded({extended:true}));
app.use(methodOverride("_method"));
app.engine('ejs', ejsMate);
app.use(express.static(path.join(__dirname,"/public")));


const store=MongoStore.create({
    mongoUrl:MONGO_URL,
    crypto:{
        secret:process.env.SECRET
    },
    touchAfter:24*3600,
})

store.on("error",()=>{
    console.log("Error Mongodb Session", err)
})


const sessionOption={
    store,
    secret:process.env.SECRET,
    resave:false,
    saveUninitialized:true,
    Cookie:{
        expire:Date.now()+7*24*60*60*1000,
        maxAge:7*24*60*60*1000,
        httpOnly:true
    },
}
app.use(session(sessionOption));
app.use(flash());


app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req,res,next)=>{
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser=req.user;
    next();
});

// app.get("/demouser",async(req,res)=>{
//     let fakeUser = new User({
//         email:"student@gmail.com",
//         username: "delta-names",

//     });
//     let registeredUser= await User.register(fakeUser,"helloWorld");
//     res.send(registeredUser);
// })



// const validateListing =(req,res,next)=>{
//     let {error}=listingSchema.validate(req.body);
    
//     if(error){
//         let errMsg= error.details.map((el)=> el.message).join(",");
//         throw new ExpressError(400, errMsg)
//         } else{
//         next();
//     }
// };

// const validateReview =(req,res,next)=>{
//     let {error}=reviewSchema.validate(req.body);
    
//     if(error){
//         let errMsg= error.details.map((el)=> el.message).join(",");
//         throw new ExpressError(400, errMsg)
//         } else{
//         next();
//     }
// };
// //index Route
// app.get("/listings", wrapAsync(async(req,res)=>{
//     const allListings= await Listing.find({});
//     res.render("listings/index.ejs",{allListings});  
// }));
// // new Route
// app.get("/listings/new",(req,res)=>{
//     res.render("listings/new.ejs");
// })

// //Show Route

// app.get("/listings/:id", wrapAsync(async(req,res)=>{
       
    
//     let{id}=req.params;
//     const listing = await Listing.findById(id)
//     .populate("reviews");
//     res.render("listings/show.ejs",{listing})
   
// }));

// //Create  Route

// app.post("/listings", validateListing, wrapAsync(async( err,req,res,next)=>{
//     let result =listingSchema.validate(req.body);
//     console.log(result);

   
//     const newListing= new Listing(req.body.listing);
    
//     await newListing.save();
//     res.redirect("/listings");

// }));

// //edit Route
// app.get("/listings/:id/edit",wrapAsync(async(req,res)=>{
//     let{id}=req.params; 
//     const listing = await Listing.findById(id);
//     res.render("listings/edit.ejs",{listing});
// }));

// //Update Route 
// app.put("/listings/:id",validateListing,wrapAsync(async(req,res)=>{
//    // if(!req.body.listing){
//     //    throw new ExpressError(404,"Send Valid data for listing");
//   //  }
//     let{id}=req.params;
//     await Listing.findByIdAndUpdate(id,{...req.body.listing});
//     res.redirect(`/listings/${id}`);
// }));

// app.delete("/listings/:id",wrapAsync(async(req,res)=>{
//     let{id}=req.params;
//      let deletedListing=await Listing.findByIdAndDelete(id);
//      console.log(deletedListing);
//     res.redirect("/listings");
// }));


app.use("/listings", listingsRouter);
app.use("/listings/:id/review",reviewsRouter);
app.use("/",userRouter);

// Reviews 

// POST REVIEW ROUTE
// app.post("/listings/:id/review",validateReview,wrapAsync(async(req,res)=>{
//     let listing = await Listing.findById(req.params.id);
//     let newReview=new Review(req.body.review)

//     listing.reviews.push(newReview);

//     await newReview.save();
//     await listing.save();

//     // console.log("Review Saved");
//     // res.send("Saves")

//     res.redirect(`/listings/${listing._id}`);
// }));

// // DELETE  REVIEW ROUTE
// app.delete("/listings/:id/review/:reviewId", wrapAsync(async(req,res)=>{
//     let{id,reviewId} = req.params;
//     await Listing.findByIdAndUpdate(id,{$pull:{reviews:reviewId}});
//     await Review.findByIdAndDelete(reviewId)
//     res.redirect(`/listing/${id}`);

// }));


// app.get("/testListing",async(req,res)=>{
//     let sampleListing= new Listing({
//         title:"My new Villa",
//         description: "NEar the beach",
//         price:1150,
//         location:"Dadar Mumbai",
//         country:"India",
//     });
//     await sampleListing.save();
//     console.log("Sample was saved");
//     res.send("Successful Testing");

// });
app.all("*",(req,res,next)=>{
    next(new ExpressError(404,"Page not Found"))
});
app.use((err,req,res,next)=>{
    let{ StatusCode=500,message ="Some things went Wrong!"}=err;
    res.status(StatusCode).render("error.ejs",{message});

    // res.status(StatusCode).send(message);
});

app.listen(8080,()=>{
    console.log("The port 8080 is listing")
})