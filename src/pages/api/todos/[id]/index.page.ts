import type { NextApiRequest, NextApiResponse } from "next";
import { toDateString } from "../../../../lib/date";
import { HttpError, sendError } from "../../../../lib/http-error";
import {
	applyUpdate,
	getDeleteError,
	validateUpdate
} from "../../../../lib/todo-rules";
import type { ApiError, TODO } from "../../../../types";
import { db } from "../../../../utils";

const findIndexOrThrow = (todos: TODO[], id: unknown) => {
	const index = todos.findIndex((todo) => todo.id === id);

	if (index === -1) {
		throw new HttpError(404, "TODOが見つかりません");
	}

	return index;
};

export default async function handler(
	req: NextApiRequest,
	res: NextApiResponse<ApiError | TODO | TODO[]>
) {
	try {
		if (req.method === "GET") {
			const todos = await db.get();

			res.status(200).json(todos[findIndexOrThrow(todos, req.query.id)]);
		} else if (req.method === "PATCH") {
			const nextTodos = await db.update((todos) => {
				const index = findIndexOrThrow(todos, req.query.id);
				const result = validateUpdate(
					todos[index],
					req.body,
					toDateString(new Date())
				);

				if ("error" in result) {
					throw new HttpError(result.status ?? 400, result.error);
				}

				return todos.with(
					index,
					applyUpdate(todos[index], result.value, new Date())
				);
			});

			res.status(200).json(nextTodos);
		} else if (req.method === "DELETE") {
			await db.update((todos) => {
				const index = findIndexOrThrow(todos, req.query.id);
				const error = getDeleteError(todos[index]);

				if (error !== null) {
					throw new HttpError(409, error);
				}

				return todos.toSpliced(index, 1);
			});

			res.status(204).end();
		} else {
			res.setHeader("Allow", ["GET", "PATCH", "DELETE"]);
			res.status(405).end();
		}
	} catch (error) {
		sendError(res, error);
	}
}
