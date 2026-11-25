import { describe, expect, it } from "vitest";
import { buildTodo } from "../test/factories";
import { canDropTo } from "./task-status";

describe("canDropTo", () => {
	it("普通のタスクは、今と違う列ならどこへでも動かせる", () => {
		const todo = buildTodo({ status: "todo" });

		expect(canDropTo(todo, "inProgress")).toBe(true);
		expect(canDropTo(todo, "done")).toBe(true);
		expect(canDropTo(todo, "todo")).toBe(false);
	});

	it("家賃査定のタスクは、未完了のときに完了の列へだけ動かせる（査定が走る）", () => {
		const todo = buildTodo({ kind: "rentAppraisal" });

		expect(canDropTo(todo, "inProgress")).toBe(false);
		expect(canDropTo(todo, "done")).toBe(true);
		expect(
			canDropTo({ ...todo, completed: true, status: "done" }, "todo")
		).toBe(false);
	});
});
