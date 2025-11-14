import EventModel from "../models/event.model"
import {Request, Response} from "express"
import {TagModel} from "../models/tag.model";
import {ParticipantModel} from "../models/participant.model";
import {validateDate,validateTitle,validateLocation,validateImage} from "../middleware/checkInputs";

// GET / events holt alle events aus der datenbank

export async function getAllEvents (req : Request ,res: Response){
    try{
        const events = await EventModel.find().populate("tags participants"); //populate um referenzierte objekte abzurufen
        res.status(200).json(events);
    }catch(err){
        res.status(500).json({message: "error fetching events", err});
    }
}

// Get /events/:id holt ein einzelnes Event per ID

export async function getEventById (req : Request ,res: Response){
    try{
        const {id} = req.params;
        const event = await EventModel.findById(id).populate("tags participants");

        if (!event) {
            return res.status(404).json({message: "No event with id " + id});
        }
        res.status(200).json(event);
    }
    catch(err){
        res.status(500).json({message: "error fetching events", err});
    }
}

// POST /events erstellt neues event

// POST /events creates a new event
export async function createEvent (req: Request, res: Response) {
    try {
        // 1. Validate and sanitize incoming data
        const validatedData = {
            title: validateTitle(req.body.title),
            date: validateDate(req.body.date),
            location: validateLocation(req.body.location),
            image: validateImage(req.body.image),
            // Add other fields here as needed, using their respective validation functions
        };

        // 2. Create the event using the validated and sanitized data
        const newEvent = new EventModel(validatedData);
        const savedEvent = await newEvent.save();

        res.status(200).json(savedEvent);
    } catch (error: any) {
        // Catch validation errors thrown by checkInput functions
        if (error instanceof Error && (error.message.includes('required field') ||
            error.message.includes('exceed') ||
            error.message.includes('Invalid') ||
            error.message.includes('format'))) {
            return res.status(400).json({ message: error.message });
        }
        // Catch server or database errors
        res.status(500).json({ message: "Error creating event", error });
    }
}

// PUT /events/:id updates an existing event
export async function updateEvent (req: Request, res: Response) {
    try {
        const { id } = req.params;

        // 1. Validate and sanitize incoming data
        // We only validate fields that are present in the request body (req.body)
        const validatedUpdate: Record<string, any> = {};

        if (req.body.title !== undefined) {
            validatedUpdate.title = validateTitle(req.body.title);
        }
        if (req.body.date !== undefined) {
            // Note: If date validation returns a Date object, Mongoose will handle it
            validatedUpdate.date = validateDate(req.body.date);
        }
        if (req.body.location !== undefined) {
            validatedUpdate.location = validateLocation(req.body.location);
        }
        if (req.body.image !== undefined) {
            validatedUpdate.image = validateImage(req.body.image);
        }
        // Add other fields here...

        // 2. Update the event with the validated and sanitized data
        const updatedEvent = await EventModel.findByIdAndUpdate(
            id,
            validatedUpdate, // Use the validated data here
            {
                new: true,
                runValidators: true, // You may still want Mongoose validators running for additional checks
            }
        );

        if (!updatedEvent) {
            return res.status(404).json({ message: "Event not found" });
        }

        res.status(200).json(updatedEvent);
    } catch (error: any) {
        // Catch validation errors thrown by checkInput functions
        if (error instanceof Error && (error.message.includes('required field') ||
                                        error.message.includes('exceed') ||
                                        error.message.includes('Invalid') ||
                                        error.message.includes('format'))) {
            return res.status(400).json({ message: error.message });
        }
        // Catch server or database errors
        res.status(500).json({ message: "Error updating event", error });
    }
}

export async function deleteEvent(req: Request, res: Response) {
    try {
        const { id } = req.params;
        const deleted = await EventModel.findByIdAndDelete(id);

        if (!deleted) {
            return res.status(404).json({ message: "Event not found" });
        }

        res.status(200).json({ message: "Event deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error deleting event", error });
    }
}

// Event einen Tag hinzufügen
export async function addTagtoEvent (req : Request, res: Response){
    try{
        const {eventId,tagId} = req.params;

        const event = await EventModel.findById(eventId);
        const tag = await TagModel.findById(tagId);

        if (!event || !tag) {
            return res.status(404).json({message:"No event or tag with id " });
        }

        //Nur hinzufügen , wenn noch nicht vorhanden
        if(!event.tags.includes(tag._id)) event.tags.push(tag._id);
        if(!tag.relatedEvents.includes(event._id)) tag.relatedEvents.push(event._id);
        await event.save();
        await tag.save();

        res.status(200).json({event,tag});
    }catch (error){
        res.status(500).json({message:"Error adding tag to event", error});
    }
}

// Tag von Event entfernen
export async function removeTagFromEvent(req: Request, res: Response) {
    try {
        const { eventId, tagId } = req.params;

        const event = await EventModel.findById(eventId);
        const tag = await TagModel.findById(tagId);

        if (!event || !tag) return res.status(404).json({ message: "Event or Tag not found" });

        event.tags = event.tags.filter(id => id.toString() !== tagId); //// Das Ergebnis ist ein neues Array, das alle IDs enthält, die nicht mit der tag übereinstimmen
        tag.relatedEvents = tag.relatedEvents.filter(id => id.toString() !== eventId);

        await event.save();
        await tag.save();

        res.status(200).json({ event, tag });
    } catch (error) {
        res.status(500).json({ message: "Error removing tag from event", error });
    }
}



// 🟢 Teilnehmer zu Event hinzufügen (über URL-Parameter)
export async function addParticipantToEvent(req: Request, res: Response) {
    const { eventId, participantId } = req.params;

    try {
        const event = await EventModel.findById(eventId);
        const participant = await ParticipantModel.findById(participantId);

        if (!event || !participant) {
            return res.status(404).json({ message: "Event oder Teilnehmer nicht gefunden" });
        }

        // Verknüpfung prüfen und hinzufügen
        if (!event.participants.includes(participant._id)) {
            event.participants.push(participant._id);
            await event.save();
        }

        if (!participant.events.includes(event._id)) {
            participant.events.push(event._id);
            await participant.save();
        }

        res.status(200).json({ message: "Teilnehmer hinzugefügt", event });
    } catch (err) {
        res.status(500).json({ message: "Fehler beim Hinzufügen des Teilnehmers", err });
    }
}

//  Teilnehmer aus Event entfernen (über URL-Parameter)
export async function removeParticipantFromEvent(req: Request, res: Response) {
    const { eventId, participantId } = req.params;

    try {
        const event = await EventModel.findById(eventId);
        const participant = await ParticipantModel.findById(participantId);

        if (!event || !participant) {
            return res.status(404).json({ message: "Event oder Teilnehmer nicht gefunden" });
        }

        // Entfernen der Beziehung auf beiden Seiten
        event.participants = event.participants.filter(
            (p) => p.toString() !== participantId
        );
        participant.events = participant.events.filter(
            (e) => e.toString() !== eventId
        );

        await event.save();
        await participant.save();

        res.status(200).json({ message: "Teilnehmer entfernt", event });
    } catch (err) {
        res.status(500).json({ message: "Fehler beim Entfernen des Teilnehmers", err });
    }
}

export async function getParticipantsOfEvent(req: Request, res: Response) {

    try {
        const { id: eventId } = req.params;
        const event = await EventModel.findById(eventId).populate("tags participants");
        //console.log("Gefundenes Event:", event);

        if (!event) {
            return res.status(404).json({ message: "Event nicht gefunden" });
        }

        if (!event.participants || event.participants.length === 0) {
            return res.status(200).json({ message: "Keine Teilnehmer vorhanden", participants: [] });
        }

        res.status(200).json({
            event: {
                id: event._id,
                title: event.title,
            },
            participants: event.participants,
        });
    } catch (error) {
        res.status(500).json({ message: "Fehler beim Abrufen der Teilnehmer", error });
    }
}
