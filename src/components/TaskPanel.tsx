import type { SubmitEvent } from "react";
import { useEffect, useId, useRef, useState } from "react";
import { formatDateJa, formatSlashDate, toLocalDateString } from "../lib/date";
import { formatYen } from "../lib/format";
import { KIND_META } from "../lib/kind-meta";
import {
	getEditableStatuses,
	isTodoStatus,
	STATUS_GLYPHS,
	STATUS_LABELS,
	STATUS_MODIFIERS
} from "../lib/task-status";
import { TITLE_MAX_LENGTH } from "../lib/todo-rules";
import type { TODO, TodoContract, TodoStatus, UpdateTODO } from "../types";
import { AppraisalDetails, AppraisalSummary } from "./AppraisalResult";
import { AppraiseButton } from "./AppraiseButton";
import { DatePicker } from "./DatePicker";
import { DueLabel } from "./DueLabel";
import { Icon } from "./Icon";

type TaskPanelProps = {
	appraisalError: string | undefined;
	appraising: boolean;
	onAppraise: (todo: TODO) => void;
	onChangeStatus: (todo: TODO, status: TodoStatus) => void;
	onClose: () => void;
	onCopy: (text: string) => void;
	onDelete: (todo: TODO) => void;
	onSave: (id: string, patch: UpdateTODO) => Promise<boolean>;
	today: string;
	todo: TODO;
};

function ContentBody({ content }: { content: string }) {
	return <p className="p-detail-panel__content">{content}</p>;
}

function StatusField({
	onChangeStatus,
	todo
}: Pick<TaskPanelProps, "onChangeStatus" | "todo">) {
	const id = useId();

	if (todo.kind !== "manual") {
		return (
			<span
				className={`c-badge c-badge--status-${STATUS_MODIFIERS[todo.status]}`}
			>
				<Icon name={STATUS_GLYPHS[todo.status]} />
				{STATUS_LABELS[todo.status]}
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
						{STATUS_LABELS[status]}
					</option>
				))}
			</select>
		</span>
	);
}

function EditForm({
	formId,
	onSave,
	onDone,
	today,
	todo
}: {
	formId: string;
	onDone: () => void;
	onSave: TaskPanelProps["onSave"];
	today: string;
	todo: TODO;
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

		if (
			await onSave(todo.id, {
				content,
				dueDate,
				title
			})
		) {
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

function ViewBody({ onCopy, todo }: Pick<TaskPanelProps, "onCopy" | "todo">) {
	if (todo.kind === "manual") {
		return todo.content === "" ? (
			<p className="p-detail-panel__placeholder">
				詳細はまだありません。「編集する」から書き足せます。
			</p>
		) : (
			<ContentBody content={todo.content} />
		);
	}

	const facts =
		todo.contract === null ? null : <ContractFacts contract={todo.contract} />;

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

export function TaskPanel(props: TaskPanelProps) {
	const {
		appraisalError,
		appraising,
		onClose,
		onDelete,
		onAppraise,
		onSave,
		today,
		todo
	} = props;
	const [editing, setEditing] = useState(false);
	const titleRef = useRef<HTMLHeadingElement>(null);
	const titleId = useId();
	const formId = useId();
	const { icon, label, modifier } = KIND_META[todo.kind];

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

	const footer = (() => {
		if (editing) {
			return (
				<>
					<button
						className="c-button c-button--text"
						onClick={() => {
							setEditing(false);
						}}
						type="button"
					>
						キャンセル
					</button>
					<button
						className="c-button c-button--action"
						form={formId}
						type="submit"
					>
						保存する
					</button>
				</>
			);
		}

		if (todo.kind === "manual") {
			return (
				<>
					<button
						className="c-button c-button--text c-button--danger"
						onClick={() => {
							onDelete(todo);
						}}
						type="button"
					>
						<Icon name="trash" />
						削除
					</button>
					<button
						className="c-button c-button--outline"
						onClick={() => {
							setEditing(true);
						}}
						type="button"
					>
						<Icon name="pencil" />
						編集する
					</button>
				</>
			);
		}

		if (todo.completed) {
			return null;
		}

		return (
			<>
				{appraisalError === undefined ? (
					<span />
				) : (
					<p className="p-detail-panel__error" role="alert">
						<Icon name="alert" />
						{appraisalError}
					</p>
				)}
				<AppraiseButton
					appraising={appraising}
					className="c-button c-button--action"
					onClick={() => {
						onAppraise(todo);
					}}
				/>
			</>
		);
	})();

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
						<span className={`c-badge c-badge--${modifier}`}>
							<Icon name={icon} />
							{label}
						</span>
					)}
					<StatusField {...props} />
					<DueLabel
						completedAt={
							todo.completed ? toLocalDateString(todo.updatedAt) : null
						}
						dueDate={todo.dueDate}
						today={today}
					/>
					<span className="p-detail-panel__created">
						{`作成日 ${formatSlashDate(toLocalDateString(todo.createdAt))}`}
					</span>
				</div>
				{todo.appraisal === null || editing ? null : (
					<AppraisalSummary appraisal={todo.appraisal} />
				)}
			</header>
			<div className="p-detail-panel__body">
				{editing ? (
					<EditForm
						formId={formId}
						onDone={() => {
							setEditing(false);
						}}
						onSave={onSave}
						today={today}
						todo={todo}
					/>
				) : (
					<ViewBody {...props} />
				)}
			</div>
			{footer === null ? null : (
				<footer className="p-detail-panel__footer">{footer}</footer>
			)}
		</aside>
	);
}
