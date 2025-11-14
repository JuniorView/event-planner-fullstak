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
    it("should create a tag with validated data and verify persistence", async () => {
        // ARRANGE: Sende Daten, die der Controller bereinigen muss (Trimmen, Kleinbuchstaben für Color Name)
        const res = await request(app)
            .post("/tags")
            .send({ name: "  UrgENT ", color: " YELLOW " }); // Testet Farbnamen, nicht nur Hex-Code

        // ASSERT 1: Prüfe die API-Antwort (Status 201)
        expect(res.status).toBe(201);

        // Prüfe, ob die API-Antwort die bereinigten Daten zurückgibt
        expect(res.body.name).toBe("UrgENT"); // Name sollte nur getrimmt sein
        expect(res.body.color).toBe("yellow"); // Farbe sollte in Kleinbuchstaben konvertiert sein
        expect(res.body.relatedEvents).toEqual([]); // Prüfe den Standardwert

        // ASSERT 2: Unabhängige Datenbankprüfung
        const savedTag = await TagModel.findById(res.body._id);
        expect(savedTag).not.toBeNull();

        // Prüfe die tatsächliche Speicherung in der Datenbank
        expect(savedTag!.name).toBe("UrgENT");
        expect(savedTag!.color).toBe("yellow");
        expect(savedTag!.relatedEvents).toEqual([]);
    });

    it("should return 400 if validation fails (e.g., missing name or invalid color format)", async () => {
        // ARRANGE: Sende ungültige Farbdaten (weder Hex-Code noch Farbname)
        const invalidColor = "not#a#color";

        const res = await request(app)
            .post("/tags")
            .send({ name: "Test Tag", color: invalidColor });

        // ASSERT 1: Prüfe, ob die Validierung greift
        expect(res.status).toBe(400);

        // Prüfe, ob die spezifische Fehlermeldung der Validierung zurückkommt
        expect(res.body.message).toMatch(/Color must be a valid hexadecimal code/i);

        // ASSERT 2: Datenbankprüfung
        // Stelle sicher, dass KEIN Tag in der Datenbank erstellt wurde
        const count = await TagModel.countDocuments({ name: "Test Tag" });
        expect(count).toBe(0);
    });

    it("should get all tags", async () => {
        await request(app).post("/tags").send({ name: "Info", color: "#0000ff" });

        const res = await request(app).get("/tags");
        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body.length).toBeGreaterThan(0);
    });

    it("should update a tag, verify sanitization (lowercase color), and ensure persistence", async () => {
        // ARRANGE: Erstelle ein Tag mit initialen Daten (Hex-Code, da es das sicherste Format ist)
        const initialColor = "#AAAAAA";
        const initialName = "Old Tag Name";

        // Annahme: setupMockData erstellt das Tag korrekt oder wir erstellen es hier direkt:
        const tag = await TagModel.create({
            name: initialName,
            color: initialColor,
            relatedEvents: []
        });

        // ACT: Sende unsaubere Daten (Großbuchstaben für den Farbnamen)
        const newName = "Updated Name";
        const newColorDirty = " BLUE "; // Testet die validateTagColor-Logik

        const res = await request(app)
            .put(`/tags/${tag._id}`)
            .send({ name: newName, color: newColorDirty });

        // ASSERT 1: Prüfe die API-Antwort
        expect(res.status).toBe(200);
        expect(res.body.name).toBe(newName);
        expect(res.body.color).toBe("blue"); // Muss von validateTagColor kleingeschrieben sein

        // ASSERT 2: Unabhängige Datenbankprüfung
        const updatedTag = await TagModel.findById(tag._id);

        expect(updatedTag).not.toBeNull();
        // Prüfe die tatsächliche Speicherung (bereinigte Daten)
        expect(updatedTag!.name).toBe(newName);
        expect(updatedTag!.color).toBe("blue");
        // Stelle sicher, dass der 'relatedEvents'-Array unverändert ist
        expect(updatedTag!.relatedEvents).toEqual([]);
    });

    it("should return 400 if validation fails during update (invalid color) and prevent changes", async () => {
        // ARRANGE: Erstelle ein gültiges Tag als Ausgangspunkt
        const initialColor = "#1A2B3C";
        const initialName = "Original Name";

        const tag = await TagModel.create({
            name: initialName,
            color: initialColor,
            relatedEvents: []
        });

        // ACT: Versuche, die Farbe mit einem ungültigen Format zu aktualisieren
        const res = await request(app)
            .put(`/tags/${tag._id}`)
            // Wir senden einen leeren String, was von validateTagName als Fehler abgefangen werden sollte
            .send({ name: " " });

        // ASSERT 1: Prüfe den HTTP-Statuscode
        expect(res.status).toBe(400);
        // Stelle sicher, dass eine Validierungsfehlermeldung zurückkommt
        expect(res.body.message).toMatch(/Tag name is required/i);

        // ASSERT 2: Datenbankprüfung (WICHTIG!)
        // Verifiziere, dass die Aktualisierung NICHT durchgeführt wurde
        const unchangedTag = await TagModel.findById(tag._id);
        expect(unchangedTag!.name).toBe(initialName); // Name muss beim alten Wert bleiben
        expect(unchangedTag!.color).toBe(initialColor); // Farbe muss beim alten Wert bleiben
    });

    it("should delete a tag", async () => {
        const { tag } = await setupMockData();
        const res = await request(app).delete(`/tags/${tag._id}`);
        expect(res.status).toBe(200);
        expect(res.body.message).toBe("Tag deleted");
    });
});
