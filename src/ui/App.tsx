import React, { useState } from "react";
import { Box, Text, useApp } from "ink";
import TextInput from "ink-text-input";
import SelectInput from "ink-select-input";
import Spinner from "ink-spinner";
import { getCandidateAnswers } from "../getCandidateAnswers.js";
import { judge } from "../judge.js";
import { MAX_QUESTION_CHARS } from "../config.js";
import { renderMarkdown } from "./markdown.js";
import type { CandidateAnswer } from "../types.js";
import type { Verdict } from "../judge.js";

type Stage = "question" | "loading";

export default function App() {
	const { exit } = useApp();
	const [stage, setStage] = useState<Stage>("question");
	const [question, setQuestion] = useState("");
	const [answers, setAnswers] = useState<CandidateAnswer[]>([]);
	const [verdict, setVerdict] = useState<Verdict | null>(null);
	const [error, setError] = useState<string | null>(null);

	const overLimit = question.length > MAX_QUESTION_CHARS;
	const canSubmit = question.trim().length > 0 && !overLimit;

	async function run(q: string) {
		setError(null);
		setAnswers([]);
		setVerdict(null);
		setStage("loading");

		try {
			// Show the 3 candidate answers the moment they're all ready —
			// don't wait for the judge call before rendering them.
			const a = await getCandidateAnswers(q);
			setAnswers(a);

			const v = await judge(q, a);
			setVerdict(v);
		} catch (err) {
			setError(err instanceof Error ? err.message : String(err));
			setStage("question");
		}
	}

	function reset() {
		setQuestion("");
		setAnswers([]);
		setVerdict(null);
		setError(null);
		setStage("question");
	}

	return (
		<Box flexDirection="column" paddingX={1}>
			<Box marginBottom={1}>
				<Text bold color="cyan">
					ai-eval-cli
				</Text>
			</Box>

			{stage === "question" && (
				<Box flexDirection="column">
					<Box>
						<Box marginRight={1}>
							<Text color="gray">Ask a question:</Text>
						</Box>
						<TextInput
							value={question}
							onChange={(value) => setQuestion(value.slice(0, MAX_QUESTION_CHARS))}
							onSubmit={() => {
								if (!canSubmit) return;
								void run(question);
							}}
						/>
					</Box>
					<Text dimColor color={overLimit ? "red" : undefined}>
						{question.length}/{MAX_QUESTION_CHARS} characters
					</Text>
					{error && <Text color="red">{error}</Text>}
				</Box>
			)}

			{stage === "loading" && (
				<Box flexDirection="column">
					<Box marginBottom={1}>
						<Text color="gray">Q: </Text>
						<Text bold>{question}</Text>
					</Box>

					{answers.length === 0 && (
						<Box>
							<Text color="yellow">
								<Spinner type="dots" />
							</Text>
							<Text> Asking OpenAI, Gemini, and Claude...</Text>
						</Box>
					)}

					{answers.length > 0 && (
						<Box flexDirection="row" marginBottom={1}>
							{answers.map((a, i) => (
								<Box
									key={a.name}
									flexDirection="column"
									flexGrow={1}
									flexBasis={0}
									borderStyle="round"
									borderColor={a.error ? "red" : "gray"}
									paddingX={1}
									marginRight={i < answers.length - 1 ? 1 : 0}
								>
									<Text bold>{a.name}</Text>
									<Text color={a.error ? "red" : undefined}>
										{a.error ?? renderMarkdown(a.answer ?? "")}
									</Text>
								</Box>
							))}
						</Box>
					)}

					{answers.length > 0 && !verdict && (
						<Box marginBottom={1}>
							<Text color="yellow">
								<Spinner type="dots" />
							</Text>
							<Text> Judging answers...</Text>
						</Box>
					)}

					{verdict && (
						<>
							<Box flexDirection="column" marginBottom={1}>
								<Text bold color="magenta">
									Rankings
								</Text>
								{[...verdict.rankings]
									.sort((x, y) => x.rank - y.rank)
									.map((r) => (
										<Text key={r.llm_id}>
											{"  "}
											{r.rank}. <Text bold>{r.llm_id}</Text> — {r.reason_for_ranking}
										</Text>
									))}
							</Box>

							<Box
								flexDirection="column"
								borderStyle="round"
								borderColor="cyan"
								paddingX={1}
								marginBottom={1}
							>
								<Text bold color="cyan">
									Final answer
								</Text>
								<Text>{renderMarkdown(verdict.final_answer)}</Text>
							</Box>

							<SelectInput
								items={[
									{ label: "Ask another question", value: "again" },
									{ label: "Exit", value: "exit" },
								]}
								onSelect={(item) => {
									if (item.value === "exit") {
										exit();
										return;
									}
									reset();
								}}
							/>
						</>
					)}
				</Box>
			)}
		</Box>
	);
}
