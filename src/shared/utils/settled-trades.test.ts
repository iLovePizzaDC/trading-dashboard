import type { Trade } from '@/shared/types/trades';
import {
	isOpenBuy,
	isSettledTrade,
	settledTrades,
	tradeFillLabel,
	tradeShareDelta,
} from '@/shared/utils/settled-trades';
import { describe, expect, it } from 'vitest';

function buildTrade(overrides: Partial<Trade> = {}): Trade {
	return {
		symbol: 'XLK',
		action: 'sell',
		shares: 12,
		price: 88.1,
		date: '2026-12-30',
		...overrides,
	};
}

describe('settled trades', () => {
	it('keeps a filled trade and drops pending or failed fills', () => {
		const trades = [
			buildTrade(),
			buildTrade({ pending_fill: true }),
			buildTrade({ fill_status: 'rejected' }),
			buildTrade({ fill_status: 'canceled' }),
			buildTrade({ fill_status: 'expired' }),
			buildTrade({ fill_status: 'filled' }),
		];

		expect(settledTrades(trades)).toHaveLength(2);
		expect(isSettledTrade(buildTrade({ pending_fill: true }))).toBe(false);
	});

	it('labels pending and failed fills', () => {
		expect(tradeFillLabel(buildTrade({ pending_fill: true }))).toBe('pending fill');
		expect(tradeFillLabel(buildTrade({ fill_status: 'rejected' }))).toBe('rejected');
		expect(tradeFillLabel(buildTrade())).toBeNull();
	});

	it('keeps a pending buy as the open entry and drops a rejected buy', () => {
		expect(isOpenBuy(buildTrade({ action: 'buy', pending_fill: true }))).toBe(true);
		expect(isOpenBuy(buildTrade({ action: 'buy', fill_status: 'rejected' }))).toBe(false);
	});

	it('counts pending buys and ignores pending or failed sells in open shares', () => {
		expect(tradeShareDelta(buildTrade({ action: 'buy', shares: 3, pending_fill: true }))).toBe(3);
		expect(tradeShareDelta(buildTrade({ action: 'sell', shares: 3, pending_fill: true }))).toBe(0);
		expect(
			tradeShareDelta(buildTrade({ action: 'sell', shares: 3, fill_status: 'rejected' })),
		).toBe(0);
		expect(tradeShareDelta(buildTrade({ action: 'sell', shares: 3 }))).toBe(-3);
	});
});
