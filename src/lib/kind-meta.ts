import type { TodoKind } from "../types";
import type { IconName } from "./icon-name";

export const KIND_META: Record<
	TodoKind,
	{ icon: IconName; label: string; modifier: string }
> = {
	manual: { icon: "pencil", label: "手動", modifier: "manual" },
	rentAppraisal: { icon: "yen", label: "家賃査定", modifier: "appraisal" }
};
