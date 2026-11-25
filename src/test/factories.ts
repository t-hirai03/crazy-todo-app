import type { Comparable, RenewalContract, TODO } from "../types";

export const buildTodo = (overrides: Partial<TODO> = {}): TODO => ({
	appraisal: null,
	completed: false,
	content: "",
	contractId: null,
	createdAt: "2026-11-01T00:00:00.000Z",
	dueDate: null,
	id: "todo-1",
	kind: "manual",
	status: overrides.completed === true ? "done" : "todo",
	title: "TODO",
	updatedAt: "2026-11-01T00:00:00.000Z",
	...overrides
});

export const buildContract = (
	overrides: Partial<RenewalContract> = {}
): RenewalContract => ({
	area: 25,
	builtYear: 2012,
	contractEndDate: "2027-03-31",
	currentRent: 100000,
	id: "c-1",
	ownerName: "山田 太郎",
	propertyName: "テストマンション",
	roomNumber: "101",
	station: "中目黒",
	walkMinutes: 6,
	...overrides
});

export const buildComparable = (
	overrides: Partial<Comparable> = {}
): Comparable => ({
	area: 25,
	builtYear: 2012,
	contractedOn: "2026-10-01",
	id: "n-1",
	name: "事例マンション",
	rent: 100000,
	station: "中目黒",
	walkMinutes: 6,
	...overrides
});
