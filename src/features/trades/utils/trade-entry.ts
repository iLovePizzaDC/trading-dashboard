import { FILL_STATUS_LABEL, STOP_REASON_LABEL } from '@/features/trades/constants/trades-card';
import type { Trade } from '@/shared/types/trades';
import { isFailedFill } from '@/shared/utils/settled-trades';

export function tradeFillLabel(trade: Trade): string | null {
	if (trade.pending_fill) return FILL_STATUS_LABEL.pending;
	if (trade.fill_status === 'canceled') return FILL_STATUS_LABEL.canceled;
	if (trade.fill_status === 'expired') return FILL_STATUS_LABEL.expired;
	if (trade.fill_status === 'rejected') return FILL_STATUS_LABEL.rejected;
	return null;
}

export function tradeEntryDetail(trade: Trade, formattedDate: string): string {
	if (tradeFillLabel(trade)) return formattedDate;
	if (!trade.reason) return formattedDate;
	return STOP_REASON_LABEL[trade.reason] ?? trade.reason;
}

export function openShareChange(trade: Trade): number {
	if (isFailedFill(trade)) return 0;
	if (trade.action === 'buy') return trade.shares;
	if (trade.pending_fill) return 0;
	return -trade.shares;
}
