import { getProposalLabel, getRentChangeRate } from "../lib/appraisal";
import { formatYen } from "../lib/format";
import type { Appraisal } from "../types";
import { Icon } from "./Icon";

const formatFactor = (factor: number) => `×${factor.toFixed(2)}`;

function RateChange({ rate }: { rate: number }) {
	const percent = `${Math.abs(rate * 100).toFixed(1)}%`;

	if (rate === 0) {
		return <span className="p-appraisal-summary__rate">±0%</span>;
	}

	return (
		<span className="p-appraisal-summary__rate">
			<span aria-hidden="true">{`${rate > 0 ? "▲" : "▼"}${percent}`}</span>
			<span className="u-visually-hidden">
				{`現在の家賃より${percent}${rate > 0 ? "高い" : "低い"}`}
			</span>
		</span>
	);
}

export function AppraisalSummary({ appraisal }: { appraisal: Appraisal }) {
	const diffRate = getRentChangeRate(
		appraisal.currentRent,
		appraisal.appraisedRent
	);

	return (
		<dl className="p-appraisal-summary">
			<div className="p-appraisal-summary__item">
				<dt>現在の家賃</dt>
				<dd>{formatYen(appraisal.currentRent)}</dd>
			</div>
			<div className="p-appraisal-summary__item">
				<dt>査定した家賃</dt>
				<dd>
					{formatYen(appraisal.appraisedRent)}
					<RateChange rate={diffRate} />
				</dd>
			</div>
			<div className="p-appraisal-summary__item p-appraisal-summary__item--proposal">
				<dt>ご提案</dt>
				<dd>{`${getProposalLabel(appraisal.proposal)} ${formatYen(appraisal.proposedRent)}`}</dd>
			</div>
		</dl>
	);
}

type AppraisalDetailsProps = {
	appraisal: Appraisal;
	onCopy: (text: string) => void;
};

export function AppraisalDetails({ appraisal, onCopy }: AppraisalDetailsProps) {
	return (
		<>
			<section className="p-appraisal__section">
				<div className="p-appraisal__section-header">
					<h3 className="p-appraisal__heading">
						オーナー向けの提案文（下書き）
					</h3>
					<button
						className="c-button c-button--outline c-button--small"
						onClick={() => {
							onCopy(appraisal.proposalText);
						}}
						type="button"
					>
						<Icon name="copy" />
						提案文をコピー
					</button>
				</div>
				<pre className="p-appraisal__proposal-text">
					{appraisal.proposalText}
				</pre>
			</section>

			<section className="p-appraisal__section">
				<h3 className="p-appraisal__heading">
					{`査定の根拠（近隣の成約事例 ${String(appraisal.comparables.length)}件）`}
				</h3>
				<div className="p-appraisal__table-wrap">
					<table className="p-appraisal__table">
						<thead>
							<tr>
								<th scope="col">成約事例</th>
								<th scope="col">面積</th>
								<th scope="col">成約賃料</th>
								<th scope="col">補正後の㎡単価</th>
							</tr>
						</thead>
						<tbody>
							{appraisal.comparables.map((comparable) => (
								<tr key={comparable.id}>
									<th scope="row">{comparable.name}</th>
									<td>{`${String(comparable.area)}㎡`}</td>
									<td>{formatYen(comparable.rent)}</td>
									<td>{formatYen(comparable.adjustedUnitPrice)}</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
				<details className="p-appraisal__breakdown">
					<summary>補正の内訳を見る</summary>
					<p className="p-appraisal__note">
						築年数と駅からの距離の差で㎡単価を補正しています。係数はデモ用の仮の値です。
					</p>
					<div className="p-appraisal__table-wrap">
						<table className="p-appraisal__table">
							<thead>
								<tr>
									<th scope="col">成約事例</th>
									<th scope="col">築年</th>
									<th scope="col">駅徒歩</th>
									<th scope="col">㎡単価</th>
									<th scope="col">築年補正</th>
									<th scope="col">駅距離補正</th>
								</tr>
							</thead>
							<tbody>
								{appraisal.comparables.map((comparable) => (
									<tr key={comparable.id}>
										<th scope="row">{comparable.name}</th>
										<td>{`${String(comparable.builtYear)}年`}</td>
										<td>{`${String(comparable.walkMinutes)}分`}</td>
										<td>{formatYen(comparable.unitPrice)}</td>
										<td>{formatFactor(comparable.ageFactor)}</td>
										<td>{formatFactor(comparable.walkFactor)}</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</details>
			</section>
		</>
	);
}
