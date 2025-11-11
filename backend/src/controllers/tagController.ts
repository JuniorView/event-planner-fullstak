import {Request, Response} from 'express';
import {TagModel} from "../models/tag.model";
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
export async function createTag(req : Request ,res: Response){
    try{
        const { name , color } = req.body;
        const newTag = new TagModel({name, color,relatedEvents:[]});
        const savedTag = await newTag.save();
        res.status(201).json(savedTag);
    }catch (error){
        res.status(500).json({message:"Error creating tag",error});
    }
}

// Tag aktualisieren
export async function updateTag (req : Request ,res: Response){
    try {
        const {id} = req.params;
        const {name , color} = req.body;

        const updatedTag = await TagModel.findByIdAndUpdate(
            id,
            {name,color},
            {new: true} // gibt das aktualisierte Dokument zurück
        );
        if (!updatedTag) {
            return res.status(404).json({message:"Tag not found"});
        }
        res.status(200).json(updatedTag);
    }catch (error){
        res.status(500).json({message:"Error updating tag",error});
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


