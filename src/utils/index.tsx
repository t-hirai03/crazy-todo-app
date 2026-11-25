import fs from "node:fs/promises";
import libpath from "node:path";
import type { StoredTodo } from "../lib/stored-todo";
import { normalizeStoredTodos } from "../lib/stored-todo";
import type { TODO } from "../types";

// API Route ごとにモジュールが別々に読み込まれるため、書き込み待ちの列は globalThis で共有する
const queueHolder = globalThis as typeof globalThis & {
	todosWriteQueue?: Promise<unknown>;
};

const createDB = () => {
	const todosJsonPath = libpath.join(process.cwd(), "todos.json");

	// 書き込み中のファイルを別のリクエストが読むと、途中までの JSON を読んでしまうため、別名で書いてから置き換える
	const save = async (todos: TODO[]) => {
		const temporaryPath = `${todosJsonPath}.tmp`;
		await fs.writeFile(temporaryPath, JSON.stringify(todos));
		await fs.rename(temporaryPath, todosJsonPath);

		return todos;
	};

	const get = async () => {
		const raw = await fs.readFile(todosJsonPath, { encoding: "utf-8" });

		return normalizeStoredTodos(JSON.parse(raw) as StoredTodo[]);
	};

	const update = (updater: (todos: TODO[]) => TODO[] | Promise<TODO[]>) => {
		const previous = queueHolder.todosWriteQueue ?? Promise.resolve();
		const next = previous.then(async () => save(await updater(await get())));
		queueHolder.todosWriteQueue = next.catch(() => undefined);

		return next;
	};

	return { get, save, update };
};

export const db = createDB();
