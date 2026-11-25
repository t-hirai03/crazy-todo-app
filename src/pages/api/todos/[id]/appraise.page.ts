import type { NextApiRequest, NextApiResponse } from "next";
import { AppraisalError, appraise } from "../../../../lib/appraisal";
import { HttpError, sendError } from "../../../../lib/http-error";
import {
	fetchComparables,
	fetchContract,
	KanriApiError
} from "../../../../lib/kanri-client";

import type { ApiError, TODO } from "../../../../types";
import { db } from "../../../../utils";

const findAppraisableTodo = (todos: TODO[], id: unknown) => {
	const index = todos.findIndex((item) => item.id === id);

	if (index === -1) {
		throw new HttpError(404, "TODOが見つかりません");
	}

	const todo = todos[index];

	if (todo.kind !== "rentAppraisal" || todo.contract === null) {
		throw new HttpError(409, "このTODOは実行できません");
	}

	if (todo.completed) {
		throw new HttpError(409, "この家賃査定はすでに完了しています");
	}

	return { contractId: todo.contract.id, index };
};

const appraiseContract = async (contractId: string, now: Date) => {
	const contract = await fetchContract(contractId);

	if (contract === null) {
		throw new HttpError(404, "契約が見つかりません");
	}

	const comparables = await fetchComparables(contract.station);

	return { appraisal: appraise(contract, comparables, now), contract };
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
		const target = findAppraisableTodo(await db.get(), req.query.id);
		const { appraisal } = await appraiseContract(target.contractId, now);

		const nextTodos = await db.update((todos) => {
			const { index } = findAppraisableTodo(todos, req.query.id);

			return todos.with(index, {
				...todos[index],
				appraisal,
				completed: true,
				status: "done",
				updatedAt: now.toISOString()
			});
		});

		res.status(200).json(nextTodos);
	} catch (error) {
		if (error instanceof AppraisalError) {
			sendError(res, new HttpError(422, error.message));
		} else if (error instanceof KanriApiError) {
			sendError(res, new HttpError(502, error.message));
		} else {
			sendError(res, error);
		}
	}
}
