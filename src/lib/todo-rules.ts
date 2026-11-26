import type { NewTODO, TODO, TodoStatus, UpdateTODO } from "../types";
import { isDateString } from "./date";
import { isRecord } from "./is-record";
import { getEditableStatuses, isTodoStatus } from "./task-status";

export const TITLE_MAX_LENGTH = 100;

const INVALID_BODY_ERROR = "リクエストの形式が正しくありません";

type Validation<T> = { error: string } | { value: T };

const validateTitle = (title: unknown): Validation<string> => {
	if (typeof title !== "string" || title.trim() === "") {
		return { error: "タイトルを入力してください" };
	}

	if (title.trim().length > TITLE_MAX_LENGTH) {
		return {
			error: `タイトルは${String(TITLE_MAX_LENGTH)}文字以内で入力してください`
		};
	}

	return { value: title.trim() };
};

const isValidDueDate = (dueDate: unknown) =>
	dueDate === undefined || dueDate === null || isDateString(dueDate);

const PAST_DUE_ERROR = "期限には今日以降の日付を指定してください";

const isPastDue = (dueDate: string | null | undefined, today: string) =>
	typeof dueDate === "string" && dueDate < today;

export const validateNewTodo = (
	body: unknown,
	today: string
): Validation<NewTODO> => {
	if (!isRecord(body)) {
		return { error: INVALID_BODY_ERROR };
	}

	const { content, dueDate, title } = body;
	const titleResult = validateTitle(title);

	if ("error" in titleResult) {
		return titleResult;
	}

	if (content !== undefined && typeof content !== "string") {
		return { error: "詳細は文字列で入力してください" };
	}

	if (!isValidDueDate(dueDate)) {
		return { error: "期限は YYYY-MM-DD 形式で入力してください" };
	}

	if (isPastDue(dueDate, today)) {
		return { error: PAST_DUE_ERROR };
	}

	return {
		value: {
			content: content ?? "",
			dueDate: dueDate ?? null,
			title: titleResult.value
		}
	};
};

const resolveStatus = (
	todo: TODO,
	status: unknown,
	completed: unknown
): Validation<TodoStatus | undefined> => {
	if (status !== undefined) {
		return isTodoStatus(status) && getEditableStatuses(todo).includes(status)
			? { value: status }
			: { error: "この状態には変更できません" };
	}

	if (completed === undefined) {
		return { value: undefined };
	}

	if (typeof completed !== "boolean") {
		return { error: "完了状態は真偽値で指定してください" };
	}

	return { value: completed ? "done" : "todo" };
};

const validateManualUpdate = (
	todo: TODO,
	body: Record<string, unknown>,
	today: string
): Validation<UpdateTODO> => {
	const { completed, content, dueDate, status, title } = body;
	const statusResult = resolveStatus(todo, status, completed);

	if ("error" in statusResult) {
		return statusResult;
	}

	if (content !== undefined && typeof content !== "string") {
		return { error: "詳細は文字列で入力してください" };
	}

	if (!isValidDueDate(dueDate)) {
		return { error: "期限は YYYY-MM-DD 形式で入力してください" };
	}

	if (dueDate !== todo.dueDate && isPastDue(dueDate, today)) {
		return { error: PAST_DUE_ERROR };
	}

	if (title === undefined) {
		return { value: { content, dueDate, status: statusResult.value } };
	}

	const titleResult = validateTitle(title);

	return "error" in titleResult
		? titleResult
		: {
				value: {
					content,
					dueDate,
					status: statusResult.value,
					title: titleResult.value
				}
			};
};

type UpdateValidation = Validation<UpdateTODO> & {
	status?: 400 | 409;
};

export const validateUpdate = (
	todo: TODO,
	body: unknown,
	today: string
): UpdateValidation => {
	if (!isRecord(body)) {
		return { error: INVALID_BODY_ERROR, status: 400 };
	}

	if (todo.kind === "manual") {
		const result = validateManualUpdate(todo, body, today);

		return "error" in result ? { ...result, status: 400 } : result;
	}

	return {
		error: "家賃査定のタスクは編集できません。査定を実行すると自動で完了します",
		status: 409
	};
};

export const getDeleteError = (todo: TODO) =>
	todo.kind === "manual" ? null : "家賃査定のタスクは削除できません";

export const applyUpdate = (todo: TODO, patch: UpdateTODO, now: Date): TODO => {
	const status = patch.status ?? todo.status;

	return {
		...todo,
		completed: status === "done",
		content: patch.content ?? todo.content,
		dueDate: patch.dueDate === undefined ? todo.dueDate : patch.dueDate,
		status,
		title: patch.title ?? todo.title,
		updatedAt: now.toISOString()
	};
};

export const createManualTodo = (input: NewTODO, now: Date): TODO => {
	const timestamp = now.toISOString();

	return {
		appraisal: null,
		completed: false,
		content: input.content,
		contract: null,
		createdAt: timestamp,
		dueDate: input.dueDate ?? null,
		id: crypto.randomUUID(),
		kind: "manual",
		status: "todo",
		title: input.title,
		updatedAt: timestamp
	};
};
