import { Router } from "express";
import { protect } from "../middleware/auth.js";
import {
  testGemini,
  askFinWise,
} from "../controllers/aicontroller.js";

const router = Router();

router.use(protect);

router.get("/test", testGemini);
router.post("/ask", askFinWise);

export default router;