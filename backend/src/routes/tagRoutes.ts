// src/routes/tagRoutes.ts
import { Router } from "express";
import { getAllTags, createTag,updateTag,getTagById, deleteTag } from "../controllers/tagController";

const router = Router();

router.get("/", getAllTags);
router.get("/:id",getTagById );
router.post("/", createTag);
router.put("/:id", updateTag);
router.delete("/:id", deleteTag);

export default router;
