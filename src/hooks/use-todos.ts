import { useEffect, useState } from "react";
import { toDateString } from "../lib/date";
import { STATUS_LABELS } from "../lib/task-status";
import { getErrorMessage, todoApi } from "../lib/todo-api";
import type { NewTODO, TODO, TodoStatus, UpdateTODO } from "../types";
import type { Notify } from "./use-toast";

export const UNDO_DELAY_MS = 5000;

type LoadState = "error" | "loading" | "ready";

export const useTodos = (notify: Notify) => {
	const [todos, setTodos] = useState<TODO[]>([]);
	const [loadState, setLoadState] = useState<LoadState>("loading");
	const [syncError, setSyncError] = useState<string | null>(null);
	const [today, setToday] = useState("");
	const [appraisingIds, setAppraisingIds] = useState<string[]>([]);
	const [bulkAppraising, setBulkAppraising] = useState(false);
	const [appraisalErrors, setAppraisalErrors] = useState<
		Record<string, string>
	>({});

	const load = async () => {
		setToday(toDateString(new Date()));

		try {
			setTodos(await todoApi.sync());
			setSyncError(null);
			setLoadState("ready");
		} catch (syncFailure) {
			setSyncError(getErrorMessage(syncFailure));

			try {
				setTodos(await todoApi.list());
				setLoadState("ready");
			} catch {
				setLoadState("error");
			}
		}
	};

	useEffect(() => {
		(async () => {
			await load();
		})();
	}, []);

	useEffect(() => {
		const refreshToday = () => {
			if (document.visibilityState === "visible") {
				setToday(toDateString(new Date()));
			}
		};

		document.addEventListener("visibilitychange", refreshToday);
		window.addEventListener("focus", refreshToday);

		return () => {
			document.removeEventListener("visibilitychange", refreshToday);
			window.removeEventListener("focus", refreshToday);
		};
	}, []);

	const create = async (input: NewTODO) => {
		try {
			setTodos(await todoApi.create(input));

			return true;
		} catch (error) {
			notify(getErrorMessage(error), { tone: "error" });

			return false;
		}
	};

	const update = async (id: string, patch: UpdateTODO) => {
		try {
			setTodos(await todoApi.update(id, patch));

			return true;
		} catch (error) {
			notify(getErrorMessage(error), { tone: "error" });

			return false;
		}
	};

	const setStatus = async (todo: TODO, status: TodoStatus, withUndo = true) => {
		const applyLocal = (next: TodoStatus) => {
			setTodos((current) =>
				current.map((item) =>
					item.id === todo.id
						? { ...item, completed: next === "done", status: next }
						: item
				)
			);
		};

		applyLocal(status);

		try {
			setTodos(await todoApi.update(todo.id, { status }));
		} catch (error) {
			applyLocal(todo.status);
			notify(getErrorMessage(error), { tone: "error" });

			return;
		}

		if (withUndo) {
			notify(`「${todo.title}」を${STATUS_LABELS[status]}に移しました`, {
				action: {
					label: "元に戻す",
					onAction: () => {
						void setStatus({ ...todo, status }, todo.status, false);
					}
				}
			});
		}
	};

	const remove = async (todo: TODO) => {
		try {
			await todoApi.remove(todo.id);
			setTodos((current) => current.filter(({ id }) => id !== todo.id));
			notify(`「${todo.title}」を削除しました`);

			return true;
		} catch (error) {
			notify(getErrorMessage(error), { tone: "error" });

			return false;
		}
	};

	const appraise = async (todo: TODO) => {
		setAppraisingIds((current) => [...current, todo.id]);
		setAppraisalErrors((current) =>
			Object.fromEntries(
				Object.entries(current).filter(([id]) => id !== todo.id)
			)
		);

		try {
			setTodos(await todoApi.appraise(todo.id));

			return true;
		} catch (error) {
			setAppraisalErrors((current) => ({
				...current,
				[todo.id]: getErrorMessage(error)
			}));

			return false;
		} finally {
			setAppraisingIds((current) => current.filter((id) => id !== todo.id));
		}
	};

	const appraiseAll = async (candidates: TODO[]) => {
		const targets = candidates.filter(
			({ completed, id }) => !completed && !appraisingIds.includes(id)
		);
		let succeeded = 0;
		setBulkAppraising(true);

		for (const todo of targets) {
			if (await appraise(todo)) {
				succeeded += 1;
			}
		}

		setBulkAppraising(false);

		return { failed: targets.length - succeeded, succeeded };
	};

	return {
		appraisalErrors,
		appraise,
		appraiseAll,
		appraisingIds,
		bulkAppraising,
		create,
		loadState,
		reload: load,
		remove,
		setStatus,
		syncError,
		today,
		todos,
		update
	};
};
