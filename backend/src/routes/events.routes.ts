import {Router} from 'express';
import {getAllEvents,
        getEventById,
        createEvent,
        updateEvent,
        deleteEvent,} from "../controllers/event.controller";

const router = Router();
//crud Endpunkte
router.get("/", getAllEvents);
router.get("/:id", getEventById);
router.post("/", createEvent);
router.put("/:id", updateEvent);
router.delete("/:id", deleteEvent);

export default router;