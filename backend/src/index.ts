import express  from 'express'
import mongoose from 'mongoose';


const app = express();
app.use( express.json());

app.get("/health", (req, res) => {
    res.json({status: "OK", time: new Date().toISOString()});
})

const PORT = process.env.PORT || 5000;
const  MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27018/eventapp";

app.get("/", (req, res) => {
    res.send("Backend is running ouhou ! ");
})

mongoose.connect(MONGO_URI)
    .then(() => console.log("✅ Connected to MongoDB"))
    .catch((err: any) => console.error("❌ MongoDB connection error:", err));

app.listen(PORT, () => {
    console.log("Server running on port: " + PORT);
})