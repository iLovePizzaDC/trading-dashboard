import type { Trade } from '@/shared/types/trades';
import { settledTrades } from '@/shared/utils/settled-trades';

export type ClosedTradeMatch = {
	buy: Trade;
	sell: Trade;
	pnl: number;
};

export function matchClosedTrades(trades: Trade[]): ClosedTradeMatch[] {
	const sorted = [...settledTrades(trades)].sort((left, right) => {
		const byDate = left.date.localeCompare(right.date);
		if (byDate !== 0) return byDate;
		if (left.action === right.action) return 0;
		return left.action === 'buy' ? -1 : 1;
	});

	const openBuysBySymbol = new Map<string, Trade[]>();
	const closed: ClosedTradeMatch[] = [];

	for (const trade of sorted) {
		if (trade.action === 'buy') {
			const openBuys = openBuysBySymbol.get(trade.symbol) ?? [];
			openBuys.push(trade);
			openBuysBySymbol.set(trade.symbol, openBuys);
			continue;
		}

		if (trade.action === 'sell') {
			const openBuys = openBuysBySymbol.get(trade.symbol);
			if (!openBuys || openBuys.length === 0) continue;

			const buy = openBuys.shift();
			if (!buy) continue;

			const pnl = trade.pnl ?? (trade.price - buy.price) * trade.shares;
			closed.push({ buy, sell: trade, pnl });
		}
	}

	return closed;
}
