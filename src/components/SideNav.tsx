import { cx } from "../lib/class-names";
import type { IconName } from "../lib/icon-name";
import type { ViewFilter } from "../lib/todo-groups";
import { Icon } from "./Icon";

type NavItem = {
	icon: { figma: string } | { name: IconName };
	label: string;
	value: ViewFilter;
};

const SECTIONS: { items: NavItem[]; title: string }[] = [
	{
		items: [
			{ icon: { figma: "dashboard" }, label: "すべて", value: "all" },
			{ icon: { figma: "vital" }, label: "期限が近い", value: "upcoming" }
		],
		title: "タスク"
	},
	{
		items: [
			{ icon: { name: "yen" }, label: "家賃査定", value: "rentAppraisal" }
		],
		title: "家賃査定"
	}
];

type SideNavProps = {
	counts: Record<ViewFilter, number>;
	onChange: (filter: ViewFilter) => void;
	value: ViewFilter;
};

export function SideNav({ counts, onChange, value }: SideNavProps) {
	return (
		<div className="p-side-nav">
			<p className="p-side-nav__logo">
				To<span className="p-side-nav__logo-sub">-Do</span>
			</p>
			<nav aria-label="タスクを絞り込む" className="p-side-nav__sections">
				{SECTIONS.map((section) => (
					<section
						aria-label={section.title}
						className="p-side-nav__section"
						key={section.title}
					>
						<ul className="p-side-nav__list">
							{section.items.map((item) => (
								<li key={item.value}>
									<button
										aria-pressed={item.value === value}
										className={cx(
											"p-side-nav__item",
											item.value === value && "is-active"
										)}
										onClick={() => {
											onChange(item.value);
										}}
										type="button"
									>
										{"figma" in item.icon ? (
											<span
												aria-hidden="true"
												className={`p-side-nav__icon p-side-nav__icon--${item.icon.figma}`}
											/>
										) : (
											<span className="p-side-nav__glyph">
												<Icon name={item.icon.name} />
											</span>
										)}
										<span className="p-side-nav__label">{item.label}</span>
										<span className="p-side-nav__count">
											<span className="u-visually-hidden">件数</span>
											{counts[item.value]}
										</span>
									</button>
								</li>
							))}
						</ul>
					</section>
				))}
			</nav>
		</div>
	);
}
