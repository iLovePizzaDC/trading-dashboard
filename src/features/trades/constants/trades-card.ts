export const STOP_REASON_LABEL: Record<string, string> = {
	stop_triggered: 'stop hit',
	sma200_break: 'sma200 break',
	momentum_negative: 'momentum drop',
};

export const FILL_STATUS_LABEL = {
	pending: 'pending fill',
	canceled: 'canceled',
	expired: 'expired',
	rejected: 'rejected',
} as const;
