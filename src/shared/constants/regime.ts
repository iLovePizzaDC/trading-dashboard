export const REGIMES = [
	'bullish',
	'bearish',
	'crash',
	'very_bearish_recovering',
	'very_bearish_no_recovery',
	'unknown',
] as const;

export type Regime = (typeof REGIMES)[number];

export function isRegime(value: string): value is Regime {
	return (REGIMES as readonly string[]).includes(value);
}
