import { Router } from "express";
import { analyzeCompleteTender, analyzeSection, askQuestion } from "../controllers/ai.controller";

const router = Router();

router.post("/section-analysis", analyzeSection);
router.post("/question", askQuestion);
router.post("/complete-analysis", analyzeCompleteTender);

export default router;
