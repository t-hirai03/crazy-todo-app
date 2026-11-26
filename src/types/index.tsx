import type { TodoStatus } from "../lib/task-status";

export type { TodoStatus };

export type RentProposal = "decrease" | "increase" | "keep";

export type Comparable = {
	area: number;
	builtYear: number;
	contractedOn: string;
	id: string;
	name: string;
	rent: number;
	station: string;
	walkMinutes: number;
};

export type AppraisalComparable = Pick<
	Comparable,
	"area" | "builtYear" | "id" | "name" | "rent" | "walkMinutes"
> & {
	adjustedUnitPrice: number;
	ageFactor: number;
	unitPrice: number;
	walkFactor: number;
};

export type Appraisal = {
	appraisedAt: string;
	appraisedRent: number;
	comparables: AppraisalComparable[];
	currentRent: number;
	proposal: RentProposal;
	proposalText: string;
	proposedRent: number;
};

export type RenewalContract = {
	area: number;
	builtYear: number;
	contractEndDate: string;
	currentRent: number;
	id: string;
	ownerName: string;
	propertyName: string;
	roomNumber: string;
	station: string;
	walkMinutes: number;
};

export type TodoContract = Pick<
	RenewalContract,
	"contractEndDate" | "currentRent" | "id" | "ownerName"
>;

type TodoBase = {
	completed: boolean;
	content: string;
	createdAt: string;
	dueDate: string | null;
	id: string;
	status: TodoStatus;
	title: string;
	updatedAt: string;
};

export type ManualTodo = TodoBase & { kind: "manual" };

export type RentAppraisalTodo = TodoBase & {
	appraisal: Appraisal | null;
	contract: TodoContract;
	kind: "rentAppraisal";
};

export type TODO = ManualTodo | RentAppraisalTodo;

export type TodoKind = TODO["kind"];

export type NewTODO = Pick<TODO, "content" | "title"> &
	Partial<Pick<TODO, "dueDate">>;

export type UpdateTODO = Partial<
	Pick<TODO, "completed" | "content" | "dueDate" | "status" | "title">
>;

export type ApiError = {
	message: string;
};
