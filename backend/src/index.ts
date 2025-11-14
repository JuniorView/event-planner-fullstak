import express  from 'express'
import mongoose from 'mongoose';
import cors from 'cors';
import eventsRoutes from "./routes/events.routes";
import tagRoutes from "./routes/tagRoutes";
import participantRoutes from "./routes/participantRoutes";
/* import eventsRoutes from "./routes/events.routes";
import tagRoutes from "./routes/tagRoutes";
import participantRoutes from "./routes/participantRoutes";*/
import weatherRoute from "./routes/weatherRoute";
const app = express();
const PORT = process.env.PORT || 5000;
const  MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27018/eventapp";

app.use(cors({origin: "http://localhost:5173", credentials: true}));

app.use( express.json());
app.use("/events", eventsRoutes);
app.use("/tags", tagRoutes);
app.use("/participants", participantRoutes);
app.use("/weather", weatherRoute)
app.get("/", (req, res) => {
    res.send("Backend is running ouhou ! ");
})

mongoose.connect(MONGO_URI)
    .then(() => console.log("✅ Connected to MongoDBxx"))
    .catch((err: any) => console.error("❌ MongoDB connection error:", err));

app.listen(PORT, () => {
    console.log("Server running on port: " + PORT);
})