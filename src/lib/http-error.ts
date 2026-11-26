import type { NextApiResponse } from "next";
import type { ApiError } from "../types";
import { AppraisalError } from "./appraisal";
import { KanriApiError } from "./kanri-client";

export class HttpError extends Error {
	constructor(
		readonly status: 400 | 404 | 409 | 422 | 502,
		message: string
	) {
		super(message);
	}
}

const toHttpError = (error: unknown) => {
	if (error instanceof HttpError) {
		return error;
	}

	if (error instanceof AppraisalError) {
		return new HttpError(422, error.message);
	}

	if (error instanceof KanriApiError) {
		return new HttpError(502, error.message);
	}

	return null;
};

export const sendError = (res: NextApiResponse<ApiError>, error: unknown) => {
	const httpError = toHttpError(error);

	if (httpError === null) {
		throw error;
	}

	res.status(httpError.status).json({ message: httpError.message });
};
