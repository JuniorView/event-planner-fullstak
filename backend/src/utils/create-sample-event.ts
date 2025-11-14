import mongoose from "mongoose";
import EventModel from "../models/event.model"
import dotenv from "dotenv";



async function run (){
    const MONGODB_URI = process.env.MONGO_URI || "mongodb://localhost:27018/eventapp";
    await mongoose.connect(MONGODB_URI);
    console.log("connected to MongoDB");

    const event = await EventModel.create({
        title: "Sample Event",
        description: "Dies ist ein Test-Event",
        location:"Campus Audimax",
        date: new Date(Date.now() + 24 * 3600 * 1000), // morgen
        image: "https://cdn.photographylife.com/wp-content/uploads/2014/09/Nikon-D750-Image-Samples-2.jpg",
        tags:[], // später: objectId zu Tags
        participants: [], // spaäter : ObjektId zu participants

    });

    console.log("Event created", event);
    await mongoose.disconnect();
}

run().catch((err) => {
    console.error(err);
    process.exit(1);
});