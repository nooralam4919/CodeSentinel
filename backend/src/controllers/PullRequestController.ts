import { Request, Response } from "express";
import { asyncHandler }                from "../utils/asynHandle.js";
import { ApiError }                    from "../utils/ApiError.js";
import { ApiResponse }                 from "../utils/ApiResponse.js";
import { getPullRequestsForProject }   from "../services/PullRequestService.js";

export const getPullRequests = asyncHandler(async (req: Request, res: Response) => {
    const { projectId } = req.params;
    const userId        = req.userId;

    if (!projectId) throw new ApiError(400, "projectId is required");
    if (!userId)    throw new ApiError(401, "User is not authenticated");

    console.log("Fetching PRs for project:", projectId);

    const pullRequests = await getPullRequestsForProject(projectId, userId);

    return res.status(200).json(
        new ApiResponse(200, pullRequests, "Pull requests fetched successfully")
    );
});
