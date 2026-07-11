import { anthropic } from "@ai-sdk/anthropic";
import { google } from "@ai-sdk/google";
import { openai } from "@ai-sdk/openai";
import type { Candidate } from "./types.js";

export const candidates: Candidate[] = [
	{
		name: "OpenAI",
		model: openai(process.env.OPENAI_MODEL ?? "gpt-4o-mini"),
	},
	{
		name: "Gemini",
		model: google(process.env.GEMINI_MODEL ?? "gemini-2.5-flash"),
	},
	{
		name: "Claude",
		model: anthropic(process.env.CLAUDE_MODEL ?? "claude-opus-4-8"),
	},
];

export const judgeModel = anthropic(
	process.env.JUDGE_MODEL ?? "claude-opus-4-8",
);
