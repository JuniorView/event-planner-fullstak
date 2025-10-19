import {Router} from 'express';
import {
        getAllEvents,
        getEventById,
        createEvent,
        updateEvent,
        deleteEvent,
        addTagtoEvent,
        removeTagFromEvent,
        addParticipantToEvent,
        removeParticipantFromEvent, getParticipantsOfEvent
} from "../controllers/event.controller";
import {createEventValidation} from "../validators/event.validator";
import {validateRequest} from "../middleware/validateRequest";

const router = Router();
//crud Endpunkte
router.get("/", getAllEvents);
router.get("/:id", getEventById);
router.get("/:id/showParticipant", getParticipantsOfEvent);
router.post("/", createEventValidation,validateRequest,createEvent);
router.put("/:id", updateEvent);
router.delete("/:id", deleteEvent);
router.patch("/:tagId/addTagToEvent/:eventId",addTagtoEvent );
router.patch("/:tagId/removeTag/:eventId",removeTagFromEvent );
router.patch("/:eventId/addParticipant/:participantId", addParticipantToEvent);
router.patch("/:eventId/removeParticipant/:participantId", removeParticipantFromEvent);

export default router;