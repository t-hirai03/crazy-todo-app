import type { RenewalContract, TODO } from "../types";
import { addMonths, formatDateJa } from "./date";
import { formatYen } from "./format";

export const RENEWAL_LOOKAHEAD_MONTHS = 4;
const APPRAISAL_DUE_MONTHS_BEFORE_END = 3;

const roomLabel = (contract: RenewalContract) =>
	`${contract.propertyName} ${contract.roomNumber}号室`;

export const createRentAppraisalTodo = (
	contract: RenewalContract,
	now: Date
): TODO => {
	const timestamp = now.toISOString();

	return {
		appraisal: null,
		completed: false,
		content: [
			`満了日：${formatDateJa(contract.contractEndDate)}`,
			`家賃：${formatYen(contract.currentRent)}`,
			`オーナー：${contract.ownerName} 様`
		].join("\n"),
		contractId: contract.id,
		createdAt: timestamp,
		dueDate: addMonths(
			contract.contractEndDate,
			-APPRAISAL_DUE_MONTHS_BEFORE_END
		),
		id: crypto.randomUUID(),
		kind: "rentAppraisal",
		status: "todo",
		title: roomLabel(contract),
		updatedAt: timestamp
	};
};

export const planRentAppraisalTodos = (
	todos: TODO[],
	contracts: RenewalContract[],
	now: Date
) => {
	const tracked = new Set(
		todos
			.filter(({ kind }) => kind === "rentAppraisal")
			.map(({ contractId }) => contractId)
	);

	return contracts
		.filter(({ id }) => !tracked.has(id))
		.map((contract) => createRentAppraisalTodo(contract, now));
};
