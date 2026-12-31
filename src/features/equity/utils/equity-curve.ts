import type { EquityCurveMode } from '@/features/equity/constants/equity';
import type { ChartPoint } from '@/features/equity/types/equity';
import type { Range } from '@/shared/constants/date-range';
import type { EquityPoint } from '@/shared/types/equity';
import type { Trade } from '@/shared/types/trades';
import { cutoffDate } from '@/shared/utils/date-range';
import { settledTrades } from '@/shared/utils/settled-trades';
import { DateTime } from 'luxon';

export function normalizeToRelative(data: EquityPoint[], relative: boolean): ChartPoint[] {
	if (!data.length) return [];

	const botStart = data[0].equity;
	const spyStart = data.find((d) => d.spy != null)?.spy ?? null;

	return data.map((d) => ({
		date: d.date,
		equity: relative && botStart !== 0 ? (d.equity / botStart) * 100 : relative ? 100 : d.equity,
		spy:
			relative && d.spy != null && spyStart != null && spyStart !== 0
				? (d.spy / spyStart) * 100
				: (d.spy ?? null),
	}));
}

function filterByRange(chartData: ChartPoint[], range: Range): ChartPoint[] {
	const cutoff = cutoffDate(range);
	if (!cutoff) return chartData;

	return chartData.filter(
		(d) =>
			DateTime.fromISO(d.date, { zone: 'America/New_York' }).startOf('day') >=
			cutoff.startOf('day'),
	);
}

function rebaseToFilteredStart(
	filtered: ChartPoint[],
	originalData: EquityPoint[],
	relative: boolean,
): ChartPoint[] {
	if (!filtered.length) return [];

	const baseBotValue = filtered[0].equity;
	const baseSpyValue = filtered.find((d) => d.spy != null)?.spy ?? null;
	const fallbackBotValue = originalData[0]?.equity ?? 0;
	const fallbackSpyValue = originalData.find((dp) => dp.spy != null)?.spy ?? 0;

	return filtered.map((d) => ({
		...d,
		equity: relative ? d.equity - baseBotValue + 100 : d.equity - baseBotValue + fallbackBotValue,
		spy:
			d.spy != null && baseSpyValue != null
				? relative
					? d.spy - baseSpyValue + 100
					: d.spy - baseSpyValue + fallbackSpyValue
				: null,
	}));
}

export function applyRangeAndMode(
	allChartData: ChartPoint[],
	range: Range,
	curveMode: EquityCurveMode,
	relative: boolean,
	originalData: EquityPoint[],
): ChartPoint[] {
	const filtered = filterByRange(allChartData, range);

	if (curveMode === 'zoom') {
		return filtered;
	}

	return rebaseToFilteredStart(filtered, originalData, relative);
}

export function findTradeIndexes(chartData: ChartPoint[], trades: Trade[]): number[] {
	if (!chartData.length) return [];

	const tradeDateSet = new Set(settledTrades(trades).map((trade) => trade.date));

	return chartData
		.map((point, index) => (tradeDateSet.has(point.date) ? index : -1))
		.filter((index) => index !== -1);
}
