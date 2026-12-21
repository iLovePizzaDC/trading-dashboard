import { latestRegimeEntry, regimeDetail, regimeLabel } from '@/features/summary/utils/regime';
import type { RegimeEntry } from '@/shared/types/regime';
import { describe, expect, it } from 'vitest';

function buildEntry(overrides: Partial<RegimeEntry> = {}): RegimeEntry {
	return {
		date: '2026-09-09',
		regime: 'bullish',
		regime_factor: '1.0',
		atr_multiplier: '5.0',
		spy_close: '762.48',
		...overrides,
	};
}

describe('regimeLabel', () => {
	it('maps known backend regimes to readable labels', () => {
		expect(regimeLabel('very_bearish_recovering')).toBe('very bearish');
		expect(regimeLabel('very_bearish_no_recovery')).toBe('no recovery');
		expect(regimeLabel('crash')).toBe('crash');
	});

	it('replaces underscores for unknown regime strings', () => {
		expect(regimeLabel('sideways_chop')).toBe('sideways chop');
	});
});

describe('latestRegimeEntry', () => {
	it('returns null for empty input', () => {
		expect(latestRegimeEntry([])).toBeNull();
		expect(latestRegimeEntry(null)).toBeNull();
	});

	it('returns the last dated row', () => {
		const entries = [
			buildEntry({ date: '2026-05-18' }),
			buildEntry({ date: '2026-09-09', regime: 'bearish' }),
			buildEntry({ date: '' }),
		];

		expect(latestRegimeEntry(entries)?.regime).toBe('bearish');
	});
});

describe('regimeDetail', () => {
	it('shows full size and ATR from the log entry', () => {
		expect(regimeDetail('bullish', buildEntry())).toBe('full size · ATR 5.0');
	});

	it('shows reduced size when the logged factor is below 1', () => {
		expect(
			regimeDetail(
				'crash',
				buildEntry({ regime: 'crash', regime_factor: '0.5', atr_multiplier: '3.0' }),
			),
		).toBe('50% size · ATR 3.0');
	});

	it('shows no new entries when the logged factor is 0', () => {
		expect(
			regimeDetail(
				'very_bearish_no_recovery',
				buildEntry({
					regime: 'very_bearish_no_recovery',
					regime_factor: '0.0',
					atr_multiplier: '0.0',
				}),
			),
		).toBe('no new entries');
	});

	it('falls back to ATR wording when no log entry exists', () => {
		expect(regimeDetail('bullish', null)).toBe('wider ATR stops');
		expect(regimeDetail('bearish', null)).toBe('tighter ATR stops');
	});
});
