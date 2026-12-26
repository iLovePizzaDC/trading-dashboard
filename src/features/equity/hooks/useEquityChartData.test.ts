import type { EquityCurveMode } from '@/features/equity/constants/equity';
import { useEquityChartData } from '@/features/equity/hooks/useEquityChartData';
import {
	applyRangeAndMode,
	findTradeIndexes,
	normalizeToRelative,
} from '@/features/equity/utils/equity-curve';
import type { Range } from '@/shared/constants/date-range';
import type { EquityPoint } from '@/shared/types/equity';
import type { Trade } from '@/shared/types/trades';
import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/equity/utils/equity-curve', () => ({
	normalizeToRelative: vi.fn(),
	applyRangeAndMode: vi.fn(),
	findTradeIndexes: vi.fn(),
}));

function buildEquityPoint(overrides: Partial<EquityPoint> = {}): EquityPoint {
	return { date: '2026-01-01', equity: 100, ...overrides } as EquityPoint;
}

function buildTrade(overrides: Partial<Trade> = {}): Trade {
	return {
		date: '2026-01-01',
		symbol: 'XLK',
		action: 'buy',
		shares: 1,
		price: 100,
		...overrides,
	};
}

describe('useEquityChartData', () => {
	beforeEach(() => {
		vi.mocked(normalizeToRelative).mockReset();
		vi.mocked(applyRangeAndMode).mockReset();
		vi.mocked(findTradeIndexes).mockReset();

		vi.mocked(normalizeToRelative).mockReturnValue([buildEquityPoint()]);
		vi.mocked(applyRangeAndMode).mockReturnValue([buildEquityPoint()]);
		vi.mocked(findTradeIndexes).mockReturnValue([]);
	});

	it('calls normalizeToRelative with data and relative', () => {
		const data = [buildEquityPoint()];

		renderHook(() => useEquityChartData(data, [], true, 'zoom' as EquityCurveMode, 'all' as Range));

		expect(normalizeToRelative).toHaveBeenCalledWith(data, true);
	});

	it('calls applyRangeAndMode with the normalized data, range, curveMode, relative, and raw data', () => {
		const data = [buildEquityPoint()];
		const normalized = [buildEquityPoint({ equity: 100 })];
		vi.mocked(normalizeToRelative).mockReturnValue(normalized);

		renderHook(() =>
			useEquityChartData(data, [], false, 'period' as EquityCurveMode, '30d' as Range),
		);

		expect(applyRangeAndMode).toHaveBeenCalledWith(normalized, '30d', 'period', false, data);
	});

	it('calls findTradeIndexes with the final chartData and trades', () => {
		const trades = [buildTrade()];
		const finalChartData = [buildEquityPoint({ equity: 150 })];
		vi.mocked(applyRangeAndMode).mockReturnValue(finalChartData);

		renderHook(() =>
			useEquityChartData(
				[buildEquityPoint()],
				trades,
				true,
				'zoom' as EquityCurveMode,
				'all' as Range,
			),
		);

		expect(findTradeIndexes).toHaveBeenCalledWith(finalChartData, trades);
	});

	it('returns chartData from applyRangeAndMode and tradeIndexes from findTradeIndexes', () => {
		const finalChartData = [buildEquityPoint({ equity: 200 })];
		const tradeIndexes = [1, 3];
		vi.mocked(applyRangeAndMode).mockReturnValue(finalChartData);
		vi.mocked(findTradeIndexes).mockReturnValue(tradeIndexes);

		const { result } = renderHook(() =>
			useEquityChartData([buildEquityPoint()], [], true, 'zoom' as EquityCurveMode, 'all' as Range),
		);

		expect(result.current.chartData).toBe(finalChartData);
		expect(result.current.tradeIndexes).toBe(tradeIndexes);
	});

	it('does not recompute normalizeToRelative when only trades change', () => {
		const data = [buildEquityPoint()];

		const { rerender } = renderHook(
			({ trades }) =>
				useEquityChartData(data, trades, true, 'zoom' as EquityCurveMode, 'all' as Range),
			{ initialProps: { trades: [buildTrade()] } },
		);

		vi.mocked(normalizeToRelative).mockClear();

		rerender({ trades: [buildTrade({ date: '2026-02-01' })] });

		expect(normalizeToRelative).not.toHaveBeenCalled();
	});

	it('does not recompute applyRangeAndMode when only trades change', () => {
		const data = [buildEquityPoint()];

		const { rerender } = renderHook(
			({ trades }) =>
				useEquityChartData(data, trades, true, 'zoom' as EquityCurveMode, 'all' as Range),
			{ initialProps: { trades: [buildTrade()] } },
		);

		vi.mocked(applyRangeAndMode).mockClear();

		rerender({ trades: [buildTrade({ date: '2026-02-01' })] });

		expect(applyRangeAndMode).not.toHaveBeenCalled();
	});

	it('recomputes findTradeIndexes when trades change', () => {
		const data = [buildEquityPoint()];

		const { rerender } = renderHook(
			({ trades }) =>
				useEquityChartData(data, trades, true, 'zoom' as EquityCurveMode, 'all' as Range),
			{ initialProps: { trades: [buildTrade()] } },
		);

		vi.mocked(findTradeIndexes).mockClear();

		rerender({ trades: [buildTrade({ date: '2026-02-01' })] });

		expect(findTradeIndexes).toHaveBeenCalledTimes(1);
	});

	it('recomputes everything when relative changes', () => {
		const data = [buildEquityPoint()];

		const { rerender } = renderHook(
			({ relative }) =>
				useEquityChartData(data, [], relative, 'zoom' as EquityCurveMode, 'all' as Range),
			{ initialProps: { relative: true } },
		);

		vi.mocked(normalizeToRelative).mockClear();
		vi.mocked(applyRangeAndMode).mockClear();

		rerender({ relative: false });

		expect(normalizeToRelative).toHaveBeenCalledTimes(1);
		expect(applyRangeAndMode).toHaveBeenCalledTimes(1);
	});

	it('recomputes applyRangeAndMode but not normalizeToRelative when only range changes', () => {
		const data = [buildEquityPoint()];

		const { rerender } = renderHook(
			({ range }) => useEquityChartData(data, [], true, 'zoom' as EquityCurveMode, range),
			{ initialProps: { range: 'all' as Range } },
		);

		vi.mocked(normalizeToRelative).mockClear();
		vi.mocked(applyRangeAndMode).mockClear();

		rerender({ range: '30d' as Range });

		expect(normalizeToRelative).not.toHaveBeenCalled();
		expect(applyRangeAndMode).toHaveBeenCalledTimes(1);
	});
});
