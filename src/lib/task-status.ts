import type { TODO } from "../types";
import type { IconName } from "./icon-name";

export const TODO_STATUSES = ["todo", "inProgress", "done"] as const;

export type TodoStatus = (typeof TODO_STATUSES)[number];

type StatusMeta = {
	glyph: IconName;
	icon: string;
	label: string;
	modifier: string;
};

export const STATUS_META = {
	done: {
		glyph: "check-circle",
		icon: "/figma/status-completed.svg",
		label: "完了",
		modifier: "done"
	},
	inProgress: {
		glyph: "progress",
		icon: "/figma/status-in-progress.svg",
		label: "進行中",
		modifier: "in-progress"
	},
	todo: {
		glyph: "circle",
		icon: "/figma/status-not-started.svg",
		label: "未対応",
		modifier: "todo"
	}
} as const satisfies Record<TodoStatus, StatusMeta>;

export const isTodoStatus = (value: unknown): value is TodoStatus =>
	TODO_STATUSES.some((status) => status === value);

export const getEditableStatuses = (todo: TODO): readonly TodoStatus[] =>
	todo.kind === "manual" ? TODO_STATUSES : [];
