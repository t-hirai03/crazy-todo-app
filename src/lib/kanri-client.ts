import type { Comparable, RenewalContract } from "../types";
import { isRecord } from "./is-record";

export const MOCK_KANRI_API_BASE_URL = "https://kanri.example.test";

const kanriApiBaseUrl =
	process.env.KANRI_API_BASE_URL ?? MOCK_KANRI_API_BASE_URL;

export const shouldMockKanriApi = process.env.KANRI_API_BASE_URL === undefined;

export class KanriApiError extends Error {}

const FORMAT_ERROR = "契約データの形式が正しくありません";

type FieldType = "number" | "string";

const CONTRACT_FIELDS = {
	area: "number",
	builtYear: "number",
	contractEndDate: "string",
	currentRent: "number",
	id: "string",
	ownerName: "string",
	propertyName: "string",
	roomNumber: "string",
	station: "string",
	walkMinutes: "number"
} as const satisfies Record<keyof RenewalContract, FieldType>;

const COMPARABLE_FIELDS = {
	area: "number",
	builtYear: "number",
	contractedOn: "string",
	id: "string",
	name: "string",
	rent: "number",
	station: "string",
	walkMinutes: "number"
} as const satisfies Record<keyof Comparable, FieldType>;

const hasFields = (value: unknown, fields: Record<string, FieldType>) =>
	isRecord(value) &&
	Object.entries(fields).every(([key, type]) => typeof value[key] === type);

const isRenewalContract = (value: unknown): value is RenewalContract =>
	hasFields(value, CONTRACT_FIELDS);

const isComparable = (value: unknown): value is Comparable =>
	hasFields(value, COMPARABLE_FIELDS);

const request = async (path: string): Promise<unknown> => {
	const response = await fetch(
		`${kanriApiBaseUrl.replace(/\/+$/, "")}${path}`
	).catch((error: unknown) => {
		throw new KanriApiError("契約データに接続できませんでした", {
			cause: error
		});
	});

	if (response.status === 404) {
		return null;
	}

	if (!response.ok) {
		throw new KanriApiError(
			`契約データの取得に失敗しました（${String(response.status)}）`
		);
	}

	try {
		return await response.json();
	} catch (error) {
		throw new KanriApiError(FORMAT_ERROR, { cause: error });
	}
};

const parseList = <T>(
	json: unknown,
	isItem: (value: unknown) => value is T
) => {
	if (json === null) {
		return [];
	}

	if (!Array.isArray(json) || !json.every(isItem)) {
		throw new KanriApiError(FORMAT_ERROR);
	}

	return json;
};

export const fetchRenewalContracts = async (withinMonths: number) =>
	parseList(
		await request(`/contracts?expiresWithinMonths=${String(withinMonths)}`),
		isRenewalContract
	);

export const fetchContract = async (contractId: string) => {
	const json = await request(`/contracts/${encodeURIComponent(contractId)}`);

	if (json === null) {
		return null;
	}

	if (!isRenewalContract(json)) {
		throw new KanriApiError(FORMAT_ERROR);
	}

	return json;
};

export const fetchComparables = async (station: string) =>
	parseList(
		await request(`/comparables?station=${encodeURIComponent(station)}`),
		isComparable
	);
