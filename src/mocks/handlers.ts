import { delay, HttpResponse, http } from "msw";
import { addDays, addMonths, toDateString } from "../lib/date";
import { MOCK_KANRI_API_BASE_URL } from "../lib/kanri-client";
import type { RenewalContract } from "../types";
import type { MockContract } from "./data";
import { mockComparables, mockContracts } from "./data";

const LATENCY_MS = 600;

// 呼ばれるたびに今日を基準にすると、日をまたいで査定したときに同期時と満了日がずれるため、起動時に1回だけ決める
const BASE_DATE = toDateString(new Date());

const toRenewalContract = (
	{ daysUntilEnd, ...contract }: MockContract,
	today: string
): RenewalContract => ({
	...contract,
	contractEndDate: addDays(today, daysUntilEnd)
});

export const handlers = [
	http.get(`${MOCK_KANRI_API_BASE_URL}/contracts`, async ({ request }) => {
		await delay(LATENCY_MS);
		const today = BASE_DATE;
		const months = Number(
			new URL(request.url).searchParams.get("expiresWithinMonths") ?? "0"
		);
		const limit = addMonths(today, months);

		return HttpResponse.json(
			mockContracts
				.map((contract) => toRenewalContract(contract, today))
				.filter(
					({ contractEndDate }) =>
						contractEndDate >= today && contractEndDate <= limit
				)
		);
	}),
	http.get(`${MOCK_KANRI_API_BASE_URL}/contracts/:id`, async ({ params }) => {
		await delay(LATENCY_MS);
		const contract = mockContracts.find(({ id }) => id === params.id);

		return contract
			? HttpResponse.json(toRenewalContract(contract, BASE_DATE))
			: new HttpResponse(null, { status: 404 });
	}),
	http.get(`${MOCK_KANRI_API_BASE_URL}/comparables`, async ({ request }) => {
		await delay(LATENCY_MS);
		const station = new URL(request.url).searchParams.get("station");

		return HttpResponse.json(
			mockComparables.filter((comparable) => comparable.station === station)
		);
	})
];
