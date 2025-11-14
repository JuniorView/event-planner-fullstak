import EventModel from "../models/event.model";
import {ParticipantModel} from "../models/participant.model";
import {TagModel} from "../models/tag.model";

export async function setupMockData() {
    const event = await EventModel.create({ title: "Mock Event", description: "Test", date: new Date(), location: "Musterstraße 1, 12345 Stadt" });
    const participant = await ParticipantModel.create({ name: "John Doe", email: "john@example.com" });
    const tag = await TagModel.create({ name: "Important", color: "#ff0000" });
    return { event, participant, tag };
}