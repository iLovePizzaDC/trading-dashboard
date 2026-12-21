import { decisionStatusLabel } from '@/features/decisions/utils/decision-status';
import type { Candidate } from '@/shared/types/decisions';
import { describe, expect, it } from 'vitest';

function buildCandidate(overrides: Partial<Candidate> = {}): Candidate {
	return {
		symbol: 'XLK',
		momentum: 0.15,
		passes_trend: true,
		selected: false,
		rejected_reason: null,
		bought: false,
		held: false,
		...overrides,
	};
}

describe('decisionStatusLabel', () => {
	it('prefers bought over other selected states', () => {
		expect(decisionStatusLabel(buildCandidate({ selected: true, bought: true, held: true }))).toBe(
			'bought',
		);
	});

	it('labels already held positions as held', () => {
		expect(
			decisionStatusLabel(
				buildCandidate({ selected: true, held: true, rejected_reason: 'already_held' }),
			),
		).toBe('held');
	});

	it('labels selected new entries as selected', () => {
		expect(decisionStatusLabel(buildCandidate({ selected: true }))).toBe('selected');
	});

	it('maps reentry_cooldown to cooldown', () => {
		expect(decisionStatusLabel(buildCandidate({ rejected_reason: 'reentry_cooldown' }))).toBe(
			'cooldown',
		);
	});

	it('appends the correlated peer when present', () => {
		expect(
			decisionStatusLabel(
				buildCandidate({ rejected_reason: 'correlated', correlated_with: 'QQQ' }),
			),
		).toBe('correlated · QQQ');
	});
});
