import request from "supertest";
import mongoose from "mongoose";
import app from "../../app";
import { setupMockData } from "../fixtures";
import  EventModel from "../../models/event.model";
import { ParticipantModel } from "../../models/participant.model";
import { TagModel } from "../../models/tag.model";

beforeAll(async () => {
    const mongoUri = "mongodb://127.0.0.1:27017/testdb_events";
    await mongoose.connect(mongoUri);
});

afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
});

beforeEach(async () => {
    await EventModel.deleteMany({});
    await ParticipantModel.deleteMany({});
    await TagModel.deleteMany({});
});

describe("Integration Tests: Event API", () => {
    it("should create a new event", async () => {
        const res = await request(app)
            .post("/events")
            .send({
                title: "Integration Test Event",
                description: "Testing",
                date: "2025-10-19",
                location: "Campus",
            });

        expect(res.status).toBe(200);
        expect(res.body.title).toBe("Integration Test Event");
    });

    it("should get all events", async () => {
        await EventModel.create({ title: "Event 1",date: new Date(),location: "Campus1" });
        const res = await request(app).get("/events");
        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
    });

    it("should get event by ID", async () => {
        const event = await EventModel.create({ title: "Single Event",date: new Date(),location: "Campus2" });
        const res = await request(app).get(`/events/${event._id}`);
        expect(res.status).toBe(200);
        expect(res.body.title).toBe("Single Event");
    });

    it("should return 404 if event not found", async () => {
        const id = new mongoose.Types.ObjectId();
        const res = await request(app).get(`/events/${id}`);
        expect(res.status).toBe(404);
    });

    it("should update event", async () => {
        const event = await EventModel.create({ title: "Old Title",date: new Date(),location: "Campus3" });
        const res = await request(app)
            .put(`/events/${event._id}`)
            .send({ title: "New Title" });
        expect(res.status).toBe(200);
        expect(res.body.title).toBe("New Title");
    });

    it("should delete event", async () => {
        const event = await EventModel.create({ title: "To Delete" ,date: new Date(),location: "Campus4"});
        const res = await request(app).delete(`/events/${event._id}`);
        expect(res.status).toBe(200);
    });

    // ✅ ADD TAG TO EVENT
    it("should add tag to event", async () => {
        const { event, tag } = await setupMockData();
        const res = await request(app).patch(`/events/${tag._id}/addTagToEvent/${event._id}`);
        expect(res.status).toBe(200);
    });

    // ✅ REMOVE TAG FROM EVENT
    it("should remove tag from event", async () => {
        const { event, tag } = await setupMockData();
        await request(app).patch(`/events/${tag._id}/addTagToEvent/${event._id}`);
        const res = await request(app).patch(`/events/${tag._id}/removeTag/${event._id}`);
        expect(res.status).toBe(200);
    });

    // ✅ ADD PARTICIPANT TO EVENT
    it("should add participant to event", async () => {
        const { event, participant } = await setupMockData();
        const res = await request(app).patch(`/events/${event._id}/addParticipant/${participant._id}`);
        expect(res.status).toBe(200);
        expect(res.body.message).toBe("Teilnehmer hinzugefügt");
    });

    // ✅ REMOVE PARTICIPANT FROM EVENT
    it("should remove participant from event", async () => {
        const { event, participant } = await setupMockData();
        await request(app).patch(`/events/${event._id}/addParticipant/${participant._id}`);
        const res = await request(app).patch(`/events/${event._id}/removeParticipant/${participant._id}`);
        expect(res.status).toBe(200);
        expect(res.body.message).toBe("Teilnehmer entfernt");
    });

    // ✅ GET PARTICIPANTS OF EVENT
    it("should return participants of event", async () => {
        const { event, participant } = await setupMockData();
        await request(app).patch(`/events/${event._id}/addParticipant/${participant._id}`);
        const res = await request(app).get(`/events/${event._id}/showParticipant`);
        expect(res.status).toBe(200);
        expect(Array.isArray(res.body.participants)).toBe(true);
    });
});
