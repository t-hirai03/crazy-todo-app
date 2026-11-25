import { describe, expect, it } from "vitest";
import { buildContract, buildTodo } from "../test/factories";
import { planRentAppraisalTodos } from "./renewal";

const now = new Date("2026-11-25T00:00:00.000Z");

describe("planRentAppraisalTodos", () => {
	it("更新が近い契約ごとに、部屋名をタイトルにして、満了の3か月前を期限にした家賃査定のタスクを作る", () => {
		const [todo] = planRentAppraisalTodos(
			[],
			[buildContract({ contractEndDate: "2027-03-31", id: "c-1" })],
			now
		);

		expect(todo).toMatchObject({
			completed: false,
			contract: {
				contractEndDate: "2027-03-31",
				currentRent: 100000,
				id: "c-1",
				ownerName: "山田 太郎"
			},
			dueDate: "2026-12-31",
			kind: "rentAppraisal",
			title: "テストマンション 101号室"
		});
	});

	it("すでに家賃査定TODOがある契約には、もう一度作らない", () => {
		const existing = buildTodo({
			contract: {
				contractEndDate: "2027-03-31",
				currentRent: 100000,
				id: "c-1",
				ownerName: "山田 太郎"
			},
			kind: "rentAppraisal"
		});

		expect(
			planRentAppraisalTodos(
				[existing],
				[buildContract({ id: "c-1" }), buildContract({ id: "c-2" })],
				now
			).map(({ contract }) => contract?.id)
		).toEqual(["c-2"]);
	});
});
