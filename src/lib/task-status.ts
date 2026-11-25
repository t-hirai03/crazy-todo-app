import type { TODO, TodoStatus } from "../types";
import type { IconName } from "./icon-name";

export const TODO_STATUSES: TodoStatus[] = ["todo", "inProgress", "done"];

export const STATUS_LABELS: Record<TodoStatus, string> = {
	done: "完了",
	inProgress: "進行中",
	todo: "未対応"
};

export const STATUS_MODIFIERS: Record<TodoStatus, string> = {
	done: "done",
	inProgress: "in-progress",
	todo: "todo"
};

export const STATUS_GLYPHS: Record<TodoStatus, IconName> = {
	done: "check-circle",
	inProgress: "progress",
	todo: "circle"
};

export const isTodoStatus = (value: unknown): value is TodoStatus =>
	typeof value === "string" && (TODO_STATUSES as string[]).includes(value);

export const getEditableStatuses = (todo: TODO): TodoStatus[] =>
	todo.kind === "manual" ? TODO_STATUSES : [];
