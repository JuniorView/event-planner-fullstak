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
                location: "Musterstraße 1, 12345 Stadt",
            });

        expect(res.status).toBe(200);
        expect(res.body.title).toBe("Integration Test Event");
    });
    // NEUER NEGATIV-TEST: Validierung prüfen
    it("should return 400 if a required field like 'date' is missing", async () => {
        const res = await request(app)
            .post("/events")
            .send({
                title: "Fehlender Test",
                location: "Adresse",
                date: ""
            });

        expect(res.status).toBe(400);
        // Prüfen, ob eine spezifische Fehlermeldung der Validierung zurückkommt
        expect(res.body.message).toMatch(/Invalid date|Validation failed/i); // Oder der genaue englische Text "Invalid date."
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

    it("should update event successfully and verify changes in database", async () => {
        // ARRANGE: Erstelle ein Event mit gültigen, sauberen Daten
        const initialLocation = "Musterstraße 10, 12345 Berlin";
        const initialDate = "2025-11-20";

        const event = await EventModel.create({
            title: "Old Title",
            date: initialDate,
            location: initialLocation // Muss die Validierungsregeln erfüllen!
        });

        // ACT: Sende nur den Titel zur Aktualisierung
        const newTitle = "New Title (Updated)";
        const res = await request(app)
            .put(`/events/${event._id}`)
            .send({ title: newTitle });

        // ASSERT 1: Prüfe die API-Antwort
        expect(res.status).toBe(200);
        expect(res.body.title).toBe(newTitle);

        // ASSERT 2: Prüfe die Datenbankpersistenz
        const updatedEvent = await EventModel.findById(event._id);

        // Stelle sicher, dass der Titel aktualisiert wurde
        expect(updatedEvent!.title).toBe(newTitle);
        // Stelle sicher, dass die nicht gesendeten Felder unverändert bleiben
        expect(updatedEvent!.location).toBe(initialLocation);
    });
    it("should return 400 if updated data is invalid (e.g., location format error)", async () => {
        // ARRANGE: Erstelle ein gültiges Event als Ausgangspunkt
        const initialLocation = "Musterstraße 10, 12345 Berlin";
        const event = await EventModel.create({
            title: "Valid Title",
            date: "2025-11-20",
            location: initialLocation
        });

        // ACT: Versuche, die Location mit einem ungültigen Format zu aktualisieren
        const invalidLocation = "Einfach nur Stadt";
        const res = await request(app)
            .put(`/events/${event._id}`)
            .send({ location: invalidLocation });

        // ASSERT 1: Prüfe den HTTP-Statuscode
        expect(res.status).toBe(400);
        // Stelle sicher, dass eine Validierungsfehlermeldung zurückgegeben wird
        expect(res.body.message).toMatch(/format 'Street 12, 12345 City'/i);

        // ASSERT 2: Prüfe die Datenbank (WICHTIG!)
        // Verifiziere, dass die Aktualisierung NICHT durchgeführt wurde
        const unchangedEvent = await EventModel.findById(event._id);
        expect(unchangedEvent!.location).toBe(initialLocation); // Muss beim alten Wert bleiben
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
