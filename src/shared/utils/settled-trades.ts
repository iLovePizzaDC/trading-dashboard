import type { FillStatus, Trade } from '@/shared/types/trades';

const FAILED_FILL_STATUSES = new Set<FillStatus>(['canceled', 'expired', 'rejected']);

export function isFailedFill(trade: Trade): boolean {
	return trade.fill_status != null && FAILED_FILL_STATUSES.has(trade.fill_status);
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
