import { diffDays, formatMonthDay, toLocalDateString } from "../lib/date";
import { UPCOMING_DAYS } from "../lib/todo-groups";
import type { TODO } from "../types";
import { Icon } from "./Icon";

type DueTone = "normal" | "overdue" | "soon" | "today";

const TONE_CLASS_NAMES: Record<DueTone, string> = {
	normal: "c-due",
	overdue: "c-due c-due--overdue",
	soon: "c-due c-due--soon",
	today: "c-due c-due--today"
};

const describeDue = (
	dueDate: string,
	today: string
): { text: string; tone: DueTone } => {
	const days = diffDays(today, dueDate);
	const date = formatMonthDay(dueDate);

	if (days < 0) {
		return {
			text: `期限切れ（${date}・${String(-days)}日超過）`,
			tone: "overdue"
		};
	}

	if (days === 0) {
		return { text: "今日まで", tone: "today" };
	}

	return days <= UPCOMING_DAYS
		? { text: `${date}まで（あと${String(days)}日）`, tone: "soon" }
		: { text: `${date}まで`, tone: "normal" };
};

type DueLabelProps = {
	today: string;
	todo: Pick<TODO, "completed" | "dueDate" | "updatedAt">;
};

export function DueLabel({ today, todo }: DueLabelProps) {
	if (todo.completed) {
		return (
			<span className="c-due">
				<Icon name="check" />
				{`${formatMonthDay(toLocalDateString(todo.updatedAt))} 完了`}
			</span>
		);
	}

	if (todo.dueDate === null) {
		return null;
	}

	const { text, tone } = describeDue(todo.dueDate, today);

	return (
		<span className={TONE_CLASS_NAMES[tone]}>
			<Icon name={tone === "overdue" ? "alert" : "clock"} />
			{text}
		</span>
	);
}
