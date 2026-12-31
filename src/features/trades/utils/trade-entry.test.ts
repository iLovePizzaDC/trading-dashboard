import {
	openShareChange,
	tradeEntryDetail,
	tradeFillLabel,
} from '@/features/trades/utils/trade-entry';
import type { Trade } from '@/shared/types/trades';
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

describe('trade entry helpers', () => {
	it('labels pending and failed fills', () => {
		expect(tradeFillLabel(buildTrade({ pending_fill: true }))).toBe('pending fill');
		expect(tradeFillLabel(buildTrade({ fill_status: 'rejected' }))).toBe('rejected');
		expect(tradeFillLabel(buildTrade())).toBeNull();
	});

	it('shows the date while a fill is still open and the reason once it settles', () => {
		expect(
			tradeEntryDetail(buildTrade({ pending_fill: true, reason: 'stop_triggered' }), '30 Dec 2026'),
		).toBe('30 Dec 2026');
		expect(tradeEntryDetail(buildTrade({ reason: 'stop_triggered' }), '30 Dec 2026')).toBe(
			'stop hit',
		);
		expect(tradeEntryDetail(buildTrade(), '30 Dec 2026')).toBe('30 Dec 2026');
	});

	it('counts pending buys and ignores pending or failed sells in open shares', () => {
		expect(openShareChange(buildTrade({ action: 'buy', shares: 3, pending_fill: true }))).toBe(3);
		expect(openShareChange(buildTrade({ action: 'sell', shares: 3, pending_fill: true }))).toBe(0);
		expect(
			openShareChange(buildTrade({ action: 'sell', shares: 3, fill_status: 'rejected' })),
		).toBe(0);
		expect(openShareChange(buildTrade({ action: 'sell', shares: 3 }))).toBe(-3);
	});
});
