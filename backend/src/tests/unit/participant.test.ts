import { Request, Response } from "express";
import { getAllParticipants,
        getParticipantById,
        createParticipant,
        updateParticipant,
        deleteParticipant } from "../../controllers/participantController";
import { ParticipantModel } from "../../models/participant.model";
import EventModel from "../../models/event.model";
import {getEventById} from "../../controllers/event.controller";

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



    it("should create a participant", async () => {
        mockReq = { body: { name: "Alice" } };
        const created = { _id: "1", name: "Alice" };
        (ParticipantModel.create as jest.Mock).mockResolvedValue(created);

        await createParticipant(mockReq as Request, mockRes as Response);

        expect(mockRes.status).toHaveBeenCalledWith(201);
        expect(mockRes.json).toHaveBeenCalledWith(created);
    });

    it("should update a participant", async () => {
        mockReq = { params: { id: "1" }, body: { name: "Updated" } };
        const updated = { _id: "1", name: "Updated" };
        (ParticipantModel.findByIdAndUpdate as jest.Mock).mockResolvedValue(updated);

        await updateParticipant(mockReq as Request, mockRes as Response);

        expect(mockRes.status).toHaveBeenCalledWith(200);
        expect(mockRes.json).toHaveBeenCalledWith(updated);
    });

    it("should delete a participant", async () => {
        mockReq = { params: { id: "1" } };
        (ParticipantModel.findByIdAndDelete as jest.Mock).mockResolvedValue(true);

        await deleteParticipant(mockReq as Request, mockRes as Response);

        expect(mockRes.status).toHaveBeenCalledWith(200);
    });
});
