import { Request, Response } from "express";
import { ParticipantModel } from "../models/participant.model";
import EventModel  from "../models/event.model";
import {validateParticipantName,validateEmail} from "../middleware/checkInputs";

// 🟢 Alle Teilnehmer anzeigen
export async function getAllParticipants(req: Request, res: Response) {
    try {
        const participants = await ParticipantModel.find().populate("events");
        res.status(200).json(participants);
    } catch (err) {
        res.status(500).json({ message: "Fehler beim Abrufen der Teilnehmer", err });
    }
}

// 🟢 Einzelnen Teilnehmer anzeigen
export async function getParticipantById(req: Request, res: Response) {
    try {
        const participant = await ParticipantModel.findById(req.params.id).populate("events");
        if (!participant)
            return res.status(404).json({ message: "Teilnehmer nicht gefunden" });
        res.status(200).json(participant);
    } catch (err) {
        res.status(500).json({ message: "Fehler beim Abrufen des Teilnehmers", err });
    }
}

// 🟢 Teilnehmer erstellen
// POST /participants creates a new participant
export async function createParticipant(req: Request, res: Response) {
    try {
        // 1. Validate and sanitize incoming data
        const validatedData = {
            name: validateParticipantName(req.body.name),
            email: validateEmail(req.body.email),
        };

        // 2. Create the participant using the validated and sanitized data
        const newParticipant = await ParticipantModel.create(validatedData);

        res.status(201).json(newParticipant);
    } catch (error: any) {
        // Catch validation errors (400 Bad Request)
        if (error.message.includes('required field') || error.message.includes('not exceed') || error.message.includes('Invalid')) {
            return res.status(400).json({ message: error.message });
        }
        // Catch server or database errors (500 Internal Server Error)
        res.status(500).json({ message: "Error creating participant", error });
    }
}

// PUT /participants/:id updates an existing participant
export async function updateParticipant(req: Request, res: Response) {
    try {
        const { id } = req.params;

        // 1. Validate and sanitize incoming data for partial update
        const validatedUpdate: Record<string, any> = {};

        if (req.body.name !== undefined) {
            validatedUpdate.name = validateParticipantName(req.body.name);
        }
        if (req.body.email !== undefined) {
            validatedUpdate.email = validateEmail(req.body.email);
        }

        // Ensure at least one field is being updated
        if (Object.keys(validatedUpdate).length === 0) {
            return res.status(400).json({ message: "No fields provided for update." });
        }

        // 2. Update the participant with the validated and sanitized data
        const updated = await ParticipantModel.findByIdAndUpdate(
            id,
            validatedUpdate, // Use the validated data here
            { new: true }
        );

        if (!updated)
            return res.status(404).json({ message: "Participant not found" });

        res.status(200).json(updated);
    } catch (error: any) {
        // Catch validation errors (400 Bad Request)
        if (error.message.includes('required field') || error.message.includes('not exceed') || error.message.includes('Invalid')) {
            return res.status(400).json({ message: error.message });
        }
        // Catch server or database errors (500 Internal Server Error)
        res.status(500).json({ message: "Error updating participant", error });
    }
}

// 🟢 Teilnehmer löschen
export async function deleteParticipant(req: Request, res: Response) {
    try {
        const deleted = await ParticipantModel.findByIdAndDelete(req.params.id);
        if (!deleted)
            return res.status(404).json({ message: "Teilnehmer nicht gefunden" });
        res.status(200).json({ message: "Teilnehmer gelöscht" });
    } catch (err) {
        res.status(500).json({ message: "Fehler beim Löschen", err });
    }
}


// 🟢 Alle Events eines Teilnehmers anzeigen
export async function getEventsForParticipant(req: Request, res: Response) {
    try {
        const participant = await ParticipantModel.findById(req.params.id).populate("events");
        if (!participant)
            return res.status(404).json({ message: "Teilnehmer nicht gefunden" });
        res.status(200).json(participant.events);
    } catch (err) {
        res.status(500).json({ message: "Fehler beim Abrufen der Events", err });
    }
}
