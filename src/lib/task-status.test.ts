import { describe, expect, it } from "vitest";
import { buildTodo } from "../test/factories";
import { getEditableStatuses } from "./task-status";

describe("getEditableStatuses", () => {
	it("普通のタスクは、どの状態にも変えられる", () => {
		expect(getEditableStatuses(buildTodo())).toEqual([
			"todo",
			"inProgress",
			"done"
		]);
	});

	it("家賃査定のタスクは、手で状態を変えられない（査定すると完了になる）", () => {
		expect(getEditableStatuses(buildTodo({ kind: "rentAppraisal" }))).toEqual(
			[]
		);
	});
});
