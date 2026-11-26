import type { NextApiRequest, NextApiResponse } from "next";
import { appraise } from "../../../../lib/appraisal";
import { HttpError, sendError } from "../../../../lib/http-error";
import { fetchComparables, fetchContract } from "../../../../lib/kanri-client";
import { isRentAppraisal } from "../../../../lib/todo-kind";
import type { ApiError, TODO } from "../../../../types";
import { db } from "../../../../utils";

const findAppraisableTodo = (todos: TODO[], id: unknown) => {
	const index = todos.findIndex((item) => item.id === id);

	if (index === -1) {
		throw new HttpError(404, "TODOが見つかりません");
	}

	const todo = todos[index];

	if (!isRentAppraisal(todo)) {
		throw new HttpError(409, "このTODOは査定できません");
	}

	if (todo.completed) {
		throw new HttpError(409, "この家賃査定はすでに完了しています");
	}

	return { index, todo };
};

const appraiseContract = async (contractId: string, now: Date) => {
	const contract = await fetchContract(contractId);

	if (contract === null) {
		throw new HttpError(404, "契約が見つかりません");
	}

	return appraise(contract, await fetchComparables(contract.station), now);
};

export default async function handler(
	req: NextApiRequest,
	res: NextApiResponse<ApiError | TODO[]>
) {
	if (req.method !== "POST") {
		res.setHeader("Allow", ["POST"]);
		res.status(405).end();

		return;
	}

	try {
		const now = new Date();
		const { todo } = findAppraisableTodo(await db.get(), req.query.id);
		const appraisal = await appraiseContract(todo.contract.id, now);

		const nextTodos = await db.update((todos) => {
			const target = findAppraisableTodo(todos, req.query.id);

			return todos.with(target.index, {
				...target.todo,
				appraisal,
				completed: true,
				status: "done",
				updatedAt: now.toISOString()
			});
		});

		res.status(200).json(nextTodos);
	} catch (error) {
		sendError(res, error);
	}
}
