import { generateText, Output } from "ai";
import { z } from "zod";
import { judgeModel } from "./models.js";
import { JUDGE_MAX_OUTPUT_TOKENS } from "./config.js";
import type { CandidateAnswer } from "./types.js";

const RankingSchema = z.object({
	rank: z.number(),
	llm_id: z.string(),
	reason_for_ranking: z.string(),
});

const OutputSchema = z.object({
	final_answer: z.string(),
	rankings: z.array(RankingSchema),
});

export type Verdict = z.infer<typeof OutputSchema>;

export async function judge(
	question: string,
	answers: CandidateAnswer[],
): Promise<Verdict> {
	const usable = answers.filter(
		(a): a is CandidateAnswer & { answer: string } => !!a.answer,
	);

	if (usable.length === 0) {
		throw new Error("No candidate produced an answer to judge.");
	}
	if (usable.length === 1) {
		return {
			final_answer: usable[0].answer,
			rankings: [
				{
					rank: 1,
					llm_id: usable[0].name,
					reason_for_ranking: "Only one candidate returned a valid answer.",
				},
			],
		};
	}

	const candidateBlock = usable
		.map((a) => `### ${a.name}\n${a.answer}`)
		.join("\n\n");

	const prompt = `You are judging answers from ${usable.length} AI models to the same question.

Question: ${question}

${candidateBlock}

Do these things:
1. Rank all ${usable.length} answers from best (rank 1) to worst, evaluating for accuracy, clarity, and helpfulness. Give a brief reason for each ranking, referencing the candidate by its name (llm_id).
2. Write a final_answer that is your own refined response to the question — synthesized after comparing all candidate answers, keeping their strongest parts and correcting any weaknesses. Do not simply copy one candidate's answer verbatim; produce the best possible answer informed by all of them.
3. You should just output the refined answer. Do not add any extra text to the response and do not ask any follow up questions.
4. You should try to answer the question in minimal words possible. Simply deny the user's request in case you think the output text is gonna take more than 200 words.
`;

	const { output } = await generateText({
		model: judgeModel,
		prompt,
		maxOutputTokens: JUDGE_MAX_OUTPUT_TOKENS,
		output: Output.object({ schema: OutputSchema }),
	});

	return output;
}
