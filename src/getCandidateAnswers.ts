import { generateText } from "ai";
import { candidates } from "./models.js";
import { CANDIDATE_MAX_OUTPUT_TOKENS, MAX_QUESTION_CHARS } from "./config.js";
import type { CandidateAnswer } from "./types.js";

export async function getCandidateAnswers(
	question: string,
): Promise<CandidateAnswer[]> {

	if (question.length > MAX_QUESTION_CHARS) {
		throw new Error(
			`PLease keep your question under the ${MAX_QUESTION_CHARS}-character limit.`,
		);
	}

	return Promise.all(
		candidates.map(async ({ name, model }): Promise<CandidateAnswer> => {
			try {
				const { text } = await generateText({
					model,
					prompt: `
					You are a helpful assistant who answers user's question in a simple way and use minimal words.
					You should just answer in the required format. Do not add any extra text to the response and do not ask any follow up questions.
					You should try to answer the question in minimal words possible. Simply deny the user's request in case you think the output text is gonna take more than 200 words.
					
					User question:
					${question}
					`,
					maxOutputTokens: CANDIDATE_MAX_OUTPUT_TOKENS,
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
