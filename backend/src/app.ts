import express  from 'express'
import mongoose from 'mongoose';
import eventsRoutes from "./routes/events.routes";
import tagRoutes from "./routes/tagRoutes";
import participantRoutes from "./routes/participantRoutes";

const app = express();

// um eine middleware funktion zu registrieren ,die auf eingehenden http anfrage reagiert
app.use( express.json());
app.use("/events", eventsRoutes);
app.use("/tags", tagRoutes);
app.use("/participants", participantRoutes);

app.get("/", (req, res) => {
    res.send("Backend is running ouhou ! ");
})
export default app;
