import type { Comparable, RenewalContract } from "../types";

export type MockContract = Omit<RenewalContract, "contractEndDate"> & {
	daysUntilEnd: number;
};

// 満了日を固定すると、日が経つと更新対象が無くなるため、今日からの日数で持つ
export const mockContracts: MockContract[] = [
	{
		area: 25,
		builtYear: 2012,
		currentRent: 98000,
		daysUntilEnd: 70,
		id: "c-1001",
		ownerName: "山田 太郎",
		propertyName: "メゾン中目黒",
		roomNumber: "203",
		station: "中目黒",
		walkMinutes: 6
	},
	{
		area: 40.5,
		builtYear: 2018,
		currentRent: 186000,
		daysUntilEnd: 96,
		id: "c-1002",
		ownerName: "佐藤 花子",
		propertyName: "グランシエル中目黒",
		roomNumber: "502",
		station: "中目黒",
		walkMinutes: 4
	},
	{
		area: 22,
		builtYear: 2004,
		currentRent: 76000,
		daysUntilEnd: 105,
		id: "c-1003",
		ownerName: "鈴木 一郎",
		propertyName: "北千住レジデンス",
		roomNumber: "101",
		station: "北千住",
		walkMinutes: 9
	},
	{
		area: 30,
		builtYear: 1998,
		currentRent: 80000,
		daysUntilEnd: 118,
		id: "c-1004",
		ownerName: "高橋 恵子",
		propertyName: "コーポ千住大橋",
		roomNumber: "305",
		station: "北千住",
		walkMinutes: 12
	},
	{
		area: 35,
		builtYear: 2015,
		currentRent: 140000,
		daysUntilEnd: 112,
		id: "c-1005",
		ownerName: "伊藤 健",
		propertyName: "小杉テラス",
		roomNumber: "1203",
		station: "武蔵小杉",
		walkMinutes: 5
	},
	{
		area: 28,
		builtYear: 2010,
		currentRent: 112000,
		daysUntilEnd: 210,
		id: "c-1006",
		ownerName: "渡辺 直美",
		propertyName: "パークサイド中目黒",
		roomNumber: "402",
		station: "中目黒",
		walkMinutes: 8
	}
];

export const mockComparables: Comparable[] = [
	{
		area: 24,
		builtYear: 2010,
		contractedOn: "2026-09-12",
		id: "n-01",
		name: "中目黒ハイツ 2階",
		rent: 104000,
		station: "中目黒",
		walkMinutes: 7
	},
	{
		area: 23.5,
		builtYear: 2014,
		contractedOn: "2026-08-03",
		id: "n-02",
		name: "ルミエール中目黒 3階",
		rent: 108000,
		station: "中目黒",
		walkMinutes: 5
	},
	{
		area: 26,
		builtYear: 2011,
		contractedOn: "2026-10-21",
		id: "n-03",
		name: "目黒川テラス 4階",
		rent: 107000,
		station: "中目黒",
		walkMinutes: 8
	},
	{
		area: 30,
		builtYear: 2013,
		contractedOn: "2026-07-15",
		id: "n-04",
		name: "アーバン上目黒 2階",
		rent: 124000,
		station: "中目黒",
		walkMinutes: 9
	},
	{
		area: 41,
		builtYear: 2017,
		contractedOn: "2026-09-30",
		id: "n-05",
		name: "プライム中目黒 6階",
		rent: 185000,
		station: "中目黒",
		walkMinutes: 5
	},
	{
		area: 39,
		builtYear: 2019,
		contractedOn: "2026-10-02",
		id: "n-06",
		name: "ザ・レジデンス中目黒 7階",
		rent: 183000,
		station: "中目黒",
		walkMinutes: 3
	},
	{
		area: 42.5,
		builtYear: 2016,
		contractedOn: "2026-06-18",
		id: "n-07",
		name: "中目黒フォレスト 5階",
		rent: 186000,
		station: "中目黒",
		walkMinutes: 6
	},
	{
		area: 21,
		builtYear: 2006,
		contractedOn: "2026-09-05",
		id: "s-01",
		name: "千住ハイム 1階",
		rent: 72000,
		station: "北千住",
		walkMinutes: 8
	},
	{
		area: 23,
		builtYear: 2003,
		contractedOn: "2026-08-22",
		id: "s-02",
		name: "サンライズ北千住 2階",
		rent: 74000,
		station: "北千住",
		walkMinutes: 10
	},
	{
		area: 20.5,
		builtYear: 2008,
		contractedOn: "2026-10-11",
		id: "s-03",
		name: "千住旭町コート 3階",
		rent: 73000,
		station: "北千住",
		walkMinutes: 7
	},
	{
		area: 29,
		builtYear: 2000,
		contractedOn: "2026-07-28",
		id: "s-04",
		name: "千住大橋マンション 2階",
		rent: 79000,
		station: "北千住",
		walkMinutes: 11
	},
	{
		area: 31,
		builtYear: 1999,
		contractedOn: "2026-09-19",
		id: "s-05",
		name: "コーポ千住 4階",
		rent: 80000,
		station: "北千住",
		walkMinutes: 13
	},
	{
		area: 34,
		builtYear: 2014,
		contractedOn: "2026-08-08",
		id: "k-01",
		name: "武蔵小杉タワー 15階",
		rent: 142000,
		station: "武蔵小杉",
		walkMinutes: 4
	},
	{
		area: 36,
		builtYear: 2016,
		contractedOn: "2026-10-14",
		id: "k-02",
		name: "小杉グランデ 9階",
		rent: 151000,
		station: "武蔵小杉",
		walkMinutes: 6
	}
];
