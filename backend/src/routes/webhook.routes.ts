import { Router } from "express";
import { WebhookController } from "../controllers/WebhookController.js";
import { getPullRequests }   from "../controllers/PullRequestController.js";
import { verifyJWT }         from "../middleware/auth.middleware.js";

const router = Router();

// GitHub calls this — no JWT, signature verified inside WebhookController
router.route("/github").post(WebhookController);

// Frontend calls this to list PRs for a project
router.route("/pullrequests/:projectId").get(verifyJWT, getPullRequests);

export default router;
