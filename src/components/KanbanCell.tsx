import { useDroppable } from "@dnd-kit/core";
import type { ReactNode } from "react";
import { cx } from "../lib/class-names";
import { toCellId } from "../lib/kanban-cell";
import {
	STATUS_GLYPHS,
	STATUS_LABELS,
	STATUS_MODIFIERS
} from "../lib/task-status";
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
	const { isOver, setNodeRef } = useDroppable({
		id: toCellId(status)
	});

	return (
		<section
			aria-label={STATUS_LABELS[status]}
			className={cx(
				"p-kanban-cell",
				`p-kanban-cell--${STATUS_MODIFIERS[status]}`,
				isOver && "is-over"
			)}
			ref={setNodeRef}
		>
			<h2 className="p-kanban-cell__heading">
				<Icon name={STATUS_GLYPHS[status]} />
				{STATUS_LABELS[status]}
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
