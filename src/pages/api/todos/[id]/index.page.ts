import type { NextApiRequest, NextApiResponse } from "next";
import { toDateString } from "../../../../lib/date";
import { HttpError, sendError } from "../../../../lib/http-error";
import { isManual } from "../../../../lib/todo-kind";
import {
	applyUpdate,
	LOCKED_ERRORS,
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

const findManualOrThrow = (
	todos: TODO[],
	id: unknown,
	action: keyof typeof LOCKED_ERRORS
) => {
	const index = findIndexOrThrow(todos, id);
	const todo = todos[index];

	if (!isManual(todo)) {
		throw new HttpError(409, LOCKED_ERRORS[action]);
	}

	return { index, todo };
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
				const { index, todo } = findManualOrThrow(todos, req.query.id, "edit");
				const result = validateUpdate(todo, req.body, toDateString(new Date()));

				if ("error" in result) {
					throw new HttpError(400, result.error);
				}

				return todos.with(index, applyUpdate(todo, result.value, new Date()));
			});

			res.status(200).json(nextTodos);
		} else if (req.method === "DELETE") {
			await db.update((todos) =>
				todos.toSpliced(
					findManualOrThrow(todos, req.query.id, "delete").index,
					1
				)
			);

			res.status(204).end();
		} else {
			res.setHeader("Allow", ["GET", "PATCH", "DELETE"]);
			res.status(405).end();
		}
	} catch (error) {
		sendError(res, error);
	}
}
