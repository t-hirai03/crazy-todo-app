import type { TODO } from "../types";
import { Dialog } from "./Dialog";

type ConfirmDeleteDialogProps = {
	onCancel: () => void;
	onConfirm: (todo: TODO) => void;
	todo: TODO | null;
};

export function ConfirmDeleteDialog({
	onCancel,
	onConfirm,
	todo
}: ConfirmDeleteDialogProps) {
	return (
		<Dialog
			actions={
				<>
					<button
						className="c-button c-button--text"
						onClick={onCancel}
						type="button"
					>
						キャンセル
					</button>
					<button
						className="c-button c-button--danger-fill"
						onClick={() => {
							if (todo !== null) {
								onConfirm(todo);
							}
						}}
						type="button"
					>
						削除する
					</button>
				</>
			}
			onClose={onCancel}
			open={todo !== null}
			title="タスクを削除しますか？"
		>
			<p>{`「${todo?.title ?? ""}」を削除します。削除したタスクは元に戻せません。`}</p>
		</Dialog>
	);
}
