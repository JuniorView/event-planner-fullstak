import request from "supertest";
import mongoose from "mongoose";
import app from "../../app"; // deine Express-App
import { setupMockData } from "../fixtures";
import EventModel from "../../models/event.model";
import {ParticipantModel} from "../../models/participant.model";
import {TagModel} from "../../models/tag.model";

beforeAll(async () => {
    await mongoose.connect("mongodb://127.0.0.1:27017/testdb-tag");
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
describe("Integration Tests: Tag API", () => {
    it("should create a tag", async () => {
        const res = await request(app)
            .post("/tags")
            .send({ name: "Urgent", color: "#ff0000" });

        expect(res.status).toBe(201);
        expect(res.body.name).toBe("Urgent");
    });

    it("should get all tags", async () => {
        await request(app).post("/tags").send({ name: "Info", color: "#0000ff" });

        const res = await request(app).get("/tags");
        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body.length).toBeGreaterThan(0);
    });

    it("should update a tag", async () => {
        const { tag } = await setupMockData();
        const res = await request(app)
            .put(`/tags/${tag._id}`)
            .send({ name: "UpdatedTag", color: "#123456" });

        expect(res.status).toBe(200);
        expect(res.body.name).toBe("UpdatedTag");
    });

    it("should delete a tag", async () => {
        const { tag } = await setupMockData();
        const res = await request(app).delete(`/tags/${tag._id}`);
        expect(res.status).toBe(200);
        expect(res.body.message).toBe("Tag deleted");
    });
});
