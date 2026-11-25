import { describe, expect, it } from "vitest";
import { normalizeStoredTodos } from "./stored-todo";

const base = {
	content: "",
	createdAt: "2026-11-01T00:00:00.000Z",
	id: "a",
	title: "x",
	updatedAt: "2026-11-01T00:00:00.000Z"
};

describe("normalizeStoredTodos", () => {
	it("課題の配布時の形式（種類や状態がない）のTODOは、普通のタスクとして読み込む", () => {
		expect(normalizeStoredTodos([{ ...base, completed: true }])).toEqual([
			{
				...base,
				appraisal: null,
				completed: true,
				contractId: null,
				dueDate: null,
				kind: "manual",
				status: "done"
			}
		]);
	});

	it("廃止したオーナー承諾のタスクは読み込まない", () => {
		expect(
			normalizeStoredTodos([
				{ ...base, completed: false, kind: "ownerApproval" }
			])
		).toEqual([]);
	});
});
