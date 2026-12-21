export type Candidate = {
	symbol: string;
	momentum: number | null;
	passes_trend: boolean;
	selected: boolean;
	rejected_reason: string | null;
	bought?: boolean;
	held?: boolean;
	correlated_with?: string;
};

export type DecisionEntry = {
	date: string;
	candidates: Candidate[];
};
