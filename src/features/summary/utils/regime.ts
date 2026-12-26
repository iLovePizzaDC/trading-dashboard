import { REGIME_LABEL } from '@/features/summary/constants/regime-badge';
import { ATR_MULTIPLIER_BEARISH, ATR_MULTIPLIER_BULLISH } from '@/shared/constants/bot';
import { isRegime } from '@/shared/constants/regime';
import type { RegimeEntry } from '@/shared/types/regime';

export function regimeLabel(regime: string): string {
	return isRegime(regime) ? REGIME_LABEL[regime] : regime.replaceAll('_', ' ');
}

export function latestRegimeEntry(entries: RegimeEntry[] | null | undefined): RegimeEntry | null {
	if (!entries?.length) return null;

	for (let i = entries.length - 1; i >= 0; i -= 1) {
		if (entries[i]?.date) return entries[i];
	}

	return null;
}

export function regimeDetail(regime: string, entry: RegimeEntry | null): string {
	if (entry) {
		const factor = Number(entry.regime_factor);
		const atr = Number(entry.atr_multiplier);
		const parts: string[] = [];

		if (Number.isFinite(factor)) {
			if (factor <= 0) parts.push('no new entries');
			else if (factor < 1) parts.push(`${Math.round(factor * 100)}% size`);
			else parts.push('full size');
		}

		if (Number.isFinite(atr) && atr > 0) parts.push(`ATR ${atr.toFixed(1)}`);

		if (parts.length) return parts.join(' · ');
	}

	if (regime === 'bullish') return `ATR ${ATR_MULTIPLIER_BULLISH.toFixed(1)}`;
	if (regime === 'unknown') return 'regime unknown';
	if (regime === 'very_bearish_no_recovery' || regime === 'crash') return 'defensive regime';
	return `ATR ${ATR_MULTIPLIER_BEARISH.toFixed(1)}`;
}
