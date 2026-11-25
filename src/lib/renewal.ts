import type { RenewalContract, TODO } from "../types";
import { addMonths } from "./date";

export const RENEWAL_LOOKAHEAD_MONTHS = 4;
const APPRAISAL_DUE_MONTHS_BEFORE_END = 3;

const createRentAppraisalTodo = (
	contract: RenewalContract,
	now: Date
): TODO => {
	const timestamp = now.toISOString();

	return {
		appraisal: null,
		completed: false,
		content: "",
		contract: {
			contractEndDate: contract.contractEndDate,
			currentRent: contract.currentRent,
			id: contract.id,
			ownerName: contract.ownerName
		},
		createdAt: timestamp,
		dueDate: addMonths(
			contract.contractEndDate,
			-APPRAISAL_DUE_MONTHS_BEFORE_END
		),
		id: crypto.randomUUID(),
		kind: "rentAppraisal",
		status: "todo",
		title: `${contract.propertyName} ${contract.roomNumber}号室`,
		updatedAt: timestamp
	};
};

export const planRentAppraisalTodos = (
	todos: TODO[],
	contracts: RenewalContract[],
	now: Date
) => {
	const tracked = new Set(todos.map(({ contract }) => contract?.id));

	return contracts
		.filter(({ id }) => !tracked.has(id))
		.map((contract) => createRentAppraisalTodo(contract, now));
};
