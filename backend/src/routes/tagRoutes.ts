// src/routes/tagRoutes.ts
import { Router } from "express";
import { getAllTags, createTag,updateTag, deleteTag } from "../controllers/tagController";

const router = Router();

router.get("/", getAllTags);
router.post("/", createTag);
router.put("/:id", updateTag);
router.delete("/:id", deleteTag);

export default router;
