import { describe, expect, it } from "vitest";
import { addMonths, diffDays, isDateString } from "./date";

describe("addMonths", () => {
	it("移動先の月に同じ日が無ければ月末にそろえる", () => {
		expect(addMonths("2027-05-31", -3)).toBe("2027-02-28");
	});

	it("年をまたいで移動できる", () => {
		expect(addMonths("2027-01-15", -3)).toBe("2026-10-15");
	});
});

describe("diffDays", () => {
	it("2つの日付の差を日数で返す", () => {
		expect(diffDays("2026-11-25", "2026-12-02")).toBe(7);
	});
});

describe("isDateString", () => {
	it("実在する YYYY-MM-DD だけを日付として扱う", () => {
		expect(isDateString("2026-11-25")).toBe(true);
		expect(isDateString("2026-02-30")).toBe(false);
		expect(isDateString("2026/11/25")).toBe(false);
	});
});
