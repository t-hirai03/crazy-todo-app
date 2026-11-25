import { describe, expect, it } from "vitest";
import { parseCellId, toCellId } from "./kanban-cell";

describe("parseCellId", () => {
	it("段と列を組み合わせたマスのIDから、種類と状態を取り出す", () => {
		expect(parseCellId(toCellId("rentAppraisal", "done"))).toEqual({
			kind: "rentAppraisal",
			status: "done"
		});
	});

	it("マスのIDでなければ null を返す", () => {
		expect(parseCellId("todo")).toBeNull();
		expect(parseCellId("other:done")).toBeNull();
		expect(parseCellId(1)).toBeNull();
	});
});
