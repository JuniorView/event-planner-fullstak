import { Request, Response } from "express";
import { getAllParticipants,
        getParticipantById,
        createParticipant,
        updateParticipant,
        deleteParticipant } from "../../controllers/participantController";
import { ParticipantModel } from "../../models/participant.model";
import EventModel from "../../models/event.model";
import {getEventById} from "../../controllers/event.controller";
import * as checkInput from "../../../src/middleware/checkInputs"

jest.mock('../../../src/middleware/checkInputs', () => ({
    // Stellen Sie sicher, dass JEDE exportierte Funktion hier als jest.fn() initialisiert wird!
    validateTitle: jest.fn(),
    validateDate: jest.fn(),
    validateLocation: jest.fn(),
    validateImage: jest.fn(),
    validateTagName: jest.fn(),
    validateTagColor: jest.fn(),
    validateParticipantName: jest.fn(),
    validateEmail: jest.fn(),
}));
jest.mock("../../models/participant.model");

describe("Participant Controller - Unit Tests", () => {
    let mockReq: Partial<Request>;
    let mockRes: Partial<Response>;

    beforeEach(() => {
        mockReq = {};
        mockRes = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn(),
        };
        jest.clearAllMocks();
    });

    it("should get all participants", async () => {
        const mockParticipants = [{ name: "John" }];
        (ParticipantModel.find as jest.Mock).mockReturnValue({
            populate: jest.fn().mockResolvedValue(mockParticipants),
        });

        await getAllParticipants(mockReq as Request, mockRes as Response);

        expect(mockRes.status).toHaveBeenCalledWith(200);
        expect(mockRes.json).toHaveBeenCalledWith(mockParticipants);
    });

    it("should return 404 if participant not found", async () => {
        mockReq = { params: { id: "123" } };

        // findById gibt ein Objekt zurück, das populate() hat
        (ParticipantModel.findById as jest.Mock).mockReturnValue({
            populate: jest.fn().mockResolvedValue(null),
        });
        // mockreturnvalue statt mockResolved weil es ein Objekt zurückgibt , auf dem
        //populate aufgerufen wird . bei resolved jest handelt es als Promise , populate
        //existiert nicht auf null.
        await getParticipantById(mockReq as unknown as Request, mockRes as Response);

        expect(mockRes.status).toHaveBeenCalledWith(404);
        expect(mockRes.json).toHaveBeenCalledWith({ message: "Teilnehmer nicht gefunden" });
    });
    it("should return 400 if validation fails and prevent participant creation", async () => {
        // ARRANGE
        const errorMessage = "Invalid email address.";

        // 1. REQUEST-Objekt definieren: Sende ungültige E-Mail
        const mockReq = {
            body: { name: "Alice", email: "not-an-email" }
        } as unknown as Request;

        // 2. RESPONSE-Objekt definieren (mit Mock-Methoden)
        const mockRes = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn().mockReturnThis(),
        } as unknown as Response;

        // 3. Mock: Erzwinge, dass die Validierungsfunktion einen Fehler wirft
        // (Simuliere den Fehler, den validateEmail bei ungültigem Input werfen würde)
        (checkInput.validateEmail as jest.Mock).mockImplementation(() => {
            throw new Error(errorMessage);
        });

        // Mocken des Models zur Überprüfung, ob es NICHT aufgerufen wird
        (ParticipantModel.create as jest.Mock).mockResolvedValue({});


        // ACT
        await createParticipant(mockReq, mockRes);

        // ASSERT
        // 1. Prüfe den HTTP-Status und die Fehlermeldung
        expect(mockRes.status).toHaveBeenCalledWith(400);
        expect(mockRes.json).toHaveBeenCalledWith({ message: errorMessage });

        // 2. WICHTIG: Prüfe, ob die Datenbankfunktion NICHT aufgerufen wurde
        expect(ParticipantModel.create).not.toHaveBeenCalled();
    });
    it("should create a participant with validated data and return 201", async () => {
        const cleanName = "Alice Mustermann";
        const cleanEmail = "alice@example.com";
        const createdParticipant = { _id: "1", name: cleanName, email: cleanEmail };

        // 1. Minimales REQUEST-Objekt definieren und zuweisen
        const mockReq = {
            body: { name: " Alice ", email: " ALICE@EXAMPLE.COM " }
        } as unknown as Request; // Fügen Sie den Typ 'Request' am Ende hinzu

        // 2. RESPONSE-Objekt mit jest.fn() definieren und zuweisen
        const mockRes = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn().mockReturnThis(),
        } as unknown as Response; // Fügen Sie den Typ 'Response' am Ende hinzu

        // Mocks der Validierung und des Models
        (checkInput.validateParticipantName as jest.Mock).mockReturnValue(cleanName);
        (checkInput.validateEmail as jest.Mock).mockReturnValue(cleanEmail);
        (ParticipantModel.create as jest.Mock).mockResolvedValue(createdParticipant);

        // ACT
        await createParticipant(mockReq, mockRes);

        // ASSERT
        expect(mockRes.status).toHaveBeenCalledWith(201);
        expect(mockRes.json).toHaveBeenCalledWith(createdParticipant);
    });

    it("should update a participant with sanitized data and return 200", async () => {
        // ARRANGE: Angenommene bereinigte Daten
        const cleanName = "New Name Clean";
        const participantId = "participant-123";
        const updatedParticipant = { _id: participantId, name: cleanName, email: "test@example.com" };

        // 1. REQUEST-Objekt definieren: Sende "unsauberen" Namen
        const mockReq = {
            params: { id: participantId },
            body: { name: "  New Name Clean  " }
        } as unknown as Request;

        // 2. RESPONSE-Objekt definieren
        const mockRes = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn().mockReturnThis(),
        } as unknown as Response;

        // 3. Mock: Validierung soll Erfolg zurückgeben (bereinigte Daten)
        (checkInput.validateParticipantName as jest.Mock).mockReturnValue(cleanName);

        // 4. Mock: Datenbank-Update soll erfolgreich sein
        (ParticipantModel.findByIdAndUpdate as jest.Mock).mockResolvedValue(updatedParticipant);

        // ACT
        await updateParticipant(mockReq, mockRes);

        // ASSERT
        // Prüfe, ob die Validierung aufgerufen wurde
        expect(checkInput.validateParticipantName).toHaveBeenCalledWith("  New Name Clean  ");

        // Prüfe, ob das Model mit den BEREINIGTEN Daten aufgerufen wurde
        expect(ParticipantModel.findByIdAndUpdate).toHaveBeenCalledWith(
            participantId,
            { name: cleanName }, // Muss die bereinigten Daten verwenden
            expect.any(Object)
        );

        expect(mockRes.status).toHaveBeenCalledWith(200);
        expect(mockRes.json).toHaveBeenCalledWith(updatedParticipant);
    });

    it("should return 400 if validation fails during update and prevent database call", async () => {
        // ARRANGE
        const participantId = "participant-123";
        const errorMessage = "Invalid email address.";

        // 1. REQUEST-Objekt definieren: Sende ungültige E-Mail
        const mockReq = {
            params: { id: participantId },
            body: { email: "not-an-email" }
        } as unknown as Request;

        // 2. RESPONSE-Objekt definieren
        const mockRes = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn().mockReturnThis(),
        } as unknown as Response;

        // 3. Mock: Erzwinge, dass die Validierungsfunktion einen Fehler wirft
        (checkInput.validateEmail as jest.Mock).mockImplementation(() => {
            throw new Error(errorMessage);
        });

        // Mocken des Models zur Überprüfung, ob es NICHT aufgerufen wird
        (ParticipantModel.findByIdAndUpdate as jest.Mock).mockResolvedValue({});

        // ACT
        await updateParticipant(mockReq, mockRes);

        // ASSERT
        // 1. Prüfe den HTTP-Status und die Fehlermeldung
        expect(mockRes.status).toHaveBeenCalledWith(400);
        expect(mockRes.json).toHaveBeenCalledWith({ message: errorMessage });

        // 2. WICHTIG: Prüfe, ob die Datenbankfunktion NICHT aufgerufen wurde
        expect(ParticipantModel.findByIdAndUpdate).not.toHaveBeenCalled();
    });

    it("should delete a participant", async () => {
        mockReq = { params: { id: "1" } };
        (ParticipantModel.findByIdAndDelete as jest.Mock).mockResolvedValue(true);

        await deleteParticipant(mockReq as Request, mockRes as Response);

        expect(mockRes.status).toHaveBeenCalledWith(200);
    });
});
