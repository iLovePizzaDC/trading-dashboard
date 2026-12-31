import type { Trade } from '@/shared/types/trades';

const FAILED_FILL = new Set(['canceled', 'expired', 'rejected']);

export function isFailedFill(trade: Trade): boolean {
	return Boolean(trade.fill_status && FAILED_FILL.has(trade.fill_status));
}

export function isSettledTrade(trade: Trade): boolean {
	if (trade.pending_fill) return false;
	if (isFailedFill(trade)) return false;
	return true;
}

/** Buys that can still describe an open position, including a fill that has not landed yet. */
export function isOpenBuy(trade: Trade): boolean {
	return trade.action === 'buy' && !isFailedFill(trade);
}

export function settledTrades(trades: Trade[]): Trade[] {
	return trades.filter(isSettledTrade);
}

export function tradeFillLabel(trade: Trade): string | null {
	if (trade.pending_fill) return 'pending fill';
	if (trade.fill_status && FAILED_FILL.has(trade.fill_status)) return trade.fill_status;
	return null;
}
