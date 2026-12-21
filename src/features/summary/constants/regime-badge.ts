import type { Regime } from '@/shared/constants/regime';

export type RegimeBadgeStyle = {
	dot: string;
	text: string;
	border: string;
	bg: string;
	glow: string;
};

export const REGIME_LABEL: Record<Regime, string> = {
	bullish: 'bullish',
	bearish: 'bearish',
	crash: 'crash',
	very_bearish_recovering: 'very bearish',
	very_bearish_no_recovery: 'no recovery',
	unknown: 'unknown',
};

export const regimeColors: Record<Regime, RegimeBadgeStyle> = {
	bullish: {
		dot: 'bg-emerald-400',
		text: 'text-emerald-300',
		border: 'border-emerald-500/25',
		bg: 'bg-emerald-500/10',
		glow: 'shadow-[0_0_12px_rgba(52,211,153,0.15)]',
	},
	bearish: {
		dot: 'bg-red-400',
		text: 'text-red-300',
		border: 'border-red-500/25',
		bg: 'bg-red-500/10',
		glow: 'shadow-[0_0_12px_rgba(248,113,113,0.15)]',
	},
	crash: {
		dot: 'bg-orange-400',
		text: 'text-orange-300',
		border: 'border-orange-500/25',
		bg: 'bg-orange-500/10',
		glow: 'shadow-[0_0_12px_rgba(251,146,60,0.15)]',
	},
	very_bearish_recovering: {
		dot: 'bg-amber-400',
		text: 'text-amber-300',
		border: 'border-amber-500/25',
		bg: 'bg-amber-500/10',
		glow: 'shadow-[0_0_12px_rgba(251,191,36,0.15)]',
	},
	very_bearish_no_recovery: {
		dot: 'bg-rose-400',
		text: 'text-rose-300',
		border: 'border-rose-500/25',
		bg: 'bg-rose-500/10',
		glow: 'shadow-[0_0_12px_rgba(251,113,133,0.15)]',
	},
	unknown: {
		dot: 'bg-white/40',
		text: 'text-white/40',
		border: 'border-white/10',
		bg: 'bg-white/5',
		glow: '',
	},
};

export const REGIME_FALLBACK_STYLE: RegimeBadgeStyle = regimeColors.unknown;
