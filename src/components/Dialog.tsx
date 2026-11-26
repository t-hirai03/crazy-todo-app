import type { ReactNode } from "react";
import { useEffect, useId, useRef } from "react";

type DialogProps = {
	actions: ReactNode;
	children: ReactNode;
	onClose: () => void;
	open: boolean;
	title: string;
};

// 操作ボタンがあるときは×を置かない（デジタル庁デザインシステムのモーダルダイアログの指針）
export function Dialog({
	actions,
	children,
	onClose,
	open,
	title
}: DialogProps) {
	const dialogRef = useRef<HTMLDialogElement>(null);
	const titleId = useId();

	useEffect(() => {
		const dialog = dialogRef.current;

		if (dialog === null) {
			return;
		}

		if (open && !dialog.open) {
			dialog.showModal();
		} else if (!open && dialog.open) {
			dialog.close();
		}
	}, [open]);

	return (
		<dialog
			aria-labelledby={titleId}
			className="c-dialog"
			onClose={onClose}
			ref={dialogRef}
		>
			{open ? (
				<div className="c-dialog__panel">
					<h2 className="c-dialog__title" id={titleId}>
						{title}
					</h2>
					<div className="c-dialog__body">{children}</div>
					<div className="c-dialog__actions">{actions}</div>
				</div>
			) : null}
		</dialog>
	);
}
