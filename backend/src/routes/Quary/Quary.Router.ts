import { Router }                from "express";
import { QuaryRouterController } from "../../controllers/Qury_Controller/Quary.Controller.js";
import { verifyJWT }             from "../../middleware/auth.middleware.js";

const router = Router();

// verifyJWT added — unauthenticated callers must not consume LLM credits
router.route("/query").post(verifyJWT, QuaryRouterController);

export default router;
