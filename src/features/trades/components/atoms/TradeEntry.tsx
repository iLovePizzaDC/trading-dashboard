import { STOP_REASON_LABEL } from '@/features/trades/constants/trades-card';
import EntryRowLayout from '@/shared/components/layouts/EntryRowLayout';
import type { Trade } from '@/shared/types/trades';
import { tradeFillLabel } from '@/shared/utils/settled-trades';
import { usd } from '@/shared/utils/currency';
import { DateTime } from 'luxon';

interface ITradeEntry {
	trade: Trade;
	color: string;
	isLast: boolean;
	currentStop?: number;
}

function TradeEntry({ trade, color, isLast, currentStop }: ITradeEntry) {
	const isBuy = trade.action === 'buy';
	const formattedDate = trade.date ? DateTime.fromISO(trade.date).toFormat('dd MMM yyyy') : '';
	const displayStop = isBuy ? (currentStop ?? trade.stop_price) : undefined;
	const fillLabel = tradeFillLabel(trade);

	return (
		<EntryRowLayout
			color={color}
			isLast={isLast}
			dotOpacity={isBuy ? 1 : 0.55}
			renderLeft={
				<>
					<div className='flex items-center gap-1.5'>
						<span
							className={`text-[10px] font-medium uppercase shrink-0 ${isBuy ? 'text-green-400' : 'text-red-400'}`}
						>
							{trade.action}
						</span>
						<span className='text-xs text-white/55 truncate'>
							{trade.shares.toFixed(4)} @ {usd(trade.price)}
						</span>
					</div>
					<p className='text-[11px] text-white/25 mt-0.5 truncate'>
						{fillLabel
							? formattedDate
							: trade.reason
								? (STOP_REASON_LABEL[trade.reason] ?? trade.reason)
								: formattedDate}
					</p>
				</>
			}
			renderRight={
				fillLabel ? (
					<span className='text-xs text-white/30'>{fillLabel}</span>
				) : trade.pnl !== undefined ? (
					<span
						className={`text-xs font-medium ${trade.pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}
					>
						{usd(trade.pnl)}
					</span>
				) : displayStop ? (
					<span className='text-xs text-white/30'>stop {usd(displayStop)}</span>
				) : null
			}
		/>
	);
}

export default TradeEntry;
