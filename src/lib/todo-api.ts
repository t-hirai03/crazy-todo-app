import type { NewTODO, TODO, UpdateTODO } from "../types";
import { isRecord } from "./is-record";

class ApiRequestError extends Error {}

const send = async (input: string, method = "GET", body?: unknown) => {
	const response = await fetch(input, {
		body: body === undefined ? undefined : JSON.stringify(body),
		headers:
			body === undefined ? undefined : { "Content-Type": "application/json" },
		method
	}).catch((error: unknown) => {
		throw new ApiRequestError("サーバーに接続できませんでした", {
			cause: error
		});
	});

	if (!response.ok) {
		const body: unknown = await response.json().catch(() => null);

		throw new ApiRequestError(
			isRecord(body) && typeof body.message === "string"
				? body.message
				: `通信に失敗しました（${String(response.status)}）`
		);
	}

	return response;
};

const sendForList = async (input: string, method?: string, body?: unknown) =>
	(await (await send(input, method, body)).json()) as TODO[];

export const todoApi = {
	appraise: (id: string) =>
		sendForList(`/api/todos/${encodeURIComponent(id)}/appraise`, "POST"),
	create: (input: NewTODO) => sendForList("/api/todos", "POST", input),
	list: () => sendForList("/api/todos"),
	remove: async (id: string) => {
		await send(`/api/todos/${encodeURIComponent(id)}`, "DELETE");
	},
	sync: () => sendForList("/api/sync", "POST"),
	update: (id: string, patch: UpdateTODO) =>
		sendForList(`/api/todos/${encodeURIComponent(id)}`, "PATCH", patch)
};

export const getErrorMessage = (error: unknown) =>
	error instanceof ApiRequestError
		? error.message
		: "予期しないエラーが発生しました";
