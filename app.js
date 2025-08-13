if(process.env.NODE_ENV != "production"){
  require('dotenv').config();
}

console.log(process.env.SECRET);

// 1 basic setup
const express = require("express");
const app = express();                  
const mongoose = require("mongoose");
const port = 8080;
// const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";
const dbUrl = process.env.ATLASDB_URL; 
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require('./utils/ExpressError.js');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const flash = require("connect-flash");


// for authentication
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

const listingRouter = require('./routes/listing.js');
const reviewRouter = require('./routes/review.js');
const userRouter = require('./routes/user.js');

const { date } = require("joi");

main()
  .then(() => {
    console.log("database connected");
  })
  .catch((err) => console.log("error in connecting database ", err));

async function main() {
  await mongoose.connect(dbUrl);
}

// view engine setup
app.set("view engine", "ejs"); // ✅ fixed
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true })); // MIDDLE WARE USED TO PARSE, It makes 'form data' available in req.body
app.use(methodOverride('_method'));
app.engine("ejs", ejsMate); // use ejs-mate
app.use(express.static(path.join(__dirname, "public")));  // help to use files of public folder

const store = MongoStore.create({
  mongoUrl : dbUrl,
  crypto : {
    secret : process.env.SECRET,
  },
  touchAfter : 24 * 3600,
});

store.on("error", (err)=>{
  console.log("ERROR IN MONGO SESSION STORE" , err );
});

// create session option
const sessionOptions = {
  store,
  secret : process.env.SECRET,
  resave : false,
  saveUninitialized : true,
  cookie : {
    expires : Date.now() + 7 * 24 *60 * 60 * 1000,
    maxAge : 7 * 24 *60 * 60 * 1000,
    httpOnly : true,
  },
};

// 1st home Routes 
// app.get("/", (req, res) => {
//   res.send("hello,, brooo");
// });


// use flash before listings and reviews routes
app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

// use static serialize and deserialize of model for passport session support
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// create demo user
app.get("/demouser", async(req,res)=>{
  let fakeUser = new User({
    email : "student@gmail.com",
    username: "delta-student",
  });
  let registeredUser = await User.register(fakeUser, "helloworld");
  res.send(registeredUser);
});

// middleware for 'success message' of flash
app.use((req,res,next)=>{
  res.locals.success = req.flash("success");  // accepting 'success' variable in flash.ejs
  res.locals.error = req.flash("error");
  res.locals.currUser = req.user;
  next();
});

// after de-structuring, we connecting 'listings' and 'reviews' routes
app.use( "/listings", listingRouter );
app.use("/listings/:id/reviews",reviewRouter);
app.use('/',userRouter);

// panoti codee
// page not found
// app.all("*", wrapAsync((req, res, next)=>{
//   next(new ExpressError(404, "page not FOUND"))
// } ))

// define middleware using error.ejs 
app.use((err, req, res, next) => {
  let { statusCode = 500, message = "Something went wrong!" } = err;
  res.status(statusCode).render('error.ejs', { message });
});

// server start
app.listen(port, () => {
  console.log(`server is running on port ${port}`);
});

