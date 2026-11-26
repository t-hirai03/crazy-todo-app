import { useDraggable } from "@dnd-kit/core";
import type { KeyboardEventHandler, PointerEventHandler } from "react";
import { cx } from "../lib/class-names";
import { STATUS_META } from "../lib/task-status";
import { summarizeContent } from "../lib/todo-text";
import type { ManualTodo } from "../types";
import { DueLabel } from "./DueLabel";
import { Icon } from "./Icon";

type TaskCardProps = {
	onOpen: (todo: ManualTodo) => void;
	onToggle: (todo: ManualTodo) => void;
	today: string;
	todo: ManualTodo;
};

function CardContent({ onOpen, onToggle, today, todo }: TaskCardProps) {
	const summary = summarizeContent(todo.content);

	return (
		<>
			<label
				className={`p-task-card__check p-task-card__check--${STATUS_META[todo.status].modifier}`}
			>
				<input
					checked={todo.completed}
					className="u-visually-hidden"
					onChange={() => {
						onToggle(todo);
					}}
					type="checkbox"
				/>
				<Icon name={STATUS_META[todo.status].glyph} />
				<span className="u-visually-hidden">
					{`「${todo.title}」を${todo.completed ? "未完了に戻す" : "完了にする"}`}
				</span>
			</label>
			<div className="p-task-card__body">
				<h3 className="p-task-card__title">
					<button
						className="p-task-card__select"
						onClick={() => {
							onOpen(todo);
						}}
						type="button"
					>
						{todo.title}
					</button>
				</h3>
				{summary === "" ? null : (
					<p className="p-task-card__summary">{summary}</p>
				)}
				<p className="p-task-card__meta">
					<DueLabel today={today} todo={todo} />
				</p>
			</div>
		</>
	);
}

export function TaskCard(props: TaskCardProps) {
	const { todo } = props;
	const { attributes, isDragging, listeners, setActivatorNodeRef, setNodeRef } =
		useDraggable({ id: todo.id });

	return (
		<li
			className={cx(
				"p-task-card",
				todo.completed && "is-completed",
				isDragging && "is-dragging"
			)}
			onPointerDown={
				listeners?.onPointerDown as PointerEventHandler | undefined
			}
			ref={setNodeRef}
		>
			<CardContent {...props} />
			<button
				{...attributes}
				aria-label={`「${todo.title}」を別の列へ移動`}
				className="p-task-card__handle"
				onKeyDown={listeners?.onKeyDown as KeyboardEventHandler | undefined}
				ref={setActivatorNodeRef}
				type="button"
			>
				<Icon name="grip" />
			</button>
		</li>
	);
}

export function TaskCardPreview({
	today,
	todo
}: Pick<TaskCardProps, "today" | "todo">) {
	return (
		<div className="p-task-card is-overlay">
			<CardContent
				onOpen={() => {}}
				onToggle={() => {}}
				today={today}
				todo={todo}
			/>
		</div>
	);
}
