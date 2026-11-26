import { describe, expect, it } from "vitest";
import { summarizeContent } from "./todo-text";

describe("summarizeContent", () => {
	it("空行を飛ばして、先頭の2行をつないで要約にする", () => {
		expect(summarizeContent("鍵を返す\n\n管理人室へ\n午後")).toBe(
			"鍵を返す / 管理人室へ"
		);
	});
});
