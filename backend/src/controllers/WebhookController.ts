import { Request, Response } from "express";
import crypto from "crypto";
import { handlePullRequestWebhook } from "../services/WebhookService.js";

// Verify the webhook came from GitHub and not someone else.
// GitHub signs every request using GITHUB_WEBHOOK_SECRET.
function verifyGithubSignature(payload: string, signature: string): boolean {
    const secret = process.env.GITHUB_WEBHOOK_SECRET;

    if (!secret) {
        console.log("GITHUB_WEBHOOK_SECRET is not set — skipping signature check");
        return true;
    }

    const expected = "sha256=" + crypto
        .createHmac("sha256", secret)
        .update(payload)
        .digest("hex");

    // Use timingSafeEqual to prevent timing attacks
    return crypto.timingSafeEqual(
        Buffer.from(signature),
        Buffer.from(expected)
    );
}

export const WebhookController = async (req: Request, res: Response): Promise<void> => {
    try {
        const signature = req.headers["x-hub-signature-256"] as string;
        const event     = req.headers["x-github-event"]       as string;

        // Verify signature before doing anything
        if (signature) {
            const payload = JSON.stringify(req.body);
            const valid   = verifyGithubSignature(payload, signature);

            if (!valid) {
                console.log("Webhook signature mismatch — request rejected");
                res.status(401).json({ message: "Invalid signature" });
                return;
            }
        }

        // We only care about pull_request events
        if (event !== "pull_request") {
            res.status(200).json({ message: "Event ignored" });
            return;
        }

        const { action, pull_request, repository } = req.body;

        // Only process when a PR is opened or new commits are pushed
        if (action !== "opened" && action !== "synchronize") {
            res.status(200).json({ message: "Action ignored" });
            return;
        }

        console.log(`PR #${pull_request.number} ${action} on ${repository.full_name}`);

        // Acknowledge GitHub immediately — webhook must respond within 10 seconds.
        // The actual review runs in the background.
        res.status(200).json({ message: "Webhook received" });

        // Run the review after responding so GitHub doesn't time out
        await handlePullRequestWebhook({
            repoFullName: repository.full_name,
            pullNumber:   pull_request.number,
            headSha:      pull_request.head.sha,
            baseRef:      pull_request.base.ref,
            headRef:      pull_request.head.ref,
            repoCloneUrl: repository.clone_url,
        });

    } catch (error: any) {
        console.error("WebhookController error:", error.message);
        // Response already sent above, just log the error
    }
};
