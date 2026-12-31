import type { FillStatus, Trade } from '@/shared/types/trades';

const FAILED_FILL = new Set<FillStatus>(['canceled', 'expired', 'rejected']);

export function isFailedFill(trade: Trade): boolean {
	return trade.fill_status != null && FAILED_FILL.has(trade.fill_status);
}

export function isSettledTrade(trade: Trade): boolean {
	if (trade.pending_fill) return false;
	if (isFailedFill(trade)) return false;
	return true;
}

export function isOpenBuy(trade: Trade): boolean {
	return trade.action === 'buy' && !isFailedFill(trade);
}

export function settledTrades(trades: Trade[]): Trade[] {
	return trades.filter(isSettledTrade);
}

export function tradeShareDelta(trade: Trade): number {
	if (isFailedFill(trade)) return 0;
	if (trade.action === 'buy') return trade.shares;
	if (trade.pending_fill) return 0;
	return -trade.shares;
}

export function tradeFillLabel(trade: Trade): string | null {
	if (trade.pending_fill) return 'pending fill';
	if (trade.fill_status && FAILED_FILL.has(trade.fill_status)) return trade.fill_status;
	return null;
}
