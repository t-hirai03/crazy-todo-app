import type { TODO, TodoStatus } from "../types";
import { addDays } from "./date";

export type ViewFilter = "all" | "rentAppraisal" | "upcoming";

export const UPCOMING_DAYS = 7;

const compareByDue = (a: TODO, b: TODO) => {
	if (a.dueDate === b.dueDate) {
		return a.createdAt.localeCompare(b.createdAt);
	}

	if (a.dueDate === null || b.dueDate === null) {
		return a.dueDate === null ? 1 : -1;
	}

	return a.dueDate.localeCompare(b.dueDate);
};

const isUpcoming = (todo: TODO, today: string) =>
	!todo.completed &&
	todo.dueDate !== null &&
	todo.dueDate <= addDays(today, UPCOMING_DAYS);

export const filterTodos = (
	todos: TODO[],
	filter: ViewFilter,
	today: string
) => {
	if (filter === "rentAppraisal") {
		return todos.filter(({ kind }) => kind === "rentAppraisal");
	}

	const manual = todos.filter(({ kind }) => kind === "manual");

	return filter === "upcoming"
		? manual.filter((todo) => isUpcoming(todo, today))
		: manual;
};

export const sortAppraisals = (todos: TODO[]) => [
	...todos.filter(({ completed }) => !completed).toSorted(compareByDue),
	...todos
		.filter(({ completed }) => completed)
		.toSorted((a, b) => b.updatedAt.localeCompare(a.updatedAt))
];

export const groupByStatus = (todos: TODO[]): Record<TodoStatus, TODO[]> => ({
	done: todos
		.filter(({ status }) => status === "done")
		.toSorted((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
	inProgress: todos
		.filter(({ status }) => status === "inProgress")
		.toSorted(compareByDue),
	todo: todos.filter(({ status }) => status === "todo").toSorted(compareByDue)
});

export const countByView = (
	todos: TODO[],
	today: string
): Record<ViewFilter, number> => {
	const open = todos.filter(({ completed }) => !completed);
	const manual = open.filter(({ kind }) => kind === "manual");

	return {
		all: manual.length,
		rentAppraisal: open.filter(({ kind }) => kind === "rentAppraisal").length,
		upcoming: manual.filter((todo) => isUpcoming(todo, today)).length
	};
};

export const countOverdue = (todos: TODO[], today: string) =>
	todos.filter(
		({ completed, dueDate }) =>
			!completed && dueDate !== null && dueDate < today
	).length;
