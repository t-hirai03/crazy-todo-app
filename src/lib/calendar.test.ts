import { describe, expect, it } from "vitest";
import {
	buildMonthGrid,
	endOfWeek,
	formatDateWithWeekday,
	startOfWeek,
	toMonthStart
} from "./calendar";

describe("buildMonthGrid", () => {
	it("日曜始まりの週ごとに並べ、前後の月の日も埋めて区別する", () => {
		const weeks = buildMonthGrid("2026-11-01");

		expect(weeks).toHaveLength(5);
		expect(weeks[0][0]).toEqual({ date: "2026-11-01", inMonth: true });
		expect(weeks.at(-1)?.at(-1)).toEqual({
			date: "2026-12-05",
			inMonth: false
		});
	});

	it("月の初日が週の途中なら、前の月の日から始める", () => {
		expect(buildMonthGrid("2026-12-01")[0][0]).toEqual({
			date: "2026-11-29",
			inMonth: false
		});
	});
});

describe("日付の表示と週の境目", () => {
	it("曜日つきの日本語で表示する", () => {
		expect(formatDateWithWeekday("2026-11-27")).toBe("2026年11月27日（金）");
	});

	it("週の頭（日曜）と終わり（土曜）を求める", () => {
		expect(startOfWeek("2026-11-25")).toBe("2026-11-22");
		expect(endOfWeek("2026-11-25")).toBe("2026-11-28");
		expect(toMonthStart("2026-11-25")).toBe("2026-11-01");
	});
});
