import { useEffect } from "react";
import type { ToastMessage } from "../hooks/use-toast";
import { UNDO_DELAY_MS } from "../hooks/use-todos";
import { cx } from "../lib/class-names";
import { Icon } from "./Icon";

type ToastProps = {
	onDismiss: () => void;
	toast: ToastMessage | null;
};

export function Toast({ onDismiss, toast }: ToastProps) {
	useEffect(() => {
		if (toast === null) {
			return;
		}

		const timer = setTimeout(onDismiss, UNDO_DELAY_MS);

		return () => {
			clearTimeout(timer);
		};
	}, [onDismiss, toast]);

	return (
		<div aria-live="polite" className="c-toast-region" role="status">
			{toast === null ? null : (
				<div
					className={cx("c-toast", toast.tone === "error" && "c-toast--error")}
					key={toast.id}
				>
					{toast.tone === "error" ? (
						<Icon name="alert" />
					) : (
						<Icon name="check" />
					)}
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
			)}
		</div>
	);
}
