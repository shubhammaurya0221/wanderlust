const mongoose = require("mongoose");
const Listing = require("../models/listing.js");
const initiData = require("./data");

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";

main()
  .then(() => {
    console.log("database connected");
  })
  .catch((err) => console.log("error in connecting database ", err));

async function main() {
  await mongoose.connect(MONGO_URL);
}

const initDB = async () => {
  await Listing.deleteMany({}); // delete old data
  initiData.data = initiData.data.map((obj) => ({
    ...obj,
    owner: "6895a582d5ff8b870022b2de",
  }));
  await Listing.insertMany(initiData.data); // insert new data
  console.log("database initialized");
};
// call the function
initDB();
