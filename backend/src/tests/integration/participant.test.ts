import request from "supertest";
import mongoose from "mongoose";
import app from "../../app"; // deine Express-App
import { setupMockData } from "../fixtures";
import EventModel from "../../models/event.model";
import {ParticipantModel} from "../../models/participant.model";
import {TagModel} from "../../models/tag.model";

beforeAll(async () => {
    await mongoose.connect("mongodb://127.0.0.1:27017/testdb-participant");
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

describe("Integration Tests: Participant API", () => {
    it("should create a participant", async () => {
        const res = await request(app)
            .post("/participants")
            .send({ name: "Alice", email: "alice@example.com" });
        expect(res.status).toBe(201);
        expect(res.body.name).toBe("Alice");
    });

    it("should get all participants", async () => {
        await request(app)
            .post("/participants")
            .send({ name: "Bob", email: "bob@example.com" });

        const res = await request(app).get("/participants");
        expect(res.status).toBe(200);
        expect(res.body.length).toBeGreaterThan(0);
    });

    it("should get participant by ID", async () => {
        const { participant } = await setupMockData();
        const res = await request(app).get(`/participants/${participant._id}`);
        expect(res.status).toBe(200);
        expect(res.body.name).toBe("John Doe");
    });

    it("should update a participant", async () => {
        const { participant } = await setupMockData();
        const res = await request(app)
            .put(`/participants/${participant._id}`)
            .send({ name: "Updated Name" });
        expect(res.status).toBe(200);
        expect(res.body.name).toBe("Updated Name");
    });

    it("should delete a participant", async () => {
        const { participant } = await setupMockData();
        const res = await request(app).delete(`/participants/${participant._id}`);
        expect(res.status).toBe(200);
    });

    it("should get all events of a participant", async () => {
        const { participant } = await setupMockData();
        const res = await request(app).get(`/participants/${participant._id}/events`);
        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
    });
});
