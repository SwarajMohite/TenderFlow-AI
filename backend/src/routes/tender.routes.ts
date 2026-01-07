import { Router } from "express";
import {
	createTender,
	extractTenderSections,
	getTenderMeta,
	getTenderSections,
	listTenderSummaries,
	updateTender,
} from "../controllers/tender.controller";

const router = Router();

router.post("/", createTender);
router.get("/", listTenderSummaries);
router.get("/:tenderId/sections", getTenderSections);
router.post("/:tenderId/sections/extract", extractTenderSections);
router.get("/:tenderId", getTenderMeta);
router.patch("/:tenderId", updateTender);

export default router;
