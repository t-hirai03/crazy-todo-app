import type { NextApiRequest, NextApiResponse } from "next";
import { toDateString } from "../../../lib/date";
import { HttpError, sendError } from "../../../lib/http-error";
import { createManualTodo, validateNewTodo } from "../../../lib/todo-rules";
import type { ApiError, TODO } from "../../../types";
import { db } from "../../../utils";

export default async function handler(
	req: NextApiRequest,
	res: NextApiResponse<ApiError | TODO[]>
) {
	try {
		if (req.method === "GET") {
			res.status(200).json(await db.get());
		} else if (req.method === "POST") {
			const result = validateNewTodo(req.body, toDateString(new Date()));

			if ("error" in result) {
				throw new HttpError(400, result.error);
			}

			res
				.status(201)
				.json(
					await db.update((todos) =>
						todos.concat(createManualTodo(result.value, new Date()))
					)
				);
		} else {
			res.setHeader("Allow", ["GET", "POST"]);
			res.status(405).end();
		}
	} catch (error) {
		sendError(res, error);
	}
}
