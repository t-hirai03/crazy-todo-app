import { describe, expect, it } from "vitest";
import { buildTodo } from "../test/factories";
import { getDeleteError, validateNewTodo, validateUpdate } from "./todo-rules";

const TODAY = "2026-11-25";

describe("validateNewTodo", () => {
	it("オブジェクトでない本文は受け付けない", () => {
		expect(validateNewTodo(["鍵を返す"], TODAY)).toEqual({
			error: "リクエストの形式が正しくありません"
		});
	});

	it("前後の空白を除いたタイトルで作る", () => {
		expect(validateNewTodo({ title: "  鍵を返す  " }, TODAY)).toEqual({
			value: { content: "", dueDate: null, title: "鍵を返す" }
		});
	});

	it("空白だけのタイトルは受け付けない", () => {
		expect(validateNewTodo({ title: "   " }, TODAY)).toEqual({
			error: "タイトルを入力してください"
		});
	});

	it("存在しない日付の期限は受け付けない", () => {
		expect(
			validateNewTodo({ dueDate: "2026-02-30", title: "a" }, TODAY)
		).toHaveProperty("error");
	});
});

describe("期限の日付", () => {
	it("新しく作るタスクの期限に、今日より前の日付は指定できない", () => {
		expect(
			validateNewTodo({ dueDate: "2026-11-24", title: "a" }, TODAY)
		).toEqual({ error: "期限には今日以降の日付を指定してください" });
		expect(
			validateNewTodo({ dueDate: TODAY, title: "a" }, TODAY)
		).toHaveProperty("value");
	});

	it("期限切れのタスクは、期限を変えずにほかの項目を保存できるが、別の過去の日付には変えられない", () => {
		const todo = buildTodo({ dueDate: "2026-11-20" });

		expect(
			validateUpdate(todo, { dueDate: "2026-11-20", title: "更新" }, TODAY)
		).toHaveProperty("value");
		expect(
			validateUpdate(todo, { dueDate: "2026-11-21" }, TODAY)
		).toMatchObject({ status: 400 });
	});
});

describe("validateUpdate", () => {
	it("普通のタスクはタイトル・詳細・期限・状態を変更できる", () => {
		expect(
			validateUpdate(
				buildTodo(),
				{
					content: "メモ",
					dueDate: "2026-12-01",
					status: "inProgress",
					title: "更新"
				},
				TODAY
			)
		).toEqual({
			value: {
				content: "メモ",
				dueDate: "2026-12-01",
				status: "inProgress",
				title: "更新"
			}
		});
	});

	it("完了状態だけ送られたときは、完了か未対応の状態に読み替える", () => {
		expect(
			validateUpdate(buildTodo(), { completed: true }, TODAY)
		).toMatchObject({
			value: { status: "done" }
		});
		expect(
			validateUpdate(buildTodo(), { completed: false }, TODAY)
		).toMatchObject({
			value: { status: "todo" }
		});
	});

	it("家賃査定のタスクは手で状態を変えられない", () => {
		expect(
			validateUpdate(
				buildTodo({ kind: "rentAppraisal" }),
				{ completed: true },
				TODAY
			)
		).toMatchObject({ status: 409 });
	});
});

describe("getDeleteError", () => {
	it("家賃査定のタスクは削除できない", () => {
		expect(getDeleteError(buildTodo())).toBeNull();
		expect(getDeleteError(buildTodo({ kind: "rentAppraisal" }))).not.toBeNull();
	});
});
