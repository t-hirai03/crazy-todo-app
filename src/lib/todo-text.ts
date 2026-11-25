const LABEL_SEPARATOR = "：";

const toLines = (content: string) =>
	content
		.split("\n")
		.map((line) => line.trim())
		.filter((line) => line !== "");

export const summarizeContent = (content: string, maxLines = 2) => {
	const lines = toLines(content);
	const labeled = lines.filter((line) => line.includes(LABEL_SEPARATOR));

	return (labeled.length > 0 ? labeled : lines).slice(0, maxLines).join(" / ");
};

export type ContentLine =
	| { label: string; text: string; type: "labeled" }
	| { text: string; type: "plain" };

export const toContentLines = (content: string): ContentLine[] =>
	content.split("\n").map((line) => {
		const index = line.indexOf(LABEL_SEPARATOR);

		return index > 0
			? {
					label: line.slice(0, index + 1),
					text: line.slice(index + 1),
					type: "labeled"
				}
			: { text: line, type: "plain" };
	});

export const getFacts = (content: string) =>
	Object.fromEntries(
		toContentLines(content)
			.filter(
				(line): line is Extract<ContentLine, { type: "labeled" }> =>
					line.type === "labeled"
			)
			.map(({ label, text }) => [label.slice(0, -1), text])
	) as Record<string, string | undefined>;
