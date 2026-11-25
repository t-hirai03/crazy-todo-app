import { describe, expect, it } from "vitest";
import { parseCellId, toCellId } from "./kanban-cell";

describe("parseCellId", () => {
	it("列のIDから状態を取り出す", () => {
		expect(parseCellId(toCellId("inProgress"))).toBe("inProgress");
	});

	it("列のIDでなければ null を返す", () => {
		expect(parseCellId("todo")).toBeNull();
		expect(parseCellId("column:other")).toBeNull();
		expect(parseCellId(1)).toBeNull();
	});
});
