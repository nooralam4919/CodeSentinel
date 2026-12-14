import fs from "fs/promises";

type ChunkResult = {
    filePath: string;
    chunks:   string[];
};

// Returns an array that keeps filePath alongside chunks so the caller
// never has to guess which result belongs to which file.
// This prevents index-mismatch bugs when empty files are skipped.
export const Chunking = async (files: string[]): Promise<ChunkResult[]> => {

    const results: ChunkResult[] = [];

    for (const file of files) {

        const content = await fs.readFile(file, "utf-8");

        // Skip empty files — the review engine rejects empty content
        if (!content || content.trim().length === 0) {
            console.log("Skipping empty file:", file);
            continue;
        }

        const response = await fetch(
            "http://review-engine:9000/RAG/process",
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ filePath: file, content }),
            }
        );

        if (!response.ok) {
            const errorText = await response.text();
            console.log("Review Engine Error:", response.status, errorText);
            throw new Error(`Review Engine failed: ${response.status}`);
        }

        const result = await response.json();

        results.push({
            filePath: file,
            chunks:   result.chunks ?? [],
        });
    }

    return results;
};
