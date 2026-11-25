import type { KeyboardEvent, ToggleEvent } from "react";
import { useEffect, useId, useRef, useState } from "react";
import {
	buildMonthGrid,
	endOfWeek,
	formatDateWithWeekday,
	formatMonthLabel,
	startOfWeek,
	toMonthStart,
	WEEKDAY_LABELS
} from "../lib/calendar";
import { cx } from "../lib/class-names";
import { addDays, addMonths } from "../lib/date";
import { Icon } from "./Icon";

type DatePickerProps = {
	id: string;
	min: string;
	onChange: (value: string | null) => void;
	value: string | null;
};

const KEY_STEPS: Record<string, number> = {
	ArrowDown: 7,
	ArrowLeft: -1,
	ArrowRight: 1,
	ArrowUp: -7
};

const POPOVER_WIDTH = 296;
const VIEWPORT_MARGIN = 8;

export function DatePicker({ id, min, onChange, value }: DatePickerProps) {
	const triggerRef = useRef<HTMLButtonElement>(null);
	const popoverRef = useRef<HTMLDivElement>(null);
	const [open, setOpen] = useState(false);
	const [focusDate, setFocusDate] = useState(value ?? min);
	const [position, setPosition] = useState({ left: 0, top: 0 });
	const monthId = useId();
	const viewMonth = toMonthStart(focusDate);

	useEffect(() => {
		if (open) {
			popoverRef.current
				?.querySelector<HTMLButtonElement>(`[data-date="${focusDate}"]`)
				?.focus();
		}
	}, [focusDate, open]);

	const openPicker = () => {
		const rect = triggerRef.current?.getBoundingClientRect();

		if (rect !== undefined) {
			setPosition({
				left: Math.max(
					VIEWPORT_MARGIN,
					Math.min(
						rect.left,
						window.innerWidth - POPOVER_WIDTH - VIEWPORT_MARGIN
					)
				),
				top: rect.bottom + 4
			});
		}

		setFocusDate(value !== null && value >= min ? value : min);
		popoverRef.current?.showPopover();
	};

	const close = () => {
		popoverRef.current?.hidePopover();
		triggerRef.current?.focus();
	};

	const select = (date: string | null) => {
		onChange(date);
		close();
	};

	const moveFocus = (next: string) => {
		setFocusDate(next < min ? min : next);
	};

	const handleGridKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
		const step = KEY_STEPS[event.key] as number | undefined;

		if (step !== undefined) {
			moveFocus(addDays(focusDate, step));
		} else if (event.key === "PageUp" || event.key === "PageDown") {
			moveFocus(addMonths(focusDate, event.key === "PageUp" ? -1 : 1));
		} else if (event.key === "Home") {
			moveFocus(startOfWeek(focusDate));
		} else if (event.key === "End") {
			moveFocus(endOfWeek(focusDate));
		} else {
			return;
		}

		event.preventDefault();
	};

	const quickPicks = [
		{ date: min, label: "今日" },
		{ date: addDays(min, 1), label: "明日" },
		{ date: addDays(min, 7), label: "1週間後" }
	];

	return (
		<div className="c-date-picker">
			<button
				aria-haspopup="dialog"
				className={cx("c-date-picker__trigger", value === null && "is-empty")}
				id={id}
				onClick={openPicker}
				ref={triggerRef}
				type="button"
			>
				<Icon name="calendar" />
				{value === null ? "期限を選ぶ" : formatDateWithWeekday(value)}
			</button>
			<div
				aria-label="期限を選ぶ"
				className="c-date-picker__popover"
				onKeyDown={(event) => {
					if (event.key === "Escape") {
						event.preventDefault();
						event.stopPropagation();
						close();
					}
				}}
				onToggle={(event: ToggleEvent<HTMLDivElement>) => {
					setOpen(event.newState === "open");
				}}
				popover="auto"
				ref={popoverRef}
				role="dialog"
				style={{ left: position.left, top: position.top }}
			>
				<div className="c-date-picker__quick">
					{quickPicks.map((pick) => (
						<button
							className="c-date-picker__chip"
							key={pick.label}
							onClick={() => {
								select(pick.date);
							}}
							type="button"
						>
							{pick.label}
						</button>
					))}
				</div>
				<div className="c-date-picker__header">
					<button
						aria-label="前の月"
						className="c-date-picker__nav"
						disabled={viewMonth <= toMonthStart(min)}
						onClick={() => {
							moveFocus(addMonths(focusDate, -1));
						}}
						type="button"
					>
						<Icon name="chevron-left" />
					</button>
					<p aria-live="polite" className="c-date-picker__month" id={monthId}>
						{formatMonthLabel(viewMonth)}
					</p>
					<button
						aria-label="次の月"
						className="c-date-picker__nav"
						onClick={() => {
							moveFocus(addMonths(focusDate, 1));
						}}
						type="button"
					>
						<Icon name="chevron-right" />
					</button>
				</div>
				<div
					aria-labelledby={monthId}
					className="c-date-picker__grid"
					onKeyDown={handleGridKeyDown}
					role="grid"
				>
					<div className="c-date-picker__row" role="row">
						{WEEKDAY_LABELS.map((label, index) => (
							<span
								className={cx(
									"c-date-picker__weekday",
									index === 0 && "is-sunday",
									index === 6 && "is-saturday"
								)}
								key={label}
								role="columnheader"
							>
								{label}
							</span>
						))}
					</div>
					{buildMonthGrid(viewMonth).map((week) => (
						<div className="c-date-picker__row" key={week[0].date} role="row">
							{week.map((day) => (
								<span key={day.date} role="gridcell">
									<button
										aria-label={formatDateWithWeekday(day.date)}
										aria-pressed={day.date === value}
										className={cx(
											"c-date-picker__day",
											!day.inMonth && "is-outside",
											day.date === min && "is-today",
											day.date === value && "is-selected"
										)}
										data-date={day.date}
										disabled={day.date < min}
										onClick={() => {
											select(day.date);
										}}
										tabIndex={day.date === focusDate ? 0 : -1}
										type="button"
									>
										{Number(day.date.slice(8))}
									</button>
								</span>
							))}
						</div>
					))}
				</div>
				<div className="c-date-picker__footer">
					<button
						className="c-button c-button--text c-button--small"
						onClick={() => {
							select(null);
						}}
						type="button"
					>
						期限なし
					</button>
					<button
						className="c-button c-button--text c-button--small"
						onClick={close}
						type="button"
					>
						キャンセル
					</button>
				</div>
			</div>
		</div>
	);
}
