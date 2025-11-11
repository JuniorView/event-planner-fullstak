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
import { Request, Response } from "express";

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

    //  CREATE
    it("should create new event", async () => {
        const req = { body: { title: "New Event" } } as Request;
        const res = mockResponse();

        (EventModel as unknown as jest.Mock).mockImplementation(() => ({
            save: jest.fn().mockResolvedValue({ title: "New Event" }),
        }));

        await createEvent(req, res);
        expect(res.status).toHaveBeenCalledWith(200);
    });

    //  UPDATE
    it("should update existing event", async () => {
        const req = { params: { id: "1" }, body: { title: "Updated" } } as any;
        const res = mockResponse();

        (EventModel.findByIdAndUpdate as jest.Mock).mockResolvedValue({ title: "Updated" });

        await updateEvent(req, res);
        expect(res.status).toHaveBeenCalledWith(200);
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


