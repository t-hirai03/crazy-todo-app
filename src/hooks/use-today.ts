import { useEffect, useState } from "react";
import { toDateString } from "../lib/date";

export const useToday = () => {
	const [today, setToday] = useState(() => toDateString(new Date()));

	useEffect(() => {
		const refresh = () => {
			if (document.visibilityState === "visible") {
				setToday(toDateString(new Date()));
			}
		};

		document.addEventListener("visibilitychange", refresh);
		window.addEventListener("focus", refresh);

		return () => {
			document.removeEventListener("visibilitychange", refresh);
			window.removeEventListener("focus", refresh);
		};
	}, []);

	return today;
};
