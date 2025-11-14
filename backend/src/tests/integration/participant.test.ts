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
    it("should create a participant with validated data and verify persistence", async () => {
        // ARRANGE: Erstelle Eingabe mit potentiell "unsauberen" Daten (z.B. Leerzeichen)
        const dirtyName = "   Bob Mustermann   ";
        const dirtyEmail = " BOB@EXAMPLE.COM ";

        const res = await request(app)
            .post("/participants")
            .send({ name: dirtyName, email: dirtyEmail });

        // ASSERT 1: Prüfe die API-Antwort (Status 201)
        expect(res.status).toBe(201);

        // Prüfe, ob die API-Antwort bereinigte Daten enthält (durch validateEmail/Name)
        expect(res.body.name).toBe("Bob Mustermann"); // Name sollte getrimmt sein
        expect(res.body.email).toBe("bob@example.com"); // Email sollte getrimmt und kleingeschrieben sein

        // ASSERT 2: Unabhängige Datenbankprüfung (Persistenz)
        const savedParticipant = await ParticipantModel.findById(res.body._id);
        expect(savedParticipant).not.toBeNull();

        // Prüfe, ob die bereinigten Daten in der Datenbank gespeichert wurden
        expect(savedParticipant!.name).toBe("Bob Mustermann");
        expect(savedParticipant!.email).toBe("bob@example.com");
    });

    it("should return 400 if a required field or invalid data is sent", async () => {
        // ARRANGE: Sende ungültige E-Mail (Validierungsfehler)
        const invalidEmail = "alice.example.com";

        const res = await request(app)
            .post("/participants")
            .send({ name: "Alice", email: invalidEmail });

        // ASSERT 1: Prüfe, ob die Validierung greift
        expect(res.status).toBe(400);

        // Prüfe, ob die spezifische Fehlermeldung der Validierung zurückkommt
        expect(res.body.message).toMatch(/Invalid email address/i);

        // ASSERT 2: Datenbankprüfung
        // Stelle sicher, dass KEIN Teilnehmer in der Datenbank erstellt wurde
        const count = await ParticipantModel.countDocuments({ email: invalidEmail });
        expect(count).toBe(0);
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

    it("should update a participant, verify persistence, and ensure data is sanitized", async () => {
        // ARRANGE: Erstelle einen Teilnehmer, um dessen ID zu verwenden
        // Nehmen wir an, setupMockData erstellt den Teilnehmer mit sauberen Daten
        const initialEmail = "old@example.com";
        const initialName = "Old Name";

        const participant = await ParticipantModel.create({
            name: initialName,
            email: initialEmail
        });

        // ACT: Sende "unsaubere" Daten für das Update
        const dirtyNameUpdate = "  New Name Updated!  ";
        const res = await request(app)
            .put(`/participants/${participant._id}`)
            .send({ name: dirtyNameUpdate, email: " NEW_EMAIL@TEST.COM " });

        // ASSERT 1: Prüfe die API-Antwort
        expect(res.status).toBe(200);
        expect(res.body.name).toBe("New Name Updated!"); // Name muss getrimmt sein
        expect(res.body.email).toBe("new_email@test.com"); // E-Mail muss getrimmt und kleingeschrieben sein

        // ASSERT 2: Unabhängige Datenbankprüfung
        const updatedParticipant = await ParticipantModel.findById(participant._id);

        expect(updatedParticipant).not.toBeNull();
        // Prüfe die tatsächliche Speicherung
        expect(updatedParticipant!.name).toBe("New Name Updated!");
        expect(updatedParticipant!.email).toBe("new_email@test.com");
    });
    it("should return 400 if invalid email format is sent for update", async () => {
        // ARRANGE: Erstelle einen gültigen Teilnehmer als Ausgangspunkt
        const initialEmail = "valid@example.com";
        const initialName = "Valid Name";

        const participant = await ParticipantModel.create({
            name: initialName,
            email: initialEmail
        });

        // ACT: Sende eine ungültige E-Mail-Adresse
        const invalidEmail = "invalid-email-no-at.com";
        const res = await request(app)
            .put(`/participants/${participant._id}`)
            .send({ email: invalidEmail });

        // ASSERT 1: Prüfe den HTTP-Statuscode
        expect(res.status).toBe(400);
        // Prüfe, ob die spezifische Fehlermeldung der Validierung zurückkommt
        expect(res.body.message).toMatch(/Invalid email address/i);

        // ASSERT 2: Datenbankprüfung (WICHTIG!)
        // Verifiziere, dass die Datenbank NICHT aktualisiert wurde
        const unchangedParticipant = await ParticipantModel.findById(participant._id);
        expect(unchangedParticipant!.email).toBe(initialEmail); // Der alte Wert muss erhalten bleiben
        expect(unchangedParticipant!.name).toBe(initialName);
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
