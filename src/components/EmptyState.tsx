import type { ReactNode } from "react";
import { useId } from "react";
import type { ViewFilter } from "../lib/todo-groups";
import { UPCOMING_DAYS } from "../lib/todo-groups";
import { Icon } from "./Icon";

type EmptyStateProps = {
	filter: ViewFilter;
	onAdd: () => void;
	onReload: () => void;
};

type EmptyContent = {
	action: ReactNode;
	text: string;
	title: string;
};

function AddButton({ onAdd }: Pick<EmptyStateProps, "onAdd">) {
	return (
		<button className="c-button c-button--action" onClick={onAdd} type="button">
			<Icon name="plus" />
			タスクを追加する
		</button>
	);
}

function ShowButton({
	label,
	onClick
}: {
	label: string;
	onClick: () => void;
}) {
	return (
		<button
			className="c-button c-button--outline"
			onClick={onClick}
			type="button"
		>
			{label}
		</button>
	);
}

const getContent = ({
	filter,
	onAdd,
	onReload
}: EmptyStateProps): EmptyContent => {
	switch (filter) {
		case "upcoming":
			return {
				action: <AddButton onAdd={onAdd} />,
				text: `期限切れのタスクも、${String(UPCOMING_DAYS)}日以内に期限が来るタスクもありません。`,
				title: "期限が近いタスクはありません"
			};
		case "rentAppraisal":
			return {
				action: <ShowButton label="もう一度確認する" onClick={onReload} />,
				text: "更新が近い契約が出ると、家賃査定のタスクが自動で届きます。",
				title: "家賃査定のタスクはありません"
			};
		case "all":
			return {
				action: <AddButton onAdd={onAdd} />,
				text: "やることを書き出して、ひとつずつ片付けていきましょう。",
				title: "タスクを登録しよう！"
			};
	}
};

export function EmptyState(props: EmptyStateProps) {
	const { action, text, title } = getContent(props);
	const titleId = useId();

	return (
		<section aria-labelledby={titleId} className="p-empty-state">
			<img
				alt=""
				className="p-empty-state__image"
				height="234.682"
				src="/illustrations/chihuahua.svg"
				width="164.971"
			/>
			<h2 className="p-empty-state__title" id={titleId}>
				{title}
			</h2>
			<p className="p-empty-state__text">{text}</p>
			<div className="p-empty-state__actions">{action}</div>
		</section>
	);
}
