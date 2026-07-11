import type { LanguageModel } from "ai";

export interface Candidate {
	name: string; // display name, e.g. "OpenAI"
	model: LanguageModel; // an @ai-sdk/* model instance
}

export interface CandidateAnswer {
	name: string;
	answer?: string;
	error?: string; // if the llm call failed
}
