import type { Appraisal, TODO, TodoContract, TodoStatus } from "../types";

export type StoredTodo = Pick<
	TODO,
	"completed" | "content" | "createdAt" | "id" | "title" | "updatedAt"
> & {
	appraisal?: Appraisal | null;
	contract?: TodoContract | null;
	dueDate?: string | null;
	kind?: string;
	status?: TodoStatus;
};

const normalize = (todo: StoredTodo): TODO => {
	const base = {
		completed: todo.completed,
		content: todo.content,
		createdAt: todo.createdAt,
		dueDate: todo.dueDate ?? null,
		id: todo.id,
		status: todo.status ?? (todo.completed ? "done" : "todo"),
		title: todo.title,
		updatedAt: todo.updatedAt
	};

	const contract = todo.contract ?? null;

	return todo.kind === "rentAppraisal" && contract !== null
		? {
				...base,
				appraisal: todo.appraisal ?? null,
				contract,
				kind: "rentAppraisal"
			}
		: { ...base, kind: "manual" };
};

export const normalizeStoredTodos = (stored: StoredTodo[]) =>
	stored.map(normalize);
