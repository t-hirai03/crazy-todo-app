import type { TodoKind } from "../types";

export type IconName =
	| "alert"
	| "calendar"
	| "check"
	| "check-circle"
	| "chevron-left"
	| "chevron-right"
	| "circle"
	| "clock"
	| "close"
	| "copy"
	| "grip"
	| "list"
	| "pencil"
	| "plus"
	| "progress"
	| "trash"
	| "yen";

export const KIND_META: Record<
	TodoKind,
	{ icon: IconName; label: string; modifier: string }
> = {
	manual: { icon: "pencil", label: "手動", modifier: "manual" },
	rentAppraisal: { icon: "yen", label: "家賃査定", modifier: "appraisal" }
};
