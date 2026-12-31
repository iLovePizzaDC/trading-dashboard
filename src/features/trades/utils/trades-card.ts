import type { TradeGroup } from '@/features/trades/types/trades-card';
import { openShareChange } from '@/features/trades/utils/trade-entry';
import type { StopHistory } from '@/shared/types/stops';
import type { Trade } from '@/shared/types/trades';
import { isOpenBuy, isSettledTrade } from '@/shared/utils/settled-trades';
import { symbolColor } from '@/shared/utils/symbol-colors';

export function getCurrentStop(
	symbol: string,
	fallbackStop: number,
	stopHistory: StopHistory,
): number {
	const history = stopHistory[symbol];
	if (!history || history.length === 0) return fallbackStop;
	return [...history].sort((left, right) => right.date.localeCompare(left.date))[0].new_stop;
}

export function groupTrades(data: Trade[], stopHistory: StopHistory): TradeGroup[] {
	const tradesBySymbol = new Map<string, Trade[]>();

	for (const trade of data) {
		if (!tradesBySymbol.has(trade.symbol)) tradesBySymbol.set(trade.symbol, []);
		tradesBySymbol.get(trade.symbol)!.push(trade);
	}

	const groups: TradeGroup[] = [];

	for (const [symbol, trades] of tradesBySymbol) {
		const entries = [...trades].sort((left, right) => left.date.localeCompare(right.date));
		const settledEntries = entries.filter(isSettledTrade);
		const closedPnl = settledEntries
			.filter((trade) => trade.pnl !== undefined)
			.reduce((sum, trade) => sum + (trade.pnl ?? 0), 0);
		const netShares = entries.reduce((sum, trade) => sum + openShareChange(trade), 0);
		const isOpen = netShares > 1e-9;

		const lastBuy = [...entries].filter(isOpenBuy).at(-1);
		const currentStop =
			isOpen && lastBuy?.stop_price != null
				? getCurrentStop(symbol, lastBuy.stop_price, stopHistory)
				: undefined;

		groups.push({
			symbol,
			color: symbolColor(symbol),
			entries,
			closedPnl,
			isOpen,
			currentStop,
		});
	}

	return groups.sort((left, right) => {
		const leftDate = left.entries.at(-1)?.date ?? '';
		const rightDate = right.entries.at(-1)?.date ?? '';
		return rightDate.localeCompare(leftDate);
	});
}
