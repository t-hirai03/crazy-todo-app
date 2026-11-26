const pad = (value: number) => String(value).padStart(2, "0");

export const toDateString = (date: Date) =>
	`${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const parseDateString = (dateString: string) => {
	const [year, month, day] = dateString.split("-").map(Number);

	return new Date(year, month - 1, day);
};

export const isDateString = (value: unknown): value is string =>
	typeof value === "string" &&
	/^\d{4}-\d{2}-\d{2}$/.test(value) &&
	toDateString(parseDateString(value)) === value;

export const addDays = (dateString: string, days: number) => {
	const date = parseDateString(dateString);
	date.setDate(date.getDate() + days);

	return toDateString(date);
};

export const addMonths = (dateString: string, months: number) => {
	const date = parseDateString(dateString);
	const day = date.getDate();
	const target = new Date(date.getFullYear(), date.getMonth() + months, 1);
	const lastDayOfTargetMonth = new Date(
		target.getFullYear(),
		target.getMonth() + 1,
		0
	).getDate();
	target.setDate(Math.min(day, lastDayOfTargetMonth));

	return toDateString(target);
};

export const diffDays = (from: string, to: string) =>
	Math.round(
		(parseDateString(to).getTime() - parseDateString(from).getTime()) /
			(24 * 60 * 60 * 1000)
	);

export const formatDateJa = (dateString: string) => {
	const date = parseDateString(dateString);

	return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
};

export const formatMonthDay = (dateString: string) => {
	const date = parseDateString(dateString);

	return `${date.getMonth() + 1}/${date.getDate()}`;
};

export const formatSlashDate = (dateString: string) =>
	dateString.replaceAll("-", "/");

export const toLocalDateString = (isoString: string) =>
	toDateString(new Date(isoString));
