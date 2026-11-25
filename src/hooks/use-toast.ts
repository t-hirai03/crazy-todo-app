import { useState } from "react";

export type ToastAction = {
	label: string;
	onAction: () => void;
};

export type ToastMessage = {
	action?: ToastAction;
	id: number;
	message: string;
	tone: "error" | "info";
};

export type Notify = (
	message: string,
	options?: { action?: ToastAction; tone?: ToastMessage["tone"] }
) => void;

export const useToast = () => {
	const [toast, setToast] = useState<ToastMessage | null>(null);

	const notify: Notify = (message, options = {}) => {
		setToast({
			action: options.action,
			id: Date.now(),
			message,
			tone: options.tone ?? "info"
		});
	};

	const dismiss = () => {
		setToast(null);
	};

	return { dismiss, notify, toast };
};
