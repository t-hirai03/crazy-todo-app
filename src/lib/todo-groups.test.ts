import { describe, expect, it } from "vitest";
import { buildTodo } from "../test/factories";
import {
	countByView,
	countOverdue,
	filterTodos,
	groupByStatus,
	sortAppraisals
} from "./todo-groups";

const ids = (todos: { id: string }[]) => todos.map(({ id }) => id);

describe("groupByStatus", () => {
	it("未対応・進行中は期限が近い順に並べ、期限なしは最後にする", () => {
		const columns = groupByStatus([
			buildTodo({ id: "no-due" }),
			buildTodo({ dueDate: "2026-12-10", id: "later" }),
			buildTodo({ dueDate: "2026-11-20", id: "overdue" }),
			buildTodo({ dueDate: "2026-12-01", id: "doing", status: "inProgress" })
		]);

		expect(ids(columns.todo)).toEqual(["overdue", "later", "no-due"]);
		expect(ids(columns.inProgress)).toEqual(["doing"]);
	});

	it("完了は最近完了した順に並べる", () => {
		const columns = groupByStatus([
			buildTodo({
				completed: true,
				id: "old",
				updatedAt: "2026-11-20T00:00:00.000Z"
			}),
			buildTodo({
				completed: true,
				id: "new",
				updatedAt: "2026-11-24T00:00:00.000Z"
			})
		]);

		expect(ids(columns.done)).toEqual(["new", "old"]);
	});
});

describe("filterTodos", () => {
	const today = "2026-11-25";
	const todos = [
		buildTodo({ dueDate: "2026-11-20", id: "overdue" }),
		buildTodo({ dueDate: "2026-12-02", id: "week" }),
		buildTodo({ dueDate: "2026-12-03", id: "later" }),
		buildTodo({ completed: true, dueDate: "2026-11-26", id: "done" }),
		buildTodo({ dueDate: "2026-11-20", id: "appraisal", kind: "rentAppraisal" })
	];

	it("すべては、家賃査定を除いた普通のタスクだけにする", () => {
		expect(ids(filterTodos(todos, "all", today))).toEqual([
			"overdue",
			"week",
			"later",
			"done"
		]);
	});

	it("期限が近いは、期限切れと7日以内に期限が来る未完了の普通のタスクだけにする", () => {
		expect(ids(filterTodos(todos, "upcoming", today))).toEqual([
			"overdue",
			"week"
		]);
	});

	it("家賃査定は、家賃査定のタスクだけにする", () => {
		expect(ids(filterTodos(todos, "rentAppraisal", today))).toEqual([
			"appraisal"
		]);
	});

	it("サイドバーの件数は、それぞれの画面の未完了のタスクを数える", () => {
		expect(countByView(todos, today)).toEqual({
			all: 3,
			rentAppraisal: 1,
			upcoming: 2
		});
	});
});

describe("sortAppraisals", () => {
	it("査定待ちを期限が近い順に先に並べ、査定済みは最近終わった順に後ろへ並べる", () => {
		expect(
			ids(
				sortAppraisals([
					buildTodo({
						completed: true,
						id: "done",
						kind: "rentAppraisal",
						updatedAt: "2026-11-24T00:00:00.000Z"
					}),
					buildTodo({
						dueDate: "2026-12-10",
						id: "later",
						kind: "rentAppraisal"
					}),
					buildTodo({
						dueDate: "2026-12-01",
						id: "soon",
						kind: "rentAppraisal"
					})
				])
			)
		).toEqual(["soon", "later", "done"]);
	});
});

describe("countOverdue", () => {
	it("未完了で期限を過ぎたTODOだけを数える", () => {
		expect(
			countOverdue(
				[
					buildTodo({ dueDate: "2026-11-24" }),
					buildTodo({ completed: true, dueDate: "2026-11-24" }),
					buildTodo({ dueDate: "2026-11-25" })
				],
				"2026-11-25"
			)
		).toBe(1);
	});
});
