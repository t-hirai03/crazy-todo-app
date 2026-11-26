import { useDroppable } from "@dnd-kit/core";
import type { ReactNode } from "react";
import { cx } from "../lib/class-names";
import { toCellId } from "../lib/kanban-cell";
import { STATUS_META } from "../lib/task-status";
import type { TodoStatus } from "../types";
import { Icon } from "./Icon";

type KanbanCellProps = {
	children: ReactNode;
	count: number;
	placeholder: string;
	status: TodoStatus;
	top?: ReactNode;
};

export function KanbanCell({
	children,
	count,
	placeholder,
	status,
	top
}: KanbanCellProps) {
	const meta = STATUS_META[status];
	const { isOver, setNodeRef } = useDroppable({
		id: toCellId(status)
	});

	return (
		<section
			aria-label={meta.label}
			className={cx(
				"p-kanban-cell",
				`p-kanban-cell--${meta.modifier}`,
				isOver && "is-over"
			)}
			ref={setNodeRef}
		>
			<h2 className="p-kanban-cell__heading">
				<Icon name={meta.glyph} />
				{meta.label}
				<span className="p-kanban-cell__count">{count}</span>
			</h2>
			<div className="p-kanban-cell__body">
				{top}
				{count === 0 ? (
					<p className="p-kanban-cell__placeholder">{placeholder}</p>
				) : (
					<ul className="p-kanban-cell__list">{children}</ul>
				)}
			</div>
		</section>
	);
}
