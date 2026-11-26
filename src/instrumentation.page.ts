import { shouldMockKanriApi } from "./lib/kanri-client";

type NextFetch = typeof fetch & { __nextPatched?: boolean };

// next dev は再コンパイルのたびに fetch を起動時のものへ戻すため、MSW の差し替えが外れる
// （next/dist/server/lib/router-server.js の resetFetch）。Next が自分で包み直す fetch だけ受け入れる
const keepMockedFetch = () => {
	const mocked = globalThis.fetch;
	let current = mocked;

	Object.defineProperty(globalThis, "fetch", {
		configurable: true,
		get: () => current,
		set: (next: NextFetch) => {
			current = next.__nextPatched === true ? next : mocked;
		}
	});
};

export async function register() {
	if (process.env.NEXT_RUNTIME !== "nodejs" || !shouldMockKanriApi) {
		return;
	}

	const { server } = await import("./mocks/node");
	server.listen({ onUnhandledFrame: "bypass" });

	if (process.env.NODE_ENV === "development") {
		keepMockedFetch();
	}
}
