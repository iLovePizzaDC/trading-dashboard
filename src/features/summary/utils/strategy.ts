import {
	ATR_MULTIPLIER_BEARISH,
	ATR_MULTIPLIER_BULLISH,
	MAX_POSITIONS,
	MOMENTUM_THRESHOLD,
	REBALANCE_DAYS,
	REENTRY_COOLDOWN_DAYS,
	TREND_SMA_DAYS,
} from '@/shared/constants/bot';
import type { RegimeEntry } from '@/shared/types/regime';

export type StrategyFact = {
	label: string;
	value: string;
	sub: string;
};

function formatAtr(value: number): string {
	return value.toFixed(1);
}

export function currentAtrMultiplier(entry: RegimeEntry | null): number {
	const logged = entry ? Number(entry.atr_multiplier) : Number.NaN;
	if (Number.isFinite(logged) && logged > 0) return logged;
	return ATR_MULTIPLIER_BULLISH;
}

export function strategyFacts(entry: RegimeEntry | null): StrategyFact[] {
	const atr = currentAtrMultiplier(entry);
	const momentumPct = Math.round(MOMENTUM_THRESHOLD * 100);

	return [
		{
			label: 'position',
			value: `${MAX_POSITIONS} ETF`,
			sub: '99% of capital',
		},
		{
			label: 'entry',
			value: `SMA ${TREND_SMA_DAYS}`,
			sub: `momentum > ${momentumPct}%`,
		},
		{
			label: 'exits',
			value: 'daily',
			sub: 'SMA and momentum',
		},
		{
			label: 'atr stop',
			value: `ATR ${formatAtr(atr)}`,
			sub: `${formatAtr(ATR_MULTIPLIER_BULLISH)} bullish · ${formatAtr(ATR_MULTIPLIER_BEARISH)} bearish`,
		},
		{
			label: 'trail stop',
			value: `every ${REBALANCE_DAYS}d`,
			sub: 'raised on schedule',
		},
		{
			label: 're-entry',
			value: 'when cash',
			sub: `${REENTRY_COOLDOWN_DAYS}d stop cooldown`,
		},
	];
}
