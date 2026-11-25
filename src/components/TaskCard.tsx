import { useDraggable } from "@dnd-kit/core";
import type { KeyboardEventHandler, PointerEventHandler } from "react";
import { cx } from "../lib/class-names";
import { toLocalDateString } from "../lib/date";
import { getEditableStatuses, STATUS_LABELS } from "../lib/task-status";
import { summarizeContent } from "../lib/todo-text";
import type { TODO, TodoStatus } from "../types";
import { DueLabel } from "./DueLabel";
import { Icon } from "./Icon";

const STATUS_ICONS: Record<TodoStatus, string> = {
	done: "/figma/status-completed.svg",
	inProgress: "/figma/status-in-progress.svg",
	todo: "/figma/status-not-started.svg"
};

type TaskCardActions = {
	error: string | undefined;
	executing: boolean;
	onExecute: (todo: TODO) => void;
	onOpen: (todo: TODO) => void;
	onToggle: (todo: TODO) => void;
	today: string;
	todo: TODO;
};

function CardContent({
	error,
	executing,
	onExecute,
	onOpen,
	onToggle,
	today,
	todo
}: TaskCardActions) {
	const summary = summarizeContent(todo.content);
	const toggleable = getEditableStatuses(todo).includes("done");

	return (
		<>
			<label className="p-task-card__check">
				<input
					checked={todo.completed}
					className="u-visually-hidden"
					disabled={!toggleable}
					onChange={() => {
						onToggle(todo);
					}}
					type="checkbox"
				/>
				<img alt="" height="14" src={STATUS_ICONS[todo.status]} width="14" />
				<span className="u-visually-hidden">
					{toggleable
						? `「${todo.title}」を${todo.completed ? "未完了に戻す" : "完了にする"}`
						: `「${todo.title}」は${STATUS_LABELS[todo.status]}です`}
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
				{summary === "" || todo.kind === "rentAppraisal" ? null : (
					<p className="p-task-card__summary">{summary}</p>
				)}
				<p className="p-task-card__meta">
					<DueLabel
						completedAt={
							todo.completed ? toLocalDateString(todo.updatedAt) : null
						}
						dueDate={todo.dueDate}
						today={today}
					/>
				</p>
				{error === undefined ? null : (
					<p className="p-task-card__error" role="alert">
						<Icon name="alert" />
						{error}
					</p>
				)}
			</div>
			{todo.kind === "rentAppraisal" && !todo.completed ? (
				<button
					className="c-button c-button--outline c-button--small p-task-card__action"
					disabled={executing}
					onClick={() => {
						onExecute(todo);
					}}
					type="button"
				>
					{executing ? (
						<>
							<span aria-hidden="true" className="c-spinner" />
							査定中…
						</>
					) : (
						<>
							<Icon name="yen" />
							査定する
						</>
					)}
				</button>
			) : null}
		</>
	);
}

export function TaskCard(props: TaskCardActions & { draggable: boolean }) {
	const { draggable, executing, todo } = props;
	const { attributes, isDragging, listeners, setActivatorNodeRef, setNodeRef } =
		useDraggable({ disabled: !draggable || executing, id: todo.id });

	return (
		<li
			aria-busy={executing}
			className={cx(
				"p-task-card",
				todo.completed && "is-completed",
				draggable && "is-draggable",
				isDragging && "is-dragging"
			)}
			onPointerDown={
				listeners?.onPointerDown as PointerEventHandler | undefined
			}
			ref={setNodeRef}
		>
			<CardContent {...props} />
			{draggable ? (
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
			) : null}
		</li>
	);
}

export function TaskCardPreview({
	today,
	todo
}: {
	today: string;
	todo: TODO;
}) {
	return (
		<div className="p-task-card is-overlay">
			<CardContent
				error={undefined}
				executing={false}
				onExecute={() => {}}
				onOpen={() => {}}
				onToggle={() => {}}
				today={today}
				todo={todo}
			/>
		</div>
	);
}
