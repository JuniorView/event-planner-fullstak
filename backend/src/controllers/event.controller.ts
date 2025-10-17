import EventModel from "../models/event.model"
import {Request, Response} from "express"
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

export async function createEvent (req : Request ,res: Response){
    try{
        const newEvent = new EventModel(req.body);
        const savedEvent = await newEvent.save();
        res.status(200).json(savedEvent);
    }
    catch(err){
        res.status(500).json({message: "error creating event", err});
    }

}

// PUT /events aktualisiert ein bestehendes Event
export async function updateEvent (req : Request ,res: Response){
    try{
        const {id} = req.params;
        const updateEvent = await EventModel.findByIdAndUpdate(id, req.body,{
            new:true,
            runValidators: true,
        });

        if (!updateEvent) {
            return res.status(404).json({message: "Event not found"});
        }
        res.status(200).json(updateEvent);
    }
    catch(err){
        res.status(500).json({message: "error updating event", err});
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

