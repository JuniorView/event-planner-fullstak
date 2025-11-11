import { Request, Response } from "express";
import { getAllTags, createTag, updateTag, deleteTag } from "../../controllers/tagController";
import { TagModel } from "../../models/tag.model";

jest.mock("../../models/tag.model");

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

    it("should create a tag", async () => {
        mockReq = { body: { name: "Important", color: "#00ff00" } };
        const saved = { _id: "1", name: "Important", color: "#00ff00" };
        (TagModel as any).mockImplementation(() => ({
            save: jest.fn().mockResolvedValue(saved),
        }));

        await createTag(mockReq as Request, mockRes as Response);

        expect(mockRes.status).toHaveBeenCalledWith(201);
        expect(mockRes.json).toHaveBeenCalledWith(saved);
    });

    it("should update a tag", async () => {
        mockReq = { params: { id: "1" }, body: { name: "UpdatedTag", color: "#123456" } };
        const updated = { _id: "1", name: "UpdatedTag", color: "#123456" };
        (TagModel.findByIdAndUpdate as jest.Mock).mockResolvedValue(updated);

        await updateTag(mockReq as Request, mockRes as Response);

        expect(mockRes.status).toHaveBeenCalledWith(200);
        expect(mockRes.json).toHaveBeenCalledWith(updated);
    });

    it("should delete a tag", async () => {
        mockReq = { params: { id: "1" } };
        (TagModel.findByIdAndDelete as jest.Mock).mockResolvedValue(true);

        await deleteTag(mockReq as Request, mockRes as Response);

        expect(mockRes.status).toHaveBeenCalledWith(200);
        expect(mockRes.json).toHaveBeenCalledWith({ message: "Tag deleted" });
    });
});
