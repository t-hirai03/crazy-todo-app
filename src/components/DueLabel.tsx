import { diffDays, formatMonthDay } from "../lib/date";
import { UPCOMING_DAYS } from "../lib/todo-groups";
import { Icon } from "./Icon";

type DueLabelProps = {
	completedAt: string | null;
	dueDate: string | null;
	today: string;
};

const describeDue = (dueDate: string, today: string) => {
	const days = diffDays(today, dueDate);

	if (days < 0) {
		return {
			modifier: "c-due--overdue",
			text: `期限切れ（${formatMonthDay(dueDate)}・${String(-days)}日超過）`
		};
	}

	if (days === 0) {
		return { modifier: "c-due--today", text: "今日まで" };
	}

	return {
		modifier: days <= UPCOMING_DAYS ? "c-due--soon" : "",
		text:
			days <= UPCOMING_DAYS
				? `${formatMonthDay(dueDate)}まで（あと${String(days)}日）`
				: `${formatMonthDay(dueDate)}まで`
	};
};

export function DueLabel({ completedAt, dueDate, today }: DueLabelProps) {
	if (completedAt !== null) {
		return (
			<span className="c-due">
				<Icon name="check" />
				{`${formatMonthDay(completedAt)} 完了`}
			</span>
		);
	}

	if (dueDate === null) {
		return null;
	}

	const { modifier, text } = describeDue(dueDate, today);

	return (
		<span className={`c-due ${modifier}`.trim()}>
			<Icon name={modifier === "c-due--overdue" ? "alert" : "clock"} />
			{text}
		</span>
	);
}
