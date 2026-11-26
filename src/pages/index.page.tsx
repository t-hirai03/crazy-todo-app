import Head from "next/head";
import { useRef, useState } from "react";
import { AppraisalList } from "../components/AppraisalList";
import { AppraiseButton } from "../components/AppraiseButton";
import { ConfirmDeleteDialog } from "../components/ConfirmDeleteDialog";
import { EmptyState } from "../components/EmptyState";
import { Icon } from "../components/Icon";
import { SideNav } from "../components/SideNav";
import { TaskBoard } from "../components/TaskBoard";
import { TaskPanel } from "../components/TaskPanel";
import { Toast } from "../components/Toast";
import { useToast } from "../hooks/use-toast";
import { useToday } from "../hooks/use-today";
import { useTodos } from "../hooks/use-todos";
import type { ViewFilter } from "../lib/todo-groups";
import {
	countByView,
	countOverdue,
	selectAppraisals,
	selectTasks,
	sortAppraisals
} from "../lib/todo-groups";
import type { ManualTodo, RentAppraisalTodo, TODO } from "../types";

const APP_NAME = "To-Do";

export default function Page() {
	const { dismiss, notify, toast } = useToast();
	const today = useToday();
	const {
		appraisals,
		appraise,
		appraiseAll,
		bulkAppraising,
		create,
		loadState,
		reload,
		remove,
		setStatus,
		syncError,
		todos,
		update
	} = useTodos(notify);
	const [filter, setFilter] = useState<ViewFilter>("all");
	const [selectedId, setSelectedId] = useState<string | null>(null);
	const [adding, setAdding] = useState(false);
	const [deleteTarget, setDeleteTarget] = useState<ManualTodo | null>(null);
	const panelTriggerRef = useRef<HTMLElement | null>(null);
	const headingRef = useRef<HTMLHeadingElement>(null);

	const isAppraisalView = filter === "rentAppraisal";
	const tasks =
		filter === "rentAppraisal" ? [] : selectTasks(todos, filter, today);
	const appraisalTodos = selectAppraisals(todos);
	const visibleCount = isAppraisalView ? appraisalTodos.length : tasks.length;
	const pendingCount = appraisalTodos.filter(
		({ completed }) => !completed
	).length;
	const selectedTodo = todos.find(({ id }) => id === selectedId);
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

	const handleAppraise = async (todo: RentAppraisalTodo) => {
		if (await appraise(todo)) {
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

	const handleAppraiseAll = async () => {
		const { failed, succeeded } = await appraiseAll(appraisalTodos);

		notify(
			failed === 0
				? `${String(succeeded)}件の査定が完了しました`
				: `${String(succeeded)}件の査定が完了しました。${String(failed)}件は査定できなかったので、一覧の表示を確認してください`,
			{ tone: failed === 0 ? "info" : "error" }
		);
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

	const ready = loadState === "ready";
	const showEmpty = ready && visibleCount === 0 && !adding;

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
						<h1
							className="p-page-title__heading"
							ref={headingRef}
							tabIndex={-1}
						>
							{isAppraisalView ? "家賃査定" : "やること"}
						</h1>
						{isAppraisalView ? (
							pendingCount === 0 ? null : (
								<AppraiseButton
									appraising={bulkAppraising}
									className="c-button c-button--action"
									label={`まとめて査定する（${String(pendingCount)}件）`}
									onClick={handleAppraiseAll}
								/>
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
						<p className="p-load-status" role="status">
							<span aria-hidden="true" className="c-spinner" />
							タスクを読み込んでいます…
						</p>
					) : null}
					{loadState === "error" ? (
						<p className="p-load-status" role="alert">
							タスクを読み込めませんでした。時間をおいて再読み込みしてください。
						</p>
					) : null}

					{showEmpty ? (
						<EmptyState filter={filter} onAdd={openAdd} onReload={reload} />
					) : null}

					{ready && !showEmpty && isAppraisalView ? (
						<AppraisalList
							appraisals={appraisals}
							locked={bulkAppraising}
							onAppraise={handleAppraise}
							onOpen={openPanel}
							today={today}
							todos={sortAppraisals(appraisalTodos)}
						/>
					) : null}

					{ready && !showEmpty && !isAppraisalView ? (
						<TaskBoard
							adding={adding}
							onCancelAdd={() => {
								setAdding(false);
							}}
							onChangeStatus={setStatus}
							onCreate={create}
							onOpen={openPanel}
							today={today}
							todos={tasks}
						/>
					) : null}
				</main>
			</div>
			{selectedTodo === undefined ? null : (
				<TaskPanel
					appraisalState={appraisals[selectedTodo.id]}
					key={selectedTodo.id}
					locked={bulkAppraising}
					onAppraise={handleAppraise}
					onChangeStatus={setStatus}
					onClose={closePanel}
					onCopy={handleCopy}
					onDelete={setDeleteTarget}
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
