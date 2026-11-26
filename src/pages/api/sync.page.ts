import type { NextApiRequest, NextApiResponse } from "next";
import { sendError } from "../../lib/http-error";
import { fetchRenewalContracts } from "../../lib/kanri-client";
import {
	planRentAppraisalTodos,
	RENEWAL_LOOKAHEAD_MONTHS
} from "../../lib/renewal";
import type { ApiError, TODO } from "../../types";
import { db } from "../../utils";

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
		const contracts = await fetchRenewalContracts(RENEWAL_LOOKAHEAD_MONTHS);
		const nextTodos = await db.update((todos) =>
			todos.concat(planRentAppraisalTodos(todos, contracts, new Date()))
		);

		res.status(200).json(nextTodos);
	} catch (error) {
		sendError(res, error);
	}
}
