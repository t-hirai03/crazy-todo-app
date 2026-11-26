import type { TodoStatus } from "../types";
import { isTodoStatus } from "./task-status";

const PREFIX = "column:";

export const toCellId = (status: TodoStatus) => `${PREFIX}${status}`;

export const parseCellId = (id: unknown): TodoStatus | null => {
	if (typeof id !== "string" || !id.startsWith(PREFIX)) {
		return null;
	}

	const status = id.slice(PREFIX.length);

	return isTodoStatus(status) ? status : null;
};
