import express from "express";
import {
    getAllParticipants,
    getParticipantById,
    createParticipant,
    updateParticipant,
    deleteParticipant,
    getEventsForParticipant,
} from "../controllers/participantController";

const router = express.Router();

router.get("/", getAllParticipants);
router.get("/:id", getParticipantById);
router.post("/", createParticipant);
router.put("/:id", updateParticipant);
router.delete("/:id", deleteParticipant);
router.get("/:id/events", getEventsForParticipant);

export default router;
