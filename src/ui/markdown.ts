import { marked } from "marked";
import TerminalRenderer from "marked-terminal";

marked.setOptions({
	renderer: new TerminalRenderer() as never,
});

export function renderMarkdown(text: string): string {
	return (marked.parse(text) as string).trimEnd();
}
