import {
    getAllEvents,
    getEventById,
    createEvent,
    updateEvent,
    deleteEvent,
    addTagtoEvent,
    removeTagFromEvent,
    addParticipantToEvent,
    removeParticipantFromEvent,
    getParticipantsOfEvent,
} from "../../controllers/event.controller" ;
import EventModel from "../../models/event.model";
import { TagModel } from "../../models/tag.model";
import { ParticipantModel } from "../../models/participant.model";
import { Request, Response,  } from "express";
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
// Mock der Models
jest.mock("../../models/event.model");
jest.mock("../../models/tag.model");
jest.mock("../../models/participant.model");

const mockResponse = () => {
    const res: Partial<Response> = {};
    res.status = jest.fn().mockReturnThis();
    res.json = jest.fn().mockReturnThis();
    return res as Response;
};
// Hilfsfunktion zum Erstellen eines simulierten Request-Objekts
// Es akzeptiert optionale Body-Daten und URL-Parameter
const mockRequest = (body: any = {}, params: any = {}): Request => {
    const req: Partial<Request> = {};
    req.body = body;
    req.params = params; // TypeScript will now infer the correct required type here
    return req as Request; // Final cast tells TypeScript "trust me, this is a Request object"
};

beforeEach(() => {
    jest.clearAllMocks(); // setzt alle jest.fn()-Mocks zurück:
});

describe(" Event Controller Unit Tests", () => {
    //  GET ALL
    it("should return all events", async () => {
        (EventModel.find as jest.Mock).mockReturnValue({
            populate: jest.fn().mockResolvedValue([{ title: "Event 1" }]),
        });
        const req = {} as Request;
        const res = mockResponse();

        await getAllEvents(req, res);
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith([{ title: "Event 1" }]);
    });

    // GET BY ID
    it("should return event by ID", async () => {
        const req = { params: { id: "123" } } as unknown as Request;
        const res = mockResponse();
        (EventModel.findById as jest.Mock).mockReturnValue({
            populate: jest.fn().mockResolvedValue({ _id: "123", title: "Event A" }),
        });

        await getEventById(req, res);
        expect(res.status).toHaveBeenCalledWith(200);
    });

    it("should return 404 if event not found", async () => {
        const req = { params: { id: "123" } } as unknown as Request;
        const res = mockResponse();
        (EventModel.findById as jest.Mock).mockReturnValue({
            populate: jest.fn().mockResolvedValue(null),
        });

        await getEventById(req, res);
        expect(res.status).toHaveBeenCalledWith(404);
    });


        // SUCCESS PATH (Updated: checks for sanitization)
    // Gehen Sie davon aus, dass Sie die Mocks für req/res/checkInput und das Model wie besprochen initialisiert haben.

// Fügen Sie diesen Mock VOR dem 'it'-Block hinzu, um den Konstruktor-Aufruf zu verfolgen
    const ModelConstructorMock = jest.fn();

    it("should create new event with sanitized data and return 200", async () => {
        // Arrange
        const cleanTitle = "Clean Title";
        const cleanDate = new Date('2025-12-01');
        const cleanLocation = "Clean Location"; // Angenommen
        const cleanImage = ""; // Angenommen

        // Simulieren Sie die dirty Eingabe (sicherstellen, dass alle Pflichtfelder enthalten sind)
        const req = mockRequest({
            title: "Dirty Title",
            date: "2025-12-01",
            location: " Dirty Location ",
            image: " " // Angenommen
        });
        const res = mockResponse();

        // 1. Mock: Validierung soll saubere Daten zurückgeben
        (checkInput.validateTitle as jest.Mock).mockReturnValue(cleanTitle);
        (checkInput.validateDate as jest.Mock).mockReturnValue(cleanDate);
        (checkInput.validateLocation as jest.Mock).mockReturnValue(cleanLocation);
        (checkInput.validateImage as jest.Mock).mockReturnValue(cleanImage); // Muss ebenfalls gemockt werden

        // 2. Mock: Simulieren der Speicherung
        const savedEvent = {
            title: cleanTitle,
            date: cleanDate,
            location: cleanLocation,
            image: cleanImage
        };
        const saveMock = jest.fn().mockResolvedValue(savedEvent);

        // NEU: Mocken des Model-Konstruktors
        (EventModel as unknown as jest.Mock).mockImplementation((data) => {
            ModelConstructorMock(data); // Zeichnet die dem Konstruktor übergebenen Daten auf
            return {
                save: saveMock,
            };
        });

        // Act
        await createEvent(req, res);

        // Assert
        // Prüfe, ob die Validierungsfunktionen mit der rohen Eingabe aufgerufen wurden
        expect(checkInput.validateTitle).toHaveBeenCalledWith("Dirty Title");

        // NEU: Prüfe, ob der Konstruktor (Model-Initialisierung) mit den BEREINIGTEN Daten aufgerufen wurde
        expect(ModelConstructorMock).toHaveBeenCalledWith(expect.objectContaining({
            title: cleanTitle,
            date: cleanDate,
            location: cleanLocation,
            image: cleanImage,
        }));

        // Prüfe, ob save() auf dem Model aufgerufen wurde
        expect(saveMock).toHaveBeenCalled();

        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith(savedEvent);
    });


    describe('updateEvent', () => {
        // SUCCESS PATH (Updated: checks for sanitization)
        it("should update existing event with sanitized data and return 200", async () => {
            // Arrange
            const cleanTitle = "Updated and Clean";
            const req = mockRequest({ title: "  <h1>Updated</h1>  " }, { id: "1" });
            const res = mockResponse();

            // Mock, dass die Validierung erfolgreich ist und saubere Daten zurückgibt
            (checkInput.validateTitle as jest.Mock).mockReturnValue(cleanTitle);

            (EventModel.findByIdAndUpdate as jest.Mock).mockResolvedValue({ title: cleanTitle });

            // Act
            await updateEvent(req, res);

            // Assert
            expect(checkInput.validateTitle).toHaveBeenCalledWith("  <h1>Updated</h1>  ");
            // Prüfen, ob die Datenbankfunktion mit den bereinigten Daten aufgerufen wurde
            expect(EventModel.findByIdAndUpdate).toHaveBeenCalledWith("1", { title: cleanTitle }, expect.anything());
            expect(res.status).toHaveBeenCalledWith(200);
        });

        // FAILURE PATH (Invalid Data)
        it("should return 400 if validation fails during update", async () => {
            // Arrange
            const req = mockRequest({ date: "not-a-date" }, { id: "1" });
            const res = mockResponse();
            const errorMessage = "Invalid date.";

            // Mock, dass die Validierung fehlschlägt
            (checkInput.validateDate as jest.Mock).mockImplementation(() => {
                throw new Error(errorMessage);
            });

            // Act
            await updateEvent(req, res);

            // Assert
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ message: errorMessage }));
            // Stellen Sie sicher, dass keine Datenbankoperation versucht wurde
            expect(EventModel.findByIdAndUpdate).not.toHaveBeenCalled();
        });
    });

    it("should return 404 if update target not found", async () => {
        const req = { params: { id: "1" }, body: {} } as any;
        const res = mockResponse();
        (EventModel.findByIdAndUpdate as jest.Mock).mockResolvedValue(null);

        await updateEvent(req, res);
        expect(res.status).toHaveBeenCalledWith(404);
    });

    //  DELETE
    it("should delete event", async () => {
        const req = { params: { id: "1" } } as any;
        const res = mockResponse();
        (EventModel.findByIdAndDelete as jest.Mock).mockResolvedValue({ _id: "1" });

        await deleteEvent(req, res);
        expect(res.status).toHaveBeenCalledWith(200);
    });

    it("should return 404 if delete target not found", async () => {
        const req = { params: { id: "1" } } as any;
        const res = mockResponse();
        (EventModel.findByIdAndDelete as jest.Mock).mockResolvedValue(null);

        await deleteEvent(req, res);
        expect(res.status).toHaveBeenCalledWith(404);
    });

    //  TAG hinzufügen
    it("should add tag to event", async () => {
        const req = { params: { eventId: "1", tagId: "2" } } as any;
        const res = mockResponse();

        const event = { _id: "1", tags: [], save: jest.fn() };
        const tag = { _id: "2", relatedEvents: [], save: jest.fn() };

        (EventModel.findById as jest.Mock).mockResolvedValue(event);
        (TagModel.findById as jest.Mock).mockResolvedValue(tag);

        await addTagtoEvent(req, res);
        expect(event.save).toHaveBeenCalled();
        expect(tag.save).toHaveBeenCalled();
        expect(res.status).toHaveBeenCalledWith(200);
    });

    //  TAG entfernen
    it("should remove tag from event", async () => {
        const req = { params: { eventId: "1", tagId: "2" } } as any;
        const res = mockResponse();

        const event = { _id: "1", tags: ["2"], save: jest.fn() };
        const tag = { _id: "2", relatedEvents: ["1"], save: jest.fn() };

        (EventModel.findById as jest.Mock).mockResolvedValue(event);
        (TagModel.findById as jest.Mock).mockResolvedValue(tag);

        await removeTagFromEvent(req, res);
        expect(event.save).toHaveBeenCalled();
        expect(tag.save).toHaveBeenCalled();
    });

    //  PARTICIPANT hinzufügen
    it("should add participant to event", async () => {
        const req = { params: { eventId: "1", participantId: "2" } } as any;
        const res = mockResponse();

        const event = { _id: "1", participants: [], save: jest.fn() };
        const participant = { _id: "2", events: [], save: jest.fn() };

        (EventModel.findById as jest.Mock).mockResolvedValue(event);
        (ParticipantModel.findById as jest.Mock).mockResolvedValue(participant);

        await addParticipantToEvent(req, res);
        expect(event.save).toHaveBeenCalled();
        expect(participant.save).toHaveBeenCalled();
    });

    //  PARTICIPANT entfernen
    it("should remove participant from event", async () => {
        const req = { params: { eventId: "1", participantId: "2" } } as any;
        const res = mockResponse();

        const event = { _id: "1", participants: ["2"], save: jest.fn() };
        const participant = { _id: "2", events: ["1"], save: jest.fn() };

        (EventModel.findById as jest.Mock).mockResolvedValue(event);
        (ParticipantModel.findById as jest.Mock).mockResolvedValue(participant);

        await removeParticipantFromEvent(req, res);
        expect(event.save).toHaveBeenCalled();
        expect(participant.save).toHaveBeenCalled();
    });

    //  GET PARTICIPANTS of event
    it("should return participants of event", async () => {
        const req = { params: { id: "1" } } as any;
        const res = mockResponse();
        (EventModel.findById as jest.Mock).mockReturnValue({
            populate: jest.fn().mockResolvedValue({
                _id: "1",
                title: "Event 1",
                participants: [{ name: "John" }],
            }),
        });

        await getParticipantsOfEvent(req, res);
        expect(res.status).toHaveBeenCalledWith(200);
    });
});


