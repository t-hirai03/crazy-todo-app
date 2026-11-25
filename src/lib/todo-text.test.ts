import { describe, expect, it } from "vitest";
import { getFacts, summarizeContent, toContentLines } from "./todo-text";

describe("summarizeContent", () => {
	it("「項目：値」の行があれば、先頭の2行を要約にする", () => {
		expect(
			summarizeContent(
				"山田 太郎 様\n\n現在の家賃：98,000円\n査定した家賃：108,000円\nご提案：増額"
			)
		).toBe("現在の家賃：98,000円 / 査定した家賃：108,000円");
	});

	it("「項目：値」の行が無ければ、先頭の2行をそのまま使う", () => {
		expect(summarizeContent("鍵を返す\n管理人室へ\n午後")).toBe(
			"鍵を返す / 管理人室へ"
		);
	});
});

describe("toContentLines", () => {
	it("「項目：値」の行は項目と値に分け、それ以外はそのまま返す", () => {
		expect(toContentLines("契約満了日：2027年2月3日\nメモ")).toEqual([
			{ label: "契約満了日：", text: "2027年2月3日", type: "labeled" },
			{ text: "メモ", type: "plain" }
		]);
	});
});

describe("getFacts", () => {
	it("「項目：値」の行を、項目から値を引ける形にまとめる", () => {
		expect(getFacts("満了日：2027年2月3日\n家賃：98,000円\nメモ")).toEqual({
			家賃: "98,000円",
			満了日: "2027年2月3日"
		});
	});
});
