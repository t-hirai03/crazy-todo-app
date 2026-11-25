import type {
	Appraisal,
	AppraisalComparable,
	Comparable,
	RenewalContract,
	RentProposal
} from "../types";
import { formatDateJa } from "./date";
import { formatRate, formatYen } from "./format";

// 補正率と閾値はデモ用の仮の値。実務では過去の成約データから管理会社ごとに決める
export const AGE_RATE_PER_YEAR = 0.01;
export const WALK_RATE_PER_MINUTE = 0.01;
export const KEEP_THRESHOLD = 0.03;
export const MAX_INCREASE_RATE = 0.1;
export const MIN_COMPARABLES = 3;
export const MAX_COMPARABLES = 5;

const RENT_UNIT = 1000;

export class AppraisalError extends Error {}

const roundRent = (value: number) => Math.round(value / RENT_UNIT) * RENT_UNIT;

const floorRent = (value: number) => Math.floor(value / RENT_UNIT) * RENT_UNIT;

const roundFactor = (value: number) => Math.round(value * 1000) / 1000;

export const selectComparables = (
	contract: RenewalContract,
	comparables: Comparable[]
) =>
	comparables
		.filter(({ station }) => station === contract.station)
		.toSorted(
			(a, b) =>
				Math.abs(a.area - contract.area) - Math.abs(b.area - contract.area)
		)
		.slice(0, MAX_COMPARABLES);

const adjustComparable = (
	contract: RenewalContract,
	comparable: Comparable
): AppraisalComparable => {
	const unitPrice = comparable.rent / comparable.area;
	const ageFactor = roundFactor(
		1 + AGE_RATE_PER_YEAR * (contract.builtYear - comparable.builtYear)
	);
	const walkFactor = roundFactor(
		1 + WALK_RATE_PER_MINUTE * (comparable.walkMinutes - contract.walkMinutes)
	);

	return {
		adjustedUnitPrice: Math.round(unitPrice * ageFactor * walkFactor),
		ageFactor,
		area: comparable.area,
		builtYear: comparable.builtYear,
		id: comparable.id,
		name: comparable.name,
		rent: comparable.rent,
		unitPrice: Math.round(unitPrice),
		walkFactor,
		walkMinutes: comparable.walkMinutes
	};
};

const decideProposal = (
	currentRent: number,
	appraisedRent: number
): { proposal: RentProposal; proposedRent: number } => {
	const diffRate = (appraisedRent - currentRent) / currentRent;

	if (Math.abs(diffRate) < KEEP_THRESHOLD) {
		return { proposal: "keep", proposedRent: currentRent };
	}

	if (diffRate > 0) {
		return {
			proposal: "increase",
			proposedRent: Math.min(
				appraisedRent,
				floorRent(currentRent * (1 + MAX_INCREASE_RATE))
			)
		};
	}

	return { proposal: "decrease", proposedRent: appraisedRent };
};

const PROPOSAL_LABELS: Record<RentProposal, string> = {
	decrease: "減額",
	increase: "増額",
	keep: "据え置き"
};

export const getProposalLabel = (proposal: RentProposal) =>
	PROPOSAL_LABELS[proposal];

const getProposalReason = (
	proposal: RentProposal,
	appraisedRent: number,
	proposedRent: number
) => {
	if (proposal === "keep") {
		return "相場との差が小さいため、現在の家賃での更新をご提案します。";
	}

	if (proposal === "decrease") {
		return "相場を上回っているため、空室のリスクを抑えるよう減額をご提案します。";
	}

	return proposedRent < appraisedRent
		? `相場を下回っているため増額をご提案します。急な値上げは退去につながるおそれがあるため、上げ幅は${String(MAX_INCREASE_RATE * 100)}%までに抑えています。`
		: "相場を下回っているため、相場に合わせた増額をご提案します。";
};

const buildProposalText = (
	contract: RenewalContract,
	comparableCount: number,
	appraisedRent: number,
	proposal: RentProposal,
	proposedRent: number
) => {
	const diffRate =
		(appraisedRent - contract.currentRent) / contract.currentRent;

	return [
		`${contract.ownerName} 様`,
		"",
		"いつもお世話になっております。",
		`${contract.propertyName} ${contract.roomNumber}号室の賃貸借契約が、${formatDateJa(contract.contractEndDate)}に満了を迎えます。`,
		`更新にあたり、近隣の成約事例${String(comparableCount)}件をもとに家賃を査定しました。`,
		"",
		`現在の家賃：${formatYen(contract.currentRent)}`,
		`査定した家賃：${formatYen(appraisedRent)}（${formatRate(diffRate)}）`,
		`ご提案：${PROPOSAL_LABELS[proposal]}（更新後の家賃 ${formatYen(proposedRent)}）`,
		"",
		getProposalReason(proposal, appraisedRent, proposedRent),
		"ご承諾いただけましたら、入居者様へ更新のご案内を進めます。"
	].join("\n");
};

export const appraise = (
	contract: RenewalContract,
	comparables: Comparable[],
	now: Date
): Appraisal => {
	const selected = selectComparables(contract, comparables);

	if (selected.length < MIN_COMPARABLES) {
		throw new AppraisalError(
			`${contract.station}駅周辺の成約事例が${String(selected.length)}件しかなく、査定に必要な${String(MIN_COMPARABLES)}件に足りません。`
		);
	}

	const adjusted = selected.map((comparable) =>
		adjustComparable(contract, comparable)
	);
	const averageUnitPrice =
		adjusted.reduce(
			(sum, { adjustedUnitPrice }) => sum + adjustedUnitPrice,
			0
		) / adjusted.length;
	const appraisedRent = roundRent(averageUnitPrice * contract.area);
	const { proposal, proposedRent } = decideProposal(
		contract.currentRent,
		appraisedRent
	);

	return {
		appraisedAt: now.toISOString(),
		appraisedRent,
		comparables: adjusted,
		currentRent: contract.currentRent,
		proposal,
		proposalText: buildProposalText(
			contract,
			adjusted.length,
			appraisedRent,
			proposal,
			proposedRent
		),
		proposedRent
	};
};
