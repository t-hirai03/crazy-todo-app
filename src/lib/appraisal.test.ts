import { describe, expect, it } from "vitest";
import { buildComparable, buildContract } from "../test/factories";
import { AppraisalError, appraise, selectComparables } from "./appraisal";

const now = new Date("2026-11-25T00:00:00.000Z");

const sameComparables = (rent: number, count = 3) =>
	Array.from({ length: count }, (_, index) =>
		buildComparable({ id: `n-${String(index)}`, rent })
	);

describe("selectComparables", () => {
	it("同じ駅の事例だけを、面積が近い順に最大5件選ぶ", () => {
		const contract = buildContract({ area: 25 });
		const comparables = [
			buildComparable({ area: 40, id: "far" }),
			buildComparable({ area: 25, id: "other-station", station: "北千住" }),
			...[24, 26, 23, 27, 22].map((area) =>
				buildComparable({ area, id: `near-${String(area)}` })
			)
		];

		expect(
			selectComparables(contract, comparables).map(({ id }) => id)
		).toEqual(["near-24", "near-26", "near-23", "near-27", "near-22"]);
	});
});

describe("appraise", () => {
	it("条件が同じ事例なら、事例の㎡単価×面積を1,000円単位に丸めて査定額にする", () => {
		const appraisal = appraise(
			buildContract({ currentRent: 100000 }),
			sameComparables(100400),
			now
		);

		expect(appraisal.appraisedRent).toBe(100000);
	});

	it("対象が事例より新しく駅に近いほど、事例の単価を高く補正する", () => {
		const appraisal = appraise(
			buildContract({ builtYear: 2014, walkMinutes: 4 }),
			sameComparables(100000),
			now
		);

		expect(appraisal.comparables[0]).toMatchObject({
			adjustedUnitPrice: 4162,
			ageFactor: 1.02,
			walkFactor: 1.02
		});
	});

	it("相場との差が3%未満なら据え置きを提案する", () => {
		const appraisal = appraise(
			buildContract({ currentRent: 100000 }),
			sameComparables(102000),
			now
		);

		expect(appraisal).toMatchObject({
			proposal: "keep",
			proposedRent: 100000
		});
	});

	it("相場より安ければ増額を提案し、上げ幅は10%までに抑える", () => {
		const appraisal = appraise(
			buildContract({ currentRent: 100000 }),
			sameComparables(130000),
			now
		);

		expect(appraisal).toMatchObject({
			appraisedRent: 130000,
			proposal: "increase",
			proposedRent: 110000
		});
	});

	it("相場より高ければ査定額への減額を提案する", () => {
		const appraisal = appraise(
			buildContract({ currentRent: 100000 }),
			sameComparables(90000),
			now
		);

		expect(appraisal).toMatchObject({
			proposal: "decrease",
			proposedRent: 90000
		});
	});

	it("オーナー向けの提案文に、宛名・現在の家賃・提案内容を入れる", () => {
		const { proposalText } = appraise(
			buildContract({ currentRent: 100000, ownerName: "佐藤 花子" }),
			sameComparables(130000),
			now
		);

		expect(proposalText).toContain("佐藤 花子 様");
		expect(proposalText).toContain("現在の家賃：100,000円");
		expect(proposalText).toContain("ご提案：増額（更新後の家賃 110,000円）");
	});

	it("上げ幅の上限を1,000円単位に切り捨てると今の家賃を超えないときは、据え置きを提案する", () => {
		expect(
			appraise(
				buildContract({ currentRent: 5000 }),
				sameComparables(10000),
				now
			)
		).toMatchObject({ proposal: "keep", proposedRent: 5000 });
	});

	it("面積か成約賃料が0以下の事例は、査定に使わない", () => {
		const comparables = [
			...sameComparables(100000),
			buildComparable({ area: 0, id: "zero-area" }),
			buildComparable({ id: "zero-rent", rent: 0 })
		];

		expect(
			selectComparables(buildContract(), comparables).map(({ id }) => id)
		).not.toContain("zero-area");
		expect(
			selectComparables(buildContract(), comparables).map(({ id }) => id)
		).not.toContain("zero-rent");
	});

	it("契約の家賃か面積が0以下なら査定できない", () => {
		expect(() =>
			appraise(buildContract({ currentRent: 0 }), sameComparables(100000), now)
		).toThrow(AppraisalError);
	});

	it("同じ駅の成約事例が3件未満なら査定できない", () => {
		expect(() =>
			appraise(buildContract(), sameComparables(100000, 2), now)
		).toThrow(AppraisalError);
	});
});
