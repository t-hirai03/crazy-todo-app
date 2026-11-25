import { getProposalLabel } from "../lib/appraisal";
import { formatDateJa, toLocalDateString } from "../lib/date";
import { formatYen } from "../lib/format";
import type { TODO } from "../types";
import { DueLabel } from "./DueLabel";
import { Icon } from "./Icon";

type AppraisalListProps = {
	errors: Partial<Record<string, string>>;
	executingIds: string[];
	locked: boolean;
	onExecute: (todo: TODO) => void;
	onOpen: (todo: TODO) => void;
	today: string;
	todos: TODO[];
};

export function AppraisalList({
	errors,
	executingIds,
	locked,
	onExecute,
	onOpen,
	today,
	todos
}: AppraisalListProps) {
	return (
		<section aria-label="家賃査定の一覧" className="p-appraisal-list">
			<div className="p-appraisal-list__scroll">
				<table className="p-appraisal-list__table">
					<thead>
						<tr>
							<th scope="col">状態</th>
							<th scope="col">部屋</th>
							<th scope="col">満了日</th>
							<th scope="col">現在の家賃</th>
							<th scope="col">査定期限</th>
							<th scope="col">提案</th>
							<th scope="col">
								<span className="u-visually-hidden">操作</span>
							</th>
						</tr>
					</thead>
					<tbody>
						{todos.map((todo) => {
							const executing = executingIds.includes(todo.id);
							const error = errors[todo.id];

							return (
								<tr
									aria-busy={executing}
									className={todo.completed ? "is-completed" : undefined}
									key={todo.id}
								>
									<td>
										<span
											className={`c-badge c-badge--status-${todo.completed ? "done" : "todo"}`}
										>
											{todo.completed ? "査定済み" : "査定待ち"}
										</span>
									</td>
									<th scope="row">
										<button
											className="p-appraisal-list__room"
											onClick={() => {
												onOpen(todo);
											}}
											type="button"
										>
											{todo.title}
										</button>
										{error === undefined ? null : (
											<p className="p-appraisal-list__error" role="alert">
												<Icon name="alert" />
												{error}
											</p>
										)}
									</th>
									<td>
										{todo.contract === null
											? "—"
											: formatDateJa(todo.contract.contractEndDate)}
									</td>
									<td className="p-appraisal-list__number">
										{todo.contract === null
											? "—"
											: formatYen(todo.contract.currentRent)}
									</td>
									<td>
										<DueLabel
											completedAt={
												todo.completed
													? toLocalDateString(todo.updatedAt)
													: null
											}
											dueDate={todo.dueDate}
											today={today}
										/>
									</td>
									<td className="p-appraisal-list__number">
										{todo.appraisal === null ? (
											<span aria-label="未査定">—</span>
										) : (
											<strong className="p-appraisal-list__proposal">
												{`${getProposalLabel(todo.appraisal.proposal)} ${formatYen(todo.appraisal.proposedRent)}`}
											</strong>
										)}
									</td>
									<td className="p-appraisal-list__action">
										{todo.completed ? (
											<button
												className="c-button c-button--text c-button--small"
												onClick={() => {
													onOpen(todo);
												}}
												type="button"
											>
												結果を見る
											</button>
										) : (
											<button
												className="c-button c-button--outline c-button--small"
												disabled={executing || locked}
												onClick={() => {
													onExecute(todo);
												}}
												type="button"
											>
												{executing ? (
													<>
														<span aria-hidden="true" className="c-spinner" />
														査定中…
													</>
												) : (
													<>
														<Icon name="yen" />
														査定する
													</>
												)}
											</button>
										)}
									</td>
								</tr>
							);
						})}
					</tbody>
				</table>
			</div>
		</section>
	);
}
