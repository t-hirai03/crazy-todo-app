import { useEffect, useState } from "react";
import { STATUS_META } from "../lib/task-status";
import { getErrorMessage, todoApi } from "../lib/todo-api";
import type {
	NewTODO,
	RentAppraisalTodo,
	TODO,
	TodoStatus,
	UpdateTODO
} from "../types";
import type { Notify } from "./use-toast";

type LoadState = "error" | "loading" | "ready";

export type AppraisalState =
	| { error: string; status: "failed" }
	| { status: "running" };

export type AppraisalStates = Partial<Record<string, AppraisalState>>;

export const useTodos = (notify: Notify) => {
	const [todos, setTodos] = useState<TODO[]>([]);
	const [loadState, setLoadState] = useState<LoadState>("loading");
	const [syncError, setSyncError] = useState<string | null>(null);
	const [appraisals, setAppraisals] = useState<AppraisalStates>({});
	const [bulkAppraising, setBulkAppraising] = useState(false);

	const load = async () => {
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

	const run = async (request: () => Promise<TODO[]>) => {
		try {
			setTodos(await request());

			return true;
		} catch (error) {
			notify(getErrorMessage(error), { tone: "error" });

			return false;
		}
	};

	const create = (input: NewTODO) => run(() => todoApi.create(input));

	const update = (todo: TODO, patch: UpdateTODO) =>
		run(() => todoApi.update(todo.id, patch));

	const setStatus = async (
		todo: TODO,
		status: TodoStatus,
		withUndo = true
	): Promise<boolean> => {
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

		if (!(await run(() => todoApi.update(todo.id, { status })))) {
			applyLocal(todo.status);

			return false;
		}

		if (withUndo) {
			notify(`「${todo.title}」を${STATUS_META[status].label}に移しました`, {
				action: {
					label: "元に戻す",
					onAction: () => {
						void setStatus({ ...todo, status }, todo.status, false);
					}
				}
			});
		}

		return true;
	};

	const remove = async (todo: TODO) => {
		try {
			await todoApi.remove(todo.id);
		} catch (error) {
			notify(getErrorMessage(error), { tone: "error" });

			return false;
		}

		setTodos((current) => current.filter(({ id }) => id !== todo.id));
		notify(`「${todo.title}」を削除しました`);

		return true;
	};

	const setAppraisal = (id: string, state: AppraisalState | undefined) => {
		setAppraisals((current) => ({ ...current, [id]: state }));
	};

	const appraise = async (todo: RentAppraisalTodo) => {
		setAppraisal(todo.id, { status: "running" });

		try {
			setTodos(await todoApi.appraise(todo.id));
			setAppraisal(todo.id, undefined);

			return true;
		} catch (error) {
			setAppraisal(todo.id, {
				error: getErrorMessage(error),
				status: "failed"
			});

			return false;
		}
	};

	const appraiseAll = async (candidates: RentAppraisalTodo[]) => {
		const targets = candidates.filter(
			({ completed, id }) => !completed && appraisals[id]?.status !== "running"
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
		appraisals,
		appraise,
		appraiseAll,
		bulkAppraising,
		create,
		loadState,
		reload: load,
		remove,
		setStatus,
		syncError,
		todos,
		update
	};
};
