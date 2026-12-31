export type FillStatus = 'filled' | 'canceled' | 'expired' | 'rejected';

export type Trade = {
	date: string;
	symbol: string;
	action: 'buy' | 'sell';
	shares: number;
	price: number;
	stop_price?: number;
	pnl?: number;
	reason?: string;
	order_id?: string;
	pending_fill?: boolean;
	fill_status?: FillStatus;
	entry_price?: number;
};
