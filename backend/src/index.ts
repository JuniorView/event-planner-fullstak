import express  from 'express'
import mongoose from 'mongoose';
import eventsRoutes from "./routes/events.routes";
import tagRoutes from "./routes/tagRoutes";
import participantRoutes from "./routes/participantRoutes";

const app = express();
const PORT = process.env.PORT || 5000;
const  MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27018/eventapp";

// um eine middleware funktion zu registrieren ,die auf eingehenden http anfrage reagiert
app.use( express.json());
app.use("/events", eventsRoutes);
app.use("/tags", tagRoutes);
app.use("/participants", participantRoutes);

app.get("/", (req, res) => {
    res.send("Backend is running ouhou ! ");
})

mongoose.connect(MONGO_URI)
    .then(() => console.log("✅ Connected to MongoDBxx"))
    .catch((err: any) => console.error("❌ MongoDB connection error:", err));

app.listen(PORT, () => {
    console.log("Server running on port: " + PORT);
})