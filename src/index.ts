import { input, select } from "@inquirer/prompts";
import dotenv from "dotenv";
import { getCandidateAnswers } from "./getCandidateAnswers.js";
import { judge } from "./judge.js";

dotenv.config();

async function runOnce() {
	const question = await input({ message: "Ask a question:" });

	console.log("\nAsking OpenAI, Gemini, and Claude...\n");
	const answers = await getCandidateAnswers(question);

	for (const a of answers) {
		console.log(`--- ${a.name} ---`);
		console.log(a.error ? `(error) ${a.error}` : a.answer);
		console.log();
	}

	console.log("Judging answers...\n");
	const verdict = await judge(question, answers);

	console.log("Rankings:");
	for (const r of [...verdict.rankings].sort((a, b) => a.rank - b.rank)) {
		console.log(`  ${r.rank}. ${r.llm_id} — ${r.reason_for_ranking}`);
	}

	console.log("\nFinal answer:");
	console.log(verdict.final_answer);
}

async function main() {
	while (true) {
		await runOnce();

		const next = await select({
			message: "\nWhat next?",
			choices: [
				{ name: "Ask another question", value: "again" },
				{ name: "Exit", value: "exit" },
			],
		});

		if (next === "exit") break;
		console.log();
	}
}

main().catch((err) => {
	console.error("Fatal error:", err instanceof Error ? err.message : err);
	process.exitCode = 1;
});
