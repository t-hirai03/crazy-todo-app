import { useEffect, useState } from "react";
import type { ToastMessage } from "../hooks/use-toast";
import { cx } from "../lib/class-names";
import { Icon } from "./Icon";

const AUTO_DISMISS_MS = 5000;

type ToastProps = {
	onDismiss: () => void;
	toast: ToastMessage | null;
};

function ToastItem({
	onDismiss,
	toast
}: {
	onDismiss: () => void;
	toast: ToastMessage;
}) {
	const [hovered, setHovered] = useState(false);
	const [focused, setFocused] = useState(false);
	const autoDismiss = toast.action === undefined && !hovered && !focused;

	useEffect(() => {
		if (!autoDismiss) {
			return;
		}

		const timer = setTimeout(onDismiss, AUTO_DISMISS_MS);

		return () => {
			clearTimeout(timer);
		};
	}, [autoDismiss, onDismiss]);

	return (
		<div
			className={cx("c-toast", toast.tone === "error" && "c-toast--error")}
			onBlur={(event) => {
				if (!event.currentTarget.contains(event.relatedTarget)) {
					setFocused(false);
				}
			}}
			onFocus={() => {
				setFocused(true);
			}}
			onMouseEnter={() => {
				setHovered(true);
			}}
			onMouseLeave={() => {
				setHovered(false);
			}}
		>
			{toast.tone === "error" ? <Icon name="alert" /> : <Icon name="check" />}
			<p className="c-toast__message">{toast.message}</p>
			{toast.action === undefined ? null : (
				<button
					className="c-toast__action"
					onClick={() => {
						toast.action?.onAction();
						onDismiss();
					}}
					type="button"
				>
					{toast.action.label}
				</button>
			)}
			<button
				aria-label="通知を閉じる"
				className="c-toast__close"
				onClick={onDismiss}
				type="button"
			>
				<Icon name="close" />
			</button>
		</div>
	);
}

export function Toast({ onDismiss, toast }: ToastProps) {
	return (
		<div aria-live="polite" className="c-toast-region" role="status">
			{toast === null ? null : (
				<ToastItem key={toast.id} onDismiss={onDismiss} toast={toast} />
			)}
		</div>
	);
}
