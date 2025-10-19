import { Schema, model, Types } from "mongoose";

export interface IParticipant  {
    name: string;
    email: string;
    events: Types.ObjectId[];
}

const participantSchema = new Schema<IParticipant>(
    {
        name: { type: String, required: true },
        email: { type: String, required: true, unique: true },
        events: [{ type: Schema.Types.ObjectId, ref: "Event" }],
    },
    { timestamps: true }
);

export const ParticipantModel = model<IParticipant>(
    "Participant",
    participantSchema
);
