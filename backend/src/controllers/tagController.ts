import {Request, Response} from 'express';
import {TagModel} from "../models/tag.model";
import {validateTagName, validateTagColor} from "../middleware/checkInputs";

// Alle Tags Holen
export async function getAllTags(req: Request, res: Response) {
    try {
        const tags = await TagModel.find().populate("relatedEvents");
        res.status(200).json(tags);
    }
    catch (error){
        res.status(500).json({message:"Error fetching tags",error});
    }
}

//  Tag erstellen
export async function createTag(req: Request, res: Response) {
    try {
        // 1. Validate and sanitize incoming data
        const validatedData = {
            name: validateTagName(req.body.name),
            color: validateTagColor(req.body.color),
            relatedEvents: [], // Set default value
        };

        // 2. Create the tag using the validated and sanitized data
        const newTag = new TagModel(validatedData);
        const savedTag = await newTag.save();

        res.status(201).json(savedTag);
    } catch (error: any) {
        // Catch validation errors (400 Bad Request)
        if (error.message.includes('required') || error.message.includes('exceed') || error.message.includes('hexadecimal')) {
            return res.status(400).json({ message: error.message });
        }
        // Catch server or database errors (500 Internal Server Error)
        res.status(500).json({ message: "Error creating tag", error });
    }
}

// PUT /tags/:id updates an existing tag
export async function updateTag(req: Request, res: Response) {
    try {
        const { id } = req.params;

        // 1. Validate and sanitize incoming data for partial update
        const validatedUpdate: Record<string, any> = {};

        if (req.body.name !== undefined) {
            validatedUpdate.name = validateTagName(req.body.name);
        }
        if (req.body.color !== undefined) {
            validatedUpdate.color = validateTagColor(req.body.color);
        }

        // Ensure at least one field is being updated
        if (Object.keys(validatedUpdate).length === 0) {
            return res.status(400).json({ message: "No fields provided for update." });
        }

        // 2. Update the tag with the validated and sanitized data
        const updatedTag = await TagModel.findByIdAndUpdate(
            id,
            validatedUpdate, // Use the validated data here
            { new: true } // returns the updated document
        );

        if (!updatedTag) {
            return res.status(404).json({ message: "Tag not found" });
        }
        res.status(200).json(updatedTag);
    } catch (error: any) {
        // Catch validation errors (400 Bad Request)
        if (error.message.includes('required') || error.message.includes('exceed') || error.message.includes('hexadecimal')) {
            return res.status(400).json({ message: error.message });
        }
        // Catch server or database errors (500 Internal Server Error)
        res.status(500).json({ message: "Error updating tag", error });
    }
}

export async function getTagById(req: Request, res: Response) {
    try {
        const tag = await TagModel.findById(req.params.id).populate("relatedEvents");
        if (!tag)
            return res.status(404).json({ message: "Tag nicht gefunden" });
        res.status(200).json(tag);
    } catch (err) {
        res.status(500).json({ message: "Fehler beim Abrufen des Tags", err });
    }
}

// Tag nach ID löschen
export async function deleteTag(req: Request, res: Response) {
    try {
        const { id } = req.params;
        await TagModel.findByIdAndDelete(id);
        res.status(200).json({ message: "Tag deleted" });
    } catch (error) {
        res.status(500).json({ message: "Error deleting tag", error });
    }
}


