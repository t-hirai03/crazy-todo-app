import type { SubmitEvent } from "react";
import { useId, useRef, useState } from "react";
import { TITLE_MAX_LENGTH } from "../lib/todo-rules";
import type { NewTODO } from "../types";
import { DatePicker } from "./DatePicker";

type QuickAddFormProps = {
	onCancel: () => void;
	onCreate: (input: NewTODO) => Promise<boolean>;
	today: string;
};

export function QuickAddForm({ onCancel, onCreate, today }: QuickAddFormProps) {
	const [title, setTitle] = useState("");
	const [content, setContent] = useState("");
	const [dueDate, setDueDate] = useState<string | null>(null);
	const [submitting, setSubmitting] = useState(false);
	const titleRef = useRef<HTMLInputElement>(null);
	const ids = {
		content: useId(),
		due: useId(),
		dueLabel: useId(),
		title: useId()
	};

	const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
		event.preventDefault();

		if (title.trim() === "") {
			titleRef.current?.focus();

			return;
		}

		setSubmitting(true);
		const created = await onCreate({
			content,
			dueDate,
			title
		});
		setSubmitting(false);

		if (created) {
			setTitle("");
			setContent("");
			setDueDate(null);
			titleRef.current?.focus();
		}
	};

	return (
		<form
			aria-label="タスクを追加"
			className="p-quick-add"
			onKeyDown={(event) => {
				if (event.key === "Escape" && !event.defaultPrevented) {
					event.preventDefault();
					onCancel();
				}
			}}
			onSubmit={handleSubmit}
		>
			<div className="c-field">
				<label className="c-field__label" htmlFor={ids.title}>
					タスク名
				</label>
				<input
					autoComplete="off"
					autoFocus
					className="c-input"
					id={ids.title}
					maxLength={TITLE_MAX_LENGTH}
					onChange={(event) => {
						setTitle(event.target.value);
					}}
					placeholder="例：鍵の返却を確認する"
					ref={titleRef}
					value={title}
				/>
			</div>
			<div className="c-field">
				<label className="c-field__label" htmlFor={ids.due} id={ids.dueLabel}>
					期限（任意）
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
					詳細（任意）
				</label>
				<textarea
					className="c-input c-input--multiline"
					id={ids.content}
					onChange={(event) => {
						setContent(event.target.value);
					}}
					rows={3}
					value={content}
				/>
			</div>
			<div className="p-quick-add__actions">
				<button
					className="c-button c-button--text"
					onClick={onCancel}
					type="button"
				>
					キャンセル
				</button>
				<button
					className="c-button c-button--action"
					disabled={submitting}
					type="submit"
				>
					追加する
				</button>
			</div>
		</form>
	);
}
