import { DECISION_REASON_LABEL } from '@/features/decisions/consts/decisions';
import type { Candidate } from '@/shared/types/decisions';

export function decisionStatusLabel(candidate: Candidate): string {
	if (candidate.bought) return 'bought';
	if (candidate.held || candidate.rejected_reason === 'already_held') return 'held';
	if (candidate.selected) return 'selected';
	if (!candidate.rejected_reason) return '—';

	const label = DECISION_REASON_LABEL[candidate.rejected_reason] ?? candidate.rejected_reason;
	if (candidate.rejected_reason === 'correlated' && candidate.correlated_with) {
		return `${label} · ${candidate.correlated_with}`;
	}

	return label;
}
