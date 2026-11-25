import { Icon } from "./Icon";

type AppraiseButtonProps = {
	appraising: boolean;
	className: string;
	disabled?: boolean;
	label?: string;
	onClick: () => void;
};

export function AppraiseButton({
	appraising,
	className,
	disabled = false,
	label = "査定する",
	onClick
}: AppraiseButtonProps) {
	return (
		<button
			className={className}
			disabled={appraising || disabled}
			onClick={onClick}
			type="button"
		>
			{appraising ? (
				<>
					<span aria-hidden="true" className="c-spinner" />
					査定中…
				</>
			) : (
				<>
					<Icon name="yen" />
					{label}
				</>
			)}
		</button>
	);
}
