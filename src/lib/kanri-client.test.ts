import { HttpResponse, http } from "msw";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { server } from "../mocks/node";
import { addMonths, toDateString } from "./date";
import {
	fetchComparables,
	fetchContract,
	fetchRenewalContracts,
	KanriApiError,
	MOCK_KANRI_API_BASE_URL
} from "./kanri-client";

beforeAll(() => {
	server.listen({ onUnhandledFrame: "error" });
});

afterEach(() => {
	server.resetHandlers();
});

afterAll(() => {
	server.close();
});

describe("契約データAPIのクライアント（MSWのモック経由）", () => {
	it("指定した月数以内に満了する契約だけを受け取る", async () => {
		const today = toDateString(new Date());
		const contracts = await fetchRenewalContracts(4);

		expect(contracts.length).toBeGreaterThan(0);
		expect(
			contracts.every(
				({ contractEndDate }) =>
					contractEndDate >= today && contractEndDate <= addMonths(today, 4)
			)
		).toBe(true);
	});

	it("存在しない契約は null を返す", async () => {
		expect(await fetchContract("unknown")).toBeNull();
	});

	it("駅を指定すると、その駅の成約事例だけを受け取る", async () => {
		const comparables = await fetchComparables("北千住");

		expect(comparables.every(({ station }) => station === "北千住")).toBe(true);
	});

	it("APIがエラーを返したら KanriApiError にする", async () => {
		server.use(
			http.get(
				`${MOCK_KANRI_API_BASE_URL}/comparables`,
				() => new HttpResponse(null, { status: 500 })
			)
		);

		await expect(fetchComparables("中目黒")).rejects.toThrow(KanriApiError);
	});

	it("APIが想定と違う形のデータを返したら KanriApiError にする", async () => {
		server.use(
			http.get(`${MOCK_KANRI_API_BASE_URL}/comparables`, () =>
				HttpResponse.json([{ id: 1, station: "中目黒" }])
			)
		);

		await expect(fetchComparables("中目黒")).rejects.toThrow(KanriApiError);
	});

	it("APIが JSON 以外を返したら KanriApiError にする", async () => {
		server.use(
			http.get(
				`${MOCK_KANRI_API_BASE_URL}/comparables`,
				() => new HttpResponse("<html>メンテナンス中</html>", { status: 200 })
			)
		);

		await expect(fetchComparables("中目黒")).rejects.toThrow(KanriApiError);
	});
});
