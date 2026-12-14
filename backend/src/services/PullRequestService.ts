import prisma from "../lib/prisma.js";

// Fetch the list of open PRs for a repo using the owner's stored GitHub token.
// We look up the GithubAccount so we don't need the token in the request.
export async function getPullRequestsForProject(projectId: string, userId: string) {

    const project = await prisma.project.findFirst({
        where: { id: projectId, ownerId: userId },
        include: {
            owner: {
                include: { githubAccount: true },
            },
        },
    });

    if (!project) {
        throw new Error("Project not found");
    }

    const accessToken = project.owner.githubAccount?.accessToken;

    if (!accessToken) {
        throw new Error("No GitHub account connected — please log in with GitHub");
    }

    // Extract owner/repo from the stored clone URL
    // e.g. https://github.com/nooralam/my-app.git → nooralam/my-app
    const repoFullName = project.repositoryUrl
        .replace("https://github.com/", "")
        .replace(".git", "");

    const url = `https://api.github.com/repos/${repoFullName}/pulls?state=open&per_page=20`;

    const response = await fetch(url, {
        headers: {
            Authorization: `Bearer ${accessToken}`,
            Accept:        "application/vnd.github+json",
        },
    });

    if (!response.ok) {
        const err = await response.text();
        throw new Error(`GitHub API error: ${response.status} — ${err}`);
    }

    const prs = await response.json();

    // Return only the fields the frontend needs
    return prs.map((pr: any) => ({
        number:    pr.number,
        title:     pr.title,
        state:     pr.state,
        url:       pr.html_url,
        author:    pr.user?.login,
        createdAt: pr.created_at,
        updatedAt: pr.updated_at,
        headRef:   pr.head?.ref,
        baseRef:   pr.base?.ref,
    }));
}
