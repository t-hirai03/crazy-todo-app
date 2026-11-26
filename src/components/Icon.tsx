import type { ReactNode } from "react";
import type { IconName } from "../lib/icon-name";

const PATHS: Record<IconName, ReactNode> = {
	alert: (
		<>
			<path d="M12 3 2.5 20h19L12 3Z" />
			<path d="M12 10v4.5M12 17.5v.01" />
		</>
	),
	calendar: (
		<>
			<rect height="15" rx="2" width="16" x="4" y="5.5" />
			<path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" />
		</>
	),
	check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
	"check-circle": (
		<>
			<circle cx="12" cy="12" r="8.5" />
			<path d="m8.5 12.5 2.5 2.5 4.5-5" />
		</>
	),
	"chevron-left": <path d="m14.5 6-6 6 6 6" />,
	"chevron-right": <path d="m9.5 6 6 6-6 6" />,
	circle: <circle cx="12" cy="12" r="8.5" />,
	clock: (
		<>
			<circle cx="12" cy="12" r="8.5" />
			<path d="M12 7.5V12l3 2" />
		</>
	),
	close: <path d="m6 6 12 12M18 6 6 18" />,
	copy: (
		<>
			<rect height="12" rx="2" width="10" x="9" y="8" />
			<path d="M15 8V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
		</>
	),
	grid: (
		<>
			<rect height="6.5" rx="1.5" width="6.5" x="4" y="4" />
			<rect height="6.5" rx="1.5" width="6.5" x="13.5" y="4" />
			<rect height="6.5" rx="1.5" width="6.5" x="4" y="13.5" />
			<rect height="6.5" rx="1.5" width="6.5" x="13.5" y="13.5" />
		</>
	),
	grip: <path d="M9 6v.01M9 12v.01M9 18v.01M15 6v.01M15 12v.01M15 18v.01" />,
	list: <path d="M8 6h12M8 12h12M8 18h12M4 6v.01M4 12v.01M4 18v.01" />,
	pencil: (
		<>
			<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z" />
			<path d="m13.5 6.5 4 4" />
		</>
	),
	plus: <path d="M12 5v14M5 12h14" />,
	progress: (
		<>
			<circle cx="12" cy="12" r="8.5" />
			<path d="M12 3.5a8.5 8.5 0 0 1 0 17Z" fill="currentColor" />
		</>
	),
	trash: (
		<>
			<path d="M4 7h16M10 11v6M14 11v6" />
			<path d="M6 7l1 13h10l1-13M9 7V4h6v3" />
		</>
	),
	yen: <path d="m6 4 6 8 6-8M12 12v8M7.5 13h9M7.5 16.5h9" />
};

type IconProps = {
	name: IconName;
};

export function Icon({ name }: IconProps) {
	return (
		<svg
			aria-hidden="true"
			className="c-icon"
			fill="none"
			focusable="false"
			stroke="currentColor"
			strokeLinecap="round"
			strokeLinejoin="round"
			strokeWidth="2"
			viewBox="0 0 24 24"
		>
			{PATHS[name]}
		</svg>
	);
}
