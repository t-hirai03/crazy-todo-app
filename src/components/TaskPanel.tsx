import type { SubmitEvent } from "react";
import { useEffect, useId, useRef, useState } from "react";
import type { AppraisalState } from "../hooks/use-todos";
import { formatDateJa, formatSlashDate, toLocalDateString } from "../lib/date";
import { formatYen } from "../lib/format";
import {
	getEditableStatuses,
	isTodoStatus,
	STATUS_META
} from "../lib/task-status";
import { KIND_META } from "../lib/todo-kind";
import { TITLE_MAX_LENGTH } from "../lib/todo-rules";
import type {
	ManualTodo,
	RentAppraisalTodo,
	TODO,
	TodoContract,
	TodoStatus,
	UpdateTODO
} from "../types";
import { AppraisalDetails, AppraisalSummary } from "./AppraisalResult";
import { AppraiseButton } from "./AppraiseButton";
import { DatePicker } from "./DatePicker";
import { DueLabel } from "./DueLabel";
import { Icon } from "./Icon";

type TaskPanelProps = {
	appraisalState: AppraisalState | undefined;
	locked: boolean;
	onAppraise: (todo: RentAppraisalTodo) => void;
	onChangeStatus: (todo: ManualTodo, status: TodoStatus) => void;
	onClose: () => void;
	onCopy: (text: string) => void;
	onDelete: (todo: ManualTodo) => void;
	onSave: (todo: ManualTodo, patch: UpdateTODO) => Promise<boolean>;
	today: string;
	todo: TODO;
};

function StatusField({
	onChangeStatus,
	todo
}: Pick<TaskPanelProps, "onChangeStatus" | "todo">) {
	const id = useId();
	const meta = STATUS_META[todo.status];

	if (todo.kind !== "manual") {
		return (
			<span className={`c-badge c-badge--status-${meta.modifier}`}>
				<Icon name={meta.glyph} />
				{meta.label}
			</span>
		);
	}

	return (
		<span className="p-detail-panel__status">
			<label htmlFor={id}>状態</label>
			<select
				className="p-detail-panel__select"
				id={id}
				onChange={(event) => {
					if (isTodoStatus(event.target.value)) {
						onChangeStatus(todo, event.target.value);
					}
				}}
				value={todo.status}
			>
				{getEditableStatuses(todo).map((status) => (
					<option key={status} value={status}>
						{STATUS_META[status].label}
					</option>
				))}
			</select>
		</span>
	);
}

function EditForm({
	formId,
	onDone,
	onSave,
	today,
	todo
}: Pick<TaskPanelProps, "onSave" | "today"> & {
	formId: string;
	onDone: () => void;
	todo: ManualTodo;
}) {
	const [title, setTitle] = useState(todo.title);
	const [dueDate, setDueDate] = useState(todo.dueDate);
	const [content, setContent] = useState(todo.content);
	const ids = {
		content: useId(),
		due: useId(),
		dueLabel: useId(),
		title: useId()
	};

	const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
		event.preventDefault();

		if (await onSave(todo, { content, dueDate, title })) {
			onDone();
		}
	};

	return (
		<form className="p-detail-panel__form" id={formId} onSubmit={handleSubmit}>
			<div className="c-field">
				<label className="c-field__label" htmlFor={ids.title}>
					タイトル
				</label>
				<input
					autoFocus
					className="c-input"
					id={ids.title}
					maxLength={TITLE_MAX_LENGTH}
					onChange={(event) => {
						setTitle(event.target.value);
					}}
					required
					value={title}
				/>
			</div>
			<div className="c-field">
				<label className="c-field__label" htmlFor={ids.due} id={ids.dueLabel}>
					期限
				</label>
				<DatePicker
					id={ids.due}
					labelId={ids.dueLabel}
					min={today}
					onChange={setDueDate}
					value={dueDate}
				/>
			</div>
			<div className="c-field">
				<label className="c-field__label" htmlFor={ids.content}>
					詳細
				</label>
				<textarea
					className="c-input c-input--multiline"
					id={ids.content}
					onChange={(event) => {
						setContent(event.target.value);
					}}
					rows={8}
					value={content}
				/>
			</div>
		</form>
	);
}

function ContractFacts({ contract }: { contract: TodoContract }) {
	const facts = [
		{ label: "満了日", value: formatDateJa(contract.contractEndDate) },
		{ label: "家賃", value: formatYen(contract.currentRent) },
		{ label: "オーナー", value: `${contract.ownerName} 様` }
	];

	return (
		<section className="p-appraisal__section">
			<h3 className="p-appraisal__heading">契約の情報</h3>
			<dl className="p-detail-panel__facts">
				{facts.map((fact) => (
					<div className="p-detail-panel__fact" key={fact.label}>
						<dt>{fact.label}</dt>
						<dd>{fact.value}</dd>
					</div>
				))}
			</dl>
		</section>
	);
}

function ManualBody({ todo }: { todo: ManualTodo }) {
	return todo.content === "" ? (
		<p className="p-detail-panel__placeholder">
			詳細はまだありません。「編集する」から書き足せます。
		</p>
	) : (
		<p className="p-detail-panel__content">{todo.content}</p>
	);
}

function AppraisalBody({
	onCopy,
	todo
}: Pick<TaskPanelProps, "onCopy"> & { todo: RentAppraisalTodo }) {
	const facts = <ContractFacts contract={todo.contract} />;

	return todo.appraisal === null ? (
		<>
			{facts}
			<p className="p-detail-panel__placeholder">
				まだ査定していません。「査定する」を押すと、近隣の成約事例から家賃を算出し、オーナー向けの提案文まで作ります。
			</p>
		</>
	) : (
		<>
			<AppraisalDetails appraisal={todo.appraisal} onCopy={onCopy} />
			{facts}
		</>
	);
}

function ManualActions({
	editing,
	formId,
	onCancelEdit,
	onDelete,
	onEdit
}: {
	editing: boolean;
	formId: string;
	onCancelEdit: () => void;
	onDelete: () => void;
	onEdit: () => void;
}) {
	return editing ? (
		<>
			<button
				className="c-button c-button--text"
				onClick={onCancelEdit}
				type="button"
			>
				キャンセル
			</button>
			<button className="c-button c-button--action" form={formId} type="submit">
				保存する
			</button>
		</>
	) : (
		<>
			<button
				className="c-button c-button--text c-button--danger"
				onClick={onDelete}
				type="button"
			>
				<Icon name="trash" />
				削除
			</button>
			<button
				className="c-button c-button--outline"
				onClick={onEdit}
				type="button"
			>
				<Icon name="pencil" />
				編集する
			</button>
		</>
	);
}

function AppraisalActions({
	appraisalState,
	locked,
	onAppraise
}: Pick<TaskPanelProps, "appraisalState" | "locked"> & {
	onAppraise: () => void;
}) {
	return (
		<>
			{appraisalState?.status === "failed" ? (
				<p className="p-detail-panel__error" role="alert">
					<Icon name="alert" />
					{appraisalState.error}
				</p>
			) : (
				<span />
			)}
			<AppraiseButton
				appraising={appraisalState?.status === "running"}
				className="c-button c-button--action"
				disabled={locked}
				onClick={onAppraise}
			/>
		</>
	);
}

export function TaskPanel({
	appraisalState,
	locked,
	onAppraise,
	onChangeStatus,
	onClose,
	onCopy,
	onDelete,
	onSave,
	today,
	todo
}: TaskPanelProps) {
	const [editing, setEditing] = useState(false);
	const titleRef = useRef<HTMLHeadingElement>(null);
	const titleId = useId();
	const formId = useId();
	const kind = KIND_META[todo.kind];

	useEffect(() => {
		titleRef.current?.focus();
	}, []);

	useEffect(() => {
		const handleKeyDown = (event: globalThis.KeyboardEvent) => {
			if (
				event.key !== "Escape" ||
				event.defaultPrevented ||
				document.querySelector("dialog[open]") !== null
			) {
				return;
			}

			if (editing) {
				setEditing(false);
			} else {
				onClose();
			}
		};

		document.addEventListener("keydown", handleKeyDown);

		return () => {
			document.removeEventListener("keydown", handleKeyDown);
		};
	}, [editing, onClose]);

	const stopEditing = () => {
		setEditing(false);
	};

	const body =
		todo.kind === "manual" ? (
			editing ? (
				<EditForm
					formId={formId}
					onDone={stopEditing}
					onSave={onSave}
					today={today}
					todo={todo}
				/>
			) : (
				<ManualBody todo={todo} />
			)
		) : (
			<AppraisalBody onCopy={onCopy} todo={todo} />
		);

	const actions =
		todo.kind === "manual" ? (
			<ManualActions
				editing={editing}
				formId={formId}
				onCancelEdit={stopEditing}
				onDelete={() => {
					onDelete(todo);
				}}
				onEdit={() => {
					setEditing(true);
				}}
			/>
		) : todo.completed ? null : (
			<AppraisalActions
				appraisalState={appraisalState}
				locked={locked}
				onAppraise={() => {
					onAppraise(todo);
				}}
			/>
		);

	return (
		<aside aria-labelledby={titleId} className="p-detail-panel">
			<header className="p-detail-panel__header">
				<div className="p-detail-panel__title-row">
					<h2
						className="p-detail-panel__title"
						id={titleId}
						ref={titleRef}
						tabIndex={-1}
					>
						{todo.title}
					</h2>
					<button
						aria-label="詳細を閉じる"
						className="p-detail-panel__close"
						onClick={onClose}
						type="button"
					>
						<Icon name="close" />
					</button>
				</div>
				<div className="p-detail-panel__meta">
					{todo.kind === "manual" ? null : (
						<span className={`c-badge c-badge--${kind.modifier}`}>
							<Icon name={kind.icon} />
							{kind.label}
						</span>
					)}
					<StatusField onChangeStatus={onChangeStatus} todo={todo} />
					<DueLabel today={today} todo={todo} />
					<span className="p-detail-panel__created">
						{`作成日 ${formatSlashDate(toLocalDateString(todo.createdAt))}`}
					</span>
				</div>
				{todo.kind === "rentAppraisal" && todo.appraisal !== null ? (
					<AppraisalSummary appraisal={todo.appraisal} />
				) : null}
			</header>
			<div className="p-detail-panel__body">{body}</div>
			{actions === null ? null : (
				<footer className="p-detail-panel__footer">{actions}</footer>
			)}
		</aside>
	);
}
