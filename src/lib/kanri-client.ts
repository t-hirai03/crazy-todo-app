import type { Comparable, RenewalContract } from "../types";

export const MOCK_KANRI_API_BASE_URL = "https://kanri.example.test";

export const kanriApiBaseUrl =
	process.env.KANRI_API_BASE_URL ?? MOCK_KANRI_API_BASE_URL;

export const shouldMockKanriApi = process.env.KANRI_API_BASE_URL === undefined;

export class KanriApiError extends Error {}

const request = async <T>(path: string) => {
	const response = await fetch(new URL(path, kanriApiBaseUrl)).catch(
		(error: unknown) => {
			throw new KanriApiError("契約データに接続できませんでした", {
				cause: error
			});
		}
	);

	if (response.status === 404) {
		return null;
	}

	if (!response.ok) {
		throw new KanriApiError(
			`契約データの取得に失敗しました（${String(response.status)}）`
		);
	}

	return (await response.json()) as T;
};

export const fetchRenewalContracts = async (withinMonths: number) =>
	(await request<RenewalContract[]>(
		`/contracts?expiresWithinMonths=${String(withinMonths)}`
	)) ?? [];

export const fetchContract = (contractId: string) =>
	request<RenewalContract>(`/contracts/${encodeURIComponent(contractId)}`);

export const fetchComparables = async (station: string) =>
	(await request<Comparable[]>(
		`/comparables?station=${encodeURIComponent(station)}`
	)) ?? [];
