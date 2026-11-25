export type TodoKind = "manual" | "rentAppraisal";

export type TodoStatus = "done" | "inProgress" | "todo";

export type RentProposal = "decrease" | "increase" | "keep";

export type AppraisalComparable = {
	adjustedUnitPrice: number;
	ageFactor: number;
	area: number;
	builtYear: number;
	id: string;
	name: string;
	rent: number;
	unitPrice: number;
	walkFactor: number;
	walkMinutes: number;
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

export type TodoContract = Pick<
	RenewalContract,
	"contractEndDate" | "currentRent" | "id" | "ownerName"
>;

export type TODO = {
	appraisal: Appraisal | null;
	completed: boolean;
	content: string;
	contract: TodoContract | null;
	createdAt: string;
	dueDate: string | null;
	id: string;
	kind: TodoKind;
	status: TodoStatus;
	title: string;
	updatedAt: string;
};

export type NewTODO = {
	content: string;
	dueDate?: string | null;
	title: string;
};

export type UpdateTODO = {
	completed?: boolean;
	content?: string;
	dueDate?: string | null;
	status?: TodoStatus;
	title?: string;
};

export type ApiError = {
	message: string;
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
