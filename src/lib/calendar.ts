import { addDays, addMonths, parseDateString } from "./date";

export type CalendarDay = { date: string; inMonth: boolean };

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

export const toMonthStart = (dateString: string) =>
	`${dateString.slice(0, 7)}-01`;

export const buildMonthGrid = (monthStart: string): CalendarDay[][] => {
	const first = parseDateString(monthStart);
	const gridStart = addDays(monthStart, -first.getDay());
	const nextMonth = addMonths(monthStart, 1);
	const weeks: CalendarDay[][] = [];

	for (let cursor = gridStart; cursor < nextMonth; ) {
		const week: CalendarDay[] = [];

		for (let i = 0; i < 7; i += 1) {
			week.push({
				date: cursor,
				inMonth: cursor.startsWith(monthStart.slice(0, 7))
			});
			cursor = addDays(cursor, 1);
		}

		weeks.push(week);
	}

	return weeks;
};

export const formatMonthLabel = (monthStart: string) => {
	const date = parseDateString(monthStart);

	return `${String(date.getFullYear())}年${String(date.getMonth() + 1)}月`;
};

export const formatDateWithWeekday = (dateString: string) => {
	const date = parseDateString(dateString);

	return `${String(date.getFullYear())}年${String(date.getMonth() + 1)}月${String(date.getDate())}日（${WEEKDAYS[date.getDay()]}）`;
};

const getWeekday = (dateString: string) => parseDateString(dateString).getDay();

export const WEEKDAY_LABELS = WEEKDAYS;

export const startOfWeek = (dateString: string) =>
	addDays(dateString, -getWeekday(dateString));

export const endOfWeek = (dateString: string) =>
	addDays(dateString, 6 - getWeekday(dateString));
