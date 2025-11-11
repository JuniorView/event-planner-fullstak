import mongoose, {Schema, Document, Types} from "mongoose";
/* typescript interface define the structure of an object */

/*
    ich verwende ein interface beim modellieren meiner Mongoose-modelle ,um eine klare Trennung
    zwischen Typdefintion und Datenbankstruktur zu erreichen. Das erhöht die Typsicherheit
    verbessert die Wiederverwendbarkeit ,sowie das Testen der Anwendung
*/
export interface IEvent {
    title: string;
    description: string;
    location?: string;
    date: Date;
    image?: string; // URL oder Pfad
    tags: Types.ObjectId[]; //reference zu Tag-Docs
    participants: Types.ObjectId[];
}

// Mongoose-Schema Definition

const EventSchema: Schema<IEvent> = new Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 200,
        },
        description: {
            type: String,
            trim: true,
            maxlength: 200,
        },
        location: {
            type: String,
            required:true,
            trim: true,
            maxlength: 200,

        },
        date: {
            type: Date,
            required: true,
            index:true // häufig gefilter : index macht Abfragen schneller
        },
        image: {
          type: String,
          trim: true
        },
        tags:[
            {
            type: Schema.Types.ObjectId,
            ref:"Tag"
            }
        ],
        participants: [
            {
            type: Schema.Types.ObjectId,
            ref:"Participant"
            }
        ]
    },
    {
        timestamps: true // createdAT, updatedAT automatically
    }
);

// model export. hier ist eventModel ist ein mongoose modell , die eine Mongodeb-sammlung repräsentiert
const EventModel = mongoose.model<IEvent>("Event", EventSchema);
export default EventModel;