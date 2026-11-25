import type { Announcements, DragEndEvent } from "@dnd-kit/core";
import {
	DndContext,
	DragOverlay,
	KeyboardSensor,
	PointerSensor,
	useSensor,
	useSensors
} from "@dnd-kit/core";
import { useState } from "react";
import { parseCellId } from "../lib/kanban-cell";
import { columnKeyboardCoordinates } from "../lib/kanban-keyboard";
import { STATUS_LABELS, TODO_STATUSES } from "../lib/task-status";
import { groupByStatus } from "../lib/todo-groups";
import type { NewTODO, TODO, TodoStatus } from "../types";
import { KanbanCell } from "./KanbanCell";
import { QuickAddForm } from "./QuickAddForm";
import { TaskCard, TaskCardPreview } from "./TaskCard";

type TaskBoardProps = {
	adding: boolean;
	onCancelAdd: () => void;
	onCreate: (input: NewTODO) => Promise<boolean>;
	onMove: (todo: TODO, status: TodoStatus) => void;
	onOpen: (todo: TODO) => void;
	today: string;
	todos: TODO[];
};

const describeColumn = (id: unknown) => {
	const status = parseCellId(id);

	return status === null ? null : `${STATUS_LABELS[status]}の列`;
};

export function TaskBoard({
	adding,
	onCancelAdd,
	onCreate,
	onMove,
	onOpen,
	today,
	todos
}: TaskBoardProps) {
	const [draggingId, setDraggingId] = useState<string | null>(null);
	const sensors = useSensors(
		useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
		useSensor(KeyboardSensor, {
			coordinateGetter: columnKeyboardCoordinates
		})
	);
	const columns = groupByStatus(todos);
	const findTodo = (id: unknown) => todos.find((todo) => todo.id === id);
	const titleOf = (id: unknown) => findTodo(id)?.title ?? "";
	const draggingTodo = findTodo(draggingId);

	const handleDragEnd = ({ active, over }: DragEndEvent) => {
		setDraggingId(null);
		const todo = findTodo(active.id);
		const status = parseCellId(over?.id);

		if (todo !== undefined && status !== null && status !== todo.status) {
			onMove(todo, status);
		}
	};

	const announcements: Announcements = {
		onDragCancel: ({ active }) =>
			`「${titleOf(active.id)}」の移動を取り消しました`,
		onDragEnd: ({ active, over }) => {
			const place = describeColumn(over?.id);

			return place === null
				? "列の外に置いたので、移動しませんでした"
				: `「${titleOf(active.id)}」を${place}に置きました`;
		},
		onDragOver: ({ over }) => {
			const place = describeColumn(over?.id);

			return place === null ? "列の外にあります" : `${place}の上にあります`;
		},
		onDragStart: ({ active }) =>
			`「${titleOf(active.id)}」を持ち上げました。左右の矢印キーで列を移り、スペースキーで置きます`
	};

	return (
		<DndContext
			accessibility={{
				announcements,
				screenReaderInstructions: {
					draggable:
						"移動ボタンでスペースキーを押すとタスクを持ち上げます。左右の矢印キーで列を移り、もう一度スペースキーで置きます。Escキーで取り消します。"
				}
			}}
			onDragCancel={() => {
				setDraggingId(null);
			}}
			onDragEnd={handleDragEnd}
			onDragStart={({ active }) => {
				setDraggingId(String(active.id));
			}}
			sensors={sensors}
		>
			<div className="l-board">
				{TODO_STATUSES.map((status) => (
					<KanbanCell
						count={columns[status].length}
						key={status}
						placeholder="ここへドラッグして移動"
						status={status}
						top={
							status === "todo" && adding ? (
								<QuickAddForm
									onCancel={onCancelAdd}
									onCreate={onCreate}
									today={today}
								/>
							) : undefined
						}
					>
						{columns[status].map((todo) => (
							<TaskCard
								key={todo.id}
								onOpen={onOpen}
								onToggle={(target) => {
									onMove(target, target.completed ? "todo" : "done");
								}}
								today={today}
								todo={todo}
							/>
						))}
					</KanbanCell>
				))}
			</div>
			<DragOverlay>
				{draggingTodo === undefined ? null : (
					<TaskCardPreview today={today} todo={draggingTodo} />
				)}
			</DragOverlay>
		</DndContext>
	);
}
