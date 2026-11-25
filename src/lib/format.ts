export const formatYen = (value: number) =>
	`${value.toLocaleString("ja-JP")}円`;

export const formatRate = (rate: number) => {
	const percent = (rate * 100).toFixed(1);

	return rate > 0 ? `+${percent}%` : `${percent}%`;
};
