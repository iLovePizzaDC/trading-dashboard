import { currentAtrMultiplier, strategyFacts } from '@/features/summary/utils/strategy';
import type { RegimeEntry } from '@/shared/types/regime';
import { describe, expect, it } from 'vitest';

function buildEntry(overrides: Partial<RegimeEntry> = {}): RegimeEntry {
	return {
		date: '2026-09-09',
		regime: 'bullish',
		regime_factor: '1.0',
		atr_multiplier: '5.5',
		spy_close: '762.48',
		...overrides,
	};
}

describe('currentAtrMultiplier', () => {
	it('uses the logged ATR multiplier when it is positive', () => {
		expect(currentAtrMultiplier(buildEntry({ atr_multiplier: '3.0' }))).toBe(3);
	});

	it('falls back to the bullish default when the log is missing or zero', () => {
		expect(currentAtrMultiplier(null)).toBe(5.5);
		expect(currentAtrMultiplier(buildEntry({ atr_multiplier: '0.0' }))).toBe(5.5);
	});
});

describe('strategyFacts', () => {
	it('describes daily exits, the live ATR stop and the trail cadence', () => {
		const facts = strategyFacts(buildEntry());

		expect(facts.find((fact) => fact.label === 'exits')?.value).toBe('daily');
		expect(facts.find((fact) => fact.label === 'atr stop')?.value).toBe('ATR 5.5');
		expect(facts.find((fact) => fact.label === 'trail stop')?.value).toBe('every 30d');
		expect(facts.find((fact) => fact.label === 'entry')?.sub).toBe('momentum > 8%');
	});

	it('shows the bearish ATR multiplier from the regime log', () => {
		const facts = strategyFacts(buildEntry({ regime: 'bearish', atr_multiplier: '3.0' }));

		expect(facts.find((fact) => fact.label === 'atr stop')?.value).toBe('ATR 3.0');
	});
});
