import type { Announcements, DragEndEvent } from "@dnd-kit/core";
import {
	DndContext,
	DragOverlay,
	KeyboardSensor,
	PointerSensor,
	useSensor,
	useSensors
} from "@dnd-kit/core";
import Head from "next/head";
import { useRef, useState } from "react";
import { AppraisalList } from "../components/AppraisalList";
import { ConfirmDeleteDialog } from "../components/ConfirmDeleteDialog";
import { EmptyState } from "../components/EmptyState";
import { Icon } from "../components/Icon";
import { KanbanCell } from "../components/KanbanCell";
import { QuickAddForm } from "../components/QuickAddForm";
import { SideNav } from "../components/SideNav";
import { TaskCard, TaskCardPreview } from "../components/TaskCard";
import { TaskPanel } from "../components/TaskPanel";
import { Toast } from "../components/Toast";
import { useToast } from "../hooks/use-toast";
import { useTodos } from "../hooks/use-todos";
import { parseCellId } from "../lib/kanban-cell";
import { columnKeyboardCoordinates } from "../lib/kanban-keyboard";
import { canDropTo, STATUS_LABELS, TODO_STATUSES } from "../lib/task-status";
import type { ViewFilter } from "../lib/todo-groups";
import {
	countByView,
	countOverdue,
	filterTodos,
	groupByStatus,
	sortAppraisals
} from "../lib/todo-groups";
import type { TODO } from "../types";

const APP_NAME = "To-Do";

export default function Page() {
	const { dismiss, notify, toast } = useToast();
	const {
		create,
		executingIds,
		executionErrors,
		execute,
		loadState,
		reload,
		remove,
		setStatus,
		syncError,
		today,
		todos,
		update
	} = useTodos(notify);
	const [filter, setFilter] = useState<ViewFilter>("all");
	const [selectedId, setSelectedId] = useState<string | null>(null);
	const [adding, setAdding] = useState(false);
	const [deleteTarget, setDeleteTarget] = useState<TODO | null>(null);
	const [draggingId, setDraggingId] = useState<string | null>(null);
	const [bulkRunning, setBulkRunning] = useState(false);
	const panelTriggerRef = useRef<HTMLElement | null>(null);
	const headingRef = useRef<HTMLHeadingElement>(null);
	const sensors = useSensors(
		useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
		useSensor(KeyboardSensor, {
			coordinateGetter: columnKeyboardCoordinates
		})
	);

	const isAppraisalView = filter === "rentAppraisal";
	const visibleTodos = filterTodos(todos, filter, today);
	const columns = groupByStatus(visibleTodos);
	const pendingAppraisals = isAppraisalView
		? visibleTodos.filter(({ completed }) => !completed)
		: [];
	const findTodo = (id: unknown) => todos.find((todo) => todo.id === id);
	const selectedTodo = findTodo(selectedId);
	const draggingTodo = findTodo(draggingId);
	const overdueCount = countOverdue(todos, today);

	const openAdd = () => {
		setFilter("all");
		setAdding(true);
	};

	const openPanel = (todo: TODO) => {
		panelTriggerRef.current =
			document.activeElement instanceof HTMLElement
				? document.activeElement
				: null;
		setSelectedId(todo.id);
	};

	const closePanel = () => {
		setSelectedId(null);
		const trigger = panelTriggerRef.current;

		if (trigger?.isConnected === true) {
			trigger.focus();
		} else {
			headingRef.current?.focus();
		}
	};

	const handleExecute = async (todo: TODO) => {
		if (await execute(todo)) {
			notify("査定が完了しました。提案文の下書きもできています", {
				action: {
					label: "結果を見る",
					onAction: () => {
						openPanel(todo);
					}
				}
			});
		}
	};

	const runAllAppraisals = async () => {
		const targets = pendingAppraisals.filter(
			({ id }) => !executingIds.includes(id)
		);
		setBulkRunning(true);
		let succeeded = 0;

		for (const todo of targets) {
			if (await execute(todo)) {
				succeeded += 1;
			}
		}

		setBulkRunning(false);
		const failed = targets.length - succeeded;
		notify(
			failed === 0
				? `${String(succeeded)}件の査定が完了しました`
				: `${String(succeeded)}件の査定が完了しました。${String(failed)}件は査定できなかったので、一覧の表示を確認してください`,
			{ tone: failed === 0 ? "info" : "error" }
		);
	};

	const handleDragEnd = ({ active, over }: DragEndEvent) => {
		setDraggingId(null);
		const todo = findTodo(active.id);
		const cell = parseCellId(over?.id);

		if (todo !== undefined && cell !== null && canDropTo(todo, cell.status)) {
			void setStatus(todo, cell.status);
		}
	};

	const describeCell = (id: unknown) => {
		const cell = parseCellId(id);

		return cell === null ? null : `${STATUS_LABELS[cell.status]}の列`;
	};

	const announcements: Announcements = {
		onDragCancel: ({ active }) =>
			`「${findTodo(active.id)?.title ?? ""}」の移動を取り消しました`,
		onDragEnd: ({ active, over }) => {
			const place = describeCell(over?.id);

			return place === null
				? "列の外に置いたので、移動しませんでした"
				: `「${findTodo(active.id)?.title ?? ""}」を${place}に置きました`;
		},
		onDragOver: ({ over }) => {
			const place = describeCell(over?.id);

			return place === null ? "列の外にあります" : `${place}の上にあります`;
		},
		onDragStart: ({ active }) =>
			`「${findTodo(active.id)?.title ?? ""}」を持ち上げました。左右の矢印キーで列を移り、スペースキーで置きます`
	};

	const handleCopy = async (text: string) => {
		try {
			await navigator.clipboard.writeText(text);
			notify("提案文をコピーしました");
		} catch {
			notify("コピーできませんでした。文章を選択してコピーしてください", {
				tone: "error"
			});
		}
	};

	const renderCard = (todo: TODO) => (
		<TaskCard
			draggable
			error={executionErrors[todo.id]}
			executing={executingIds.includes(todo.id)}
			key={todo.id}
			onExecute={(target) => {
				void handleExecute(target);
			}}
			onOpen={openPanel}
			onToggle={(target) => {
				void setStatus(target, target.completed ? "todo" : "done");
			}}
			today={today}
			todo={todo}
		/>
	);

	const showBoard =
		loadState === "ready" &&
		!isAppraisalView &&
		(visibleTodos.length > 0 || adding);
	const showAppraisals =
		loadState === "ready" && isAppraisalView && visibleTodos.length > 0;
	const showEmpty =
		loadState === "ready" && visibleTodos.length === 0 && !adding;

	return (
		<>
			<Head>
				<title>
					{overdueCount > 0
						? `(${String(overdueCount)}) ${APP_NAME}`
						: APP_NAME}
				</title>
				<meta
					content="家賃査定もボタン1つで終わらせられるTODOリスト"
					name="description"
				/>
				<meta content="width=device-width, initial-scale=1" name="viewport" />
			</Head>
			<div className="l-body">
				<aside className="l-sidebar">
					<SideNav
						counts={countByView(todos, today)}
						onChange={setFilter}
						value={filter}
					/>
				</aside>
				<main className="l-main">
					<div className="p-page-title">
						<div className="p-page-title__text">
							<h1
								className="p-page-title__heading"
								ref={headingRef}
								tabIndex={-1}
							>
								{isAppraisalView ? "家賃査定" : "やること"}
							</h1>
						</div>
						{isAppraisalView ? (
							pendingAppraisals.length === 0 ? null : (
								<button
									className="c-button c-button--action"
									disabled={bulkRunning}
									onClick={() => {
										void runAllAppraisals();
									}}
									type="button"
								>
									{bulkRunning ? (
										<>
											<span aria-hidden="true" className="c-spinner" />
											査定中…
										</>
									) : (
										<>
											<Icon name="yen" />
											{`まとめて査定する（${String(pendingAppraisals.length)}件）`}
										</>
									)}
								</button>
							)
						) : (
							<button
								className="c-button c-button--action"
								onClick={openAdd}
								type="button"
							>
								<Icon name="plus" />
								タスクを追加する
							</button>
						)}
					</div>

					{isAppraisalView ? (
						<p className="p-page-title__lead">
							更新が近い契約の家賃査定が、自動で届きます。査定すると、近隣の成約事例から家賃を算出し、オーナー向けの提案文まで作ります。
						</p>
					) : null}

					{syncError === null ? null : (
						<div className="c-alert" role="alert">
							<Icon name="alert" />
							<p className="c-alert__message">
								{`${syncError}。家賃査定のタスクは追加されていません。`}
							</p>
							<button
								className="c-button c-button--small c-button--outline"
								onClick={() => {
									void reload();
								}}
								type="button"
							>
								もう一度試す
							</button>
						</div>
					)}

					{loadState === "loading" ? (
						<p className="p-empty" role="status">
							<span aria-hidden="true" className="c-spinner" />
							タスクを読み込んでいます…
						</p>
					) : null}
					{loadState === "error" ? (
						<p className="p-empty" role="alert">
							タスクを読み込めませんでした。時間をおいて再読み込みしてください。
						</p>
					) : null}

					{showEmpty ? (
						<EmptyState
							filter={filter}
							onAdd={openAdd}
							onReload={() => {
								void reload();
							}}
						/>
					) : null}

					{showAppraisals ? (
						<AppraisalList
							errors={executionErrors}
							executingIds={executingIds}
							locked={bulkRunning}
							onExecute={(todo) => {
								void handleExecute(todo);
							}}
							onOpen={openPanel}
							today={today}
							todos={sortAppraisals(visibleTodos)}
						/>
					) : null}

					{showBoard ? (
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
										blocked={
											draggingTodo !== undefined &&
											draggingTodo.status !== status &&
											!canDropTo(draggingTodo, status)
										}
										count={columns[status].length}
										key={status}
										kind="manual"
										placeholder="ここへドラッグして移動"
										status={status}
										top={
											status === "todo" && adding ? (
												<QuickAddForm
													onCancel={() => {
														setAdding(false);
													}}
													onCreate={create}
													today={today}
												/>
											) : undefined
										}
									>
										{columns[status].map(renderCard)}
									</KanbanCell>
								))}
							</div>
							<DragOverlay>
								{draggingTodo === undefined ? null : (
									<TaskCardPreview today={today} todo={draggingTodo} />
								)}
							</DragOverlay>
						</DndContext>
					) : null}
				</main>
			</div>
			{selectedTodo === undefined ? null : (
				<TaskPanel
					error={executionErrors[selectedTodo.id]}
					executing={executingIds.includes(selectedTodo.id) || bulkRunning}
					key={selectedTodo.id}
					onChangeStatus={(todo, status) => {
						void setStatus(todo, status);
					}}
					onClose={closePanel}
					onCopy={(text) => {
						void handleCopy(text);
					}}
					onDelete={setDeleteTarget}
					onExecute={(todo) => {
						void handleExecute(todo);
					}}
					onSave={update}
					today={today}
					todo={selectedTodo}
				/>
			)}
			<ConfirmDeleteDialog
				onCancel={() => {
					setDeleteTarget(null);
				}}
				onConfirm={(todo) => {
					setDeleteTarget(null);
					void remove(todo).then((removed) => {
						if (removed) {
							setSelectedId(null);
							headingRef.current?.focus();
						}
					});
				}}
				todo={deleteTarget}
			/>
			<Toast onDismiss={dismiss} toast={toast} />
		</>
	);
}
