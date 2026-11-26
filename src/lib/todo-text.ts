export const summarizeContent = (content: string, maxLines = 2) =>
	content
		.split("\n")
		.map((line) => line.trim())
		.filter((line) => line !== "")
		.slice(0, maxLines)
		.join(" / ");
