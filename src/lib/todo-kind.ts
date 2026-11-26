import type { ManualTodo, RentAppraisalTodo, TODO, TodoKind } from "../types";
import type { IconName } from "./icon-name";

export const isManual = (todo: TODO): todo is ManualTodo =>
	todo.kind === "manual";

export const isRentAppraisal = (todo: TODO): todo is RentAppraisalTodo =>
	todo.kind === "rentAppraisal";

export const KIND_META = {
	manual: { icon: "pencil", label: "手動", modifier: "manual" },
	rentAppraisal: { icon: "yen", label: "家賃査定", modifier: "appraisal" }
} as const satisfies Record<
	TodoKind,
	{ icon: IconName; label: string; modifier: string }
>;
