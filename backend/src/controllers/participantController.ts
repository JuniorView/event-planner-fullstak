import { Request, Response } from "express";
import { ParticipantModel } from "../models/participant.model";
import EventModel  from "../models/event.model";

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
export async function createParticipant(req: Request, res: Response) {
    try {
        const newParticipant = await ParticipantModel.create(req.body);
        res.status(201).json(newParticipant);
    } catch (err) {
        res.status(400).json({ message: "Fehler beim Erstellen", err });
    }
}

// 🟢 Teilnehmer aktualisieren
export async function updateParticipant(req: Request, res: Response) {
    try {
        const {id} = req.params;
        const {name , email} = req.body;
        const updated = await ParticipantModel.findByIdAndUpdate(
            id,
            {name , email},
            { new: true }
        );
        if (!updated)
            return res.status(404).json({ message: "Teilnehmer nicht gefunden" });
        res.status(200).json(updated);
    } catch (err) {
        res.status(400).json({ message: "Fehler beim Aktualisieren", err });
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
