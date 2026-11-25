import type { NextApiResponse } from "next";
import type { ApiError } from "../types";

export class HttpError extends Error {
	constructor(
		readonly status: 400 | 404 | 409 | 422 | 502,
		message: string
	) {
		super(message);
	}
}

export const sendError = (res: NextApiResponse<ApiError>, error: unknown) => {
	if (error instanceof HttpError) {
		res.status(error.status).json({ message: error.message });

		return;
	}

	throw error;
};
