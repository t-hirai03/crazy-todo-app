export const cx = (...names: (false | null | string | undefined)[]) =>
	names.filter((name) => typeof name === "string" && name !== "").join(" ");
