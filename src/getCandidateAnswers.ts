import { generateText } from "ai";
import { candidates } from "./models.js";
import type { CandidateAnswer } from "./types.js";

export async function getCandidateAnswers(
	question: string,
): Promise<CandidateAnswer[]> {
	return Promise.all(
		candidates.map(async ({ name, model }): Promise<CandidateAnswer> => {
			try {
				const { text } = await generateText({
					model,
					prompt: question,
					maxOutputTokens: 1024,
				});
				return { name, answer: text };
			} catch (err) {
				return {
					name,
					error: err instanceof Error ? err.message : String(err),
				};
			}
		}),
	);
}
