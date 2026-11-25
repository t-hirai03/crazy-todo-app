import type { TODO } from "../types";

export type StoredTodo = Pick<
	TODO,
	"completed" | "content" | "createdAt" | "id" | "title" | "updatedAt"
> &
	Partial<Omit<TODO, "kind">> & { kind?: string };

export const normalizeStoredTodos = (stored: StoredTodo[]): TODO[] =>
	stored.map((todo) => ({
		...todo,
		appraisal: todo.appraisal ?? null,
		contract: todo.contract ?? null,
		dueDate: todo.dueDate ?? null,
		kind: todo.kind === "rentAppraisal" ? "rentAppraisal" : "manual",
		status: todo.status ?? (todo.completed ? "done" : "todo")
	}));
