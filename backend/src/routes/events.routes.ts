import {Router} from 'express';
import {getAllEvents,
        getEventById,
        createEvent,
        updateEvent,
        deleteEvent,} from "../controllers/event.controller";
import {createEventValidation} from "../validators/event.validator";
import {validateRequest} from "../middleware/validateRequest";

const router = Router();
//crud Endpunkte
router.get("/", getAllEvents);
router.get("/:id", getEventById);
router.post("/", createEventValidation,validateRequest,createEvent);
router.put("/:id", updateEvent);
router.delete("/:id", deleteEvent);

export default router;