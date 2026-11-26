import type { ManualTodo, RentAppraisalTodo, TODO, TodoStatus } from "../types";
import { addDays } from "./date";
import { isManual, isRentAppraisal } from "./todo-kind";

export type ViewFilter = "all" | "rentAppraisal" | "upcoming";

export type TaskFilter = Exclude<ViewFilter, "rentAppraisal">;

export const UPCOMING_DAYS = 7;

const compareByDue = (
	a: Pick<TODO, "createdAt" | "dueDate">,
	b: Pick<TODO, "createdAt" | "dueDate">
) => {
	if (a.dueDate === b.dueDate) {
		return a.createdAt.localeCompare(b.createdAt);
	}

	if (a.dueDate === null || b.dueDate === null) {
		return a.dueDate === null ? 1 : -1;
	}

	return a.dueDate.localeCompare(b.dueDate);
};

const byRecentlyUpdated = (a: TODO, b: TODO) =>
	b.updatedAt.localeCompare(a.updatedAt);

const isUpcoming = (todo: TODO, today: string) =>
	!todo.completed &&
	todo.dueDate !== null &&
	todo.dueDate <= addDays(today, UPCOMING_DAYS);

export const selectTasks = (
	todos: TODO[],
	filter: TaskFilter,
	today: string
): ManualTodo[] => {
	const tasks = todos.filter(isManual);

	return filter === "upcoming"
		? tasks.filter((todo) => isUpcoming(todo, today))
		: tasks;
};

export const selectAppraisals = (todos: TODO[]): RentAppraisalTodo[] =>
	todos.filter(isRentAppraisal);

export const sortAppraisals = (todos: RentAppraisalTodo[]) => [
	...todos.filter(({ completed }) => !completed).toSorted(compareByDue),
	...todos.filter(({ completed }) => completed).toSorted(byRecentlyUpdated)
];

export const groupByStatus = <T extends TODO>(
	todos: T[]
): Record<TodoStatus, T[]> => ({
	done: todos
		.filter(({ status }) => status === "done")
		.toSorted(byRecentlyUpdated),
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
	const tasks = open.filter(isManual);

	return {
		all: tasks.length,
		rentAppraisal: open.filter(isRentAppraisal).length,
		upcoming: tasks.filter((todo) => isUpcoming(todo, today)).length
	};
};

export const countOverdue = (todos: TODO[], today: string) =>
	todos.filter(
		({ completed, dueDate }) =>
			!completed && dueDate !== null && dueDate < today
	).length;
