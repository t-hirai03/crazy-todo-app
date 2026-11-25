import type { TodoKind, TodoStatus } from "../types";
import { isTodoStatus } from "./task-status";

const SEPARATOR = ":";

export const toCellId = (kind: TodoKind, status: TodoStatus) =>
	`${kind}${SEPARATOR}${status}`;

export const parseCellId = (
	id: unknown
): { kind: TodoKind; status: TodoStatus } | null => {
	if (typeof id !== "string") {
		return null;
	}

	const [kind, status] = id.split(SEPARATOR);

	return (kind === "manual" || kind === "rentAppraisal") && isTodoStatus(status)
		? { kind, status }
		: null;
};
