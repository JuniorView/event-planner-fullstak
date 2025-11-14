import { Request, Response } from "express";
import { getAllTags, createTag, updateTag, deleteTag } from "../../controllers/tagController";
import { TagModel } from "../../models/tag.model";
import * as checkInput from "../../../src/middleware/checkInputs"
jest.mock("../../models/tag.model");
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


describe("Tag Controller - Unit Tests", () => {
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

    it("should get all tags", async () => {
        const mockTags = [{ name: "TestTag", color: "#ff0000" }];
        (TagModel.find as jest.Mock).mockReturnValue({
            populate: jest.fn().mockResolvedValue(mockTags),
        });

        await getAllTags(mockReq as Request, mockRes as Response);

        expect(mockRes.status).toHaveBeenCalledWith(200);
        expect(mockRes.json).toHaveBeenCalledWith(mockTags);
    });

    // Fügen Sie DIESEN MOCK VOR dem 'it'-Block hinzu
    const ModelConstructorMock = jest.fn();

    it("should create a tag with sanitized data and return 201", async () => {
        // ARRANGE: Bereinigte Daten (nach Validierung)
        const cleanName = "Important";
        const cleanColor = "red";
        const tagId = "tag-123";

        // Die Daten, die der Model-Konstruktor erhalten soll
        const validatedData = {
            name: cleanName,
            color: cleanColor,
            relatedEvents: []
        };
        const createdTag = { _id: tagId, ...validatedData };

        // 1. REQUEST-Objekt definieren: Sende "unsaubere" Daten (Trimmen/Großbuchstaben)
        const mockReq = {
            body: { name: "  Important  ", color: " RED " }
        } as unknown as Request;

        // 2. RESPONSE-Objekt definieren
        const mockRes = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn().mockReturnThis(),
        } as unknown as Response;

        // 3. Mock: Validierung soll Erfolg zurückgeben (bereinigte Daten)
        (checkInput.validateTagName as jest.Mock).mockReturnValue(cleanName);
        (checkInput.validateTagColor as jest.Mock).mockReturnValue(cleanColor);

        // 4. Mock: Datenbank-Speicherung soll erfolgreich sein
        const saveMock = jest.fn().mockResolvedValue(createdTag);

        // NEU: Mocken des Model-Konstruktors
        (TagModel as unknown as jest.Mock).mockImplementation((data) => {
            ModelConstructorMock(data); // <- Zeichnet die Daten auf, die der Controller übergibt
            return {
                save: saveMock,
            };
        });

        // ACT
        await createTag(mockReq, mockRes);

        // ASSERT
        // Prüfe, ob die Validierungsfunktionen mit der rohen Eingabe aufgerufen wurden
        expect(checkInput.validateTagName).toHaveBeenCalledWith("  Important  ");
        expect(checkInput.validateTagColor).toHaveBeenCalledWith(" RED ");

        // KORRIGIERTE ASSERTION: Prüfe, ob der KONSTRUKTOR mit den BEREINIGTEN Daten aufgerufen wurde
        expect(ModelConstructorMock).toHaveBeenCalledWith(expect.objectContaining(validatedData));

        // Prüfe, ob save() auf dem Model aufgerufen wurde (ohne Argumente)
        expect(saveMock).toHaveBeenCalled();

        expect(mockRes.status).toHaveBeenCalledWith(201);
        expect(mockRes.json).toHaveBeenCalledWith(createdTag);
    });

    it("should return 400 if validation fails (e.g., invalid color) and prevent tag creation", async () => {
        // ARRANGE
        const errorMessage = "Color must be a hexadecimal color code (e.g., #FF0000) or a color name.";

        // 1. REQUEST-Objekt definieren: Sende ungültige Farbe
        const mockReq = {
            body: { name: "Test Tag", color: "" } // Leerer String löst Fehler aus
        } as unknown as Request;

        // 2. RESPONSE-Objekt definieren
        const mockRes = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn().mockReturnThis(),
        } as unknown as Response;

        // 3. Mock: Erzwinge, dass die Validierungsfunktion einen Fehler wirft
        (checkInput.validateTagColor as jest.Mock).mockImplementation(() => {
            throw new Error(errorMessage);
        });

        // Mocken des Models zur Überprüfung, ob es NICHT aufgerufen wird
        const saveMock = jest.fn().mockResolvedValue({});
        (TagModel as unknown as jest.Mock).mockImplementation(() => ({
            save: saveMock,
        }));

        // ACT
        await createTag(mockReq, mockRes);

        // ASSERT
        // 1. Prüfe den HTTP-Status und die Fehlermeldung
        expect(mockRes.status).toHaveBeenCalledWith(400);
        expect(mockRes.json).toHaveBeenCalledWith({ message: errorMessage });

        // 2. WICHTIG: Prüfe, ob die Datenbankfunktion NICHT aufgerufen wurde
        expect(saveMock).not.toHaveBeenCalled();
    });

    it("should update a tag with sanitized data and return 200", async () => {
        // ARRANGE
        const tagId = "tag-123";
        const cleanName = "Updated Name Clean";
        const cleanColor = "green"; // Bereinigter Farbname

        const updatedTag = { _id: tagId, name: cleanName, color: cleanColor };

        // 1. REQUEST-Objekt definieren: Sende "unsaubere" Daten
        const mockReq = {
            params: { id: tagId },
            body: { name: "  Updated Name Clean  ", color: " GREEN " }
        } as unknown as Request;

        // 2. RESPONSE-Objekt definieren
        const mockRes = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn().mockReturnThis(),
        } as unknown as Response;

        // 3. Mock: Validierung soll Erfolg zurückgeben (bereinigte Daten)
        (checkInput.validateTagName as jest.Mock).mockReturnValue(cleanName);
        (checkInput.validateTagColor as jest.Mock).mockReturnValue(cleanColor);

        // 4. Mock: Datenbank-Update soll erfolgreich sein
        (TagModel.findByIdAndUpdate as jest.Mock).mockResolvedValue(updatedTag);

        // ACT
        await updateTag(mockReq, mockRes);

        // ASSERT
        // Prüfe, ob die Validierungsfunktionen aufgerufen wurden
        expect(checkInput.validateTagName).toHaveBeenCalledWith("  Updated Name Clean  ");

        // Prüfe, ob das Model mit den BEREINIGTEN Daten aufgerufen wurde
        expect(TagModel.findByIdAndUpdate).toHaveBeenCalledWith(
            tagId,
            { name: cleanName, color: cleanColor }, // Muss die bereinigten Daten verwenden
            expect.any(Object)
        );

        expect(mockRes.status).toHaveBeenCalledWith(200);
        expect(mockRes.json).toHaveBeenCalledWith(updatedTag);
    });

    it("should return 400 if validation fails during update and prevent database call", async () => {
        // ARRANGE
        const tagId = "tag-123";
        const errorMessage = "Tag name must not exceed 50 characters.";

        // 1. REQUEST-Objekt definieren: Sende ungültige Daten (z.B. zu langer Name)
        const mockReq = {
            params: { id: tagId },
            body: { name: "A".repeat(100) } // Name, der die Längenprüfung fehlschlagen lässt
        } as unknown as Request;

        // 2. RESPONSE-Objekt definieren
        const mockRes = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn().mockReturnThis(),
        } as unknown as Response;

        // 3. Mock: Erzwinge, dass die Validierungsfunktion einen Fehler wirft
        (checkInput.validateTagName as jest.Mock).mockImplementation(() => {
            throw new Error(errorMessage);
        });

        // Mocken des Models zur Überprüfung, ob es NICHT aufgerufen wird
        (TagModel.findByIdAndUpdate as jest.Mock).mockResolvedValue({});

        // ACT
        await updateTag(mockReq, mockRes);

        // ASSERT
        // 1. Prüfe den HTTP-Status und die Fehlermeldung
        expect(mockRes.status).toHaveBeenCalledWith(400);
        expect(mockRes.json).toHaveBeenCalledWith({ message: errorMessage });

        // 2. WICHTIG: Prüfe, ob die Datenbankfunktion NICHT aufgerufen wurde
        expect(TagModel.findByIdAndUpdate).not.toHaveBeenCalled();
    });

    it("should delete a tag", async () => {
        mockReq = { params: { id: "1" } };
        (TagModel.findByIdAndDelete as jest.Mock).mockResolvedValue(true);

        await deleteTag(mockReq as Request, mockRes as Response);

        expect(mockRes.status).toHaveBeenCalledWith(200);
        expect(mockRes.json).toHaveBeenCalledWith({ message: "Tag deleted" });
    });
});
