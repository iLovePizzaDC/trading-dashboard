import type { DecisionEntry } from '@/shared/types/decisions';
import type { Deposit } from '@/shared/types/deposits';
import type { EquityPoint } from '@/shared/types/equity';
import type { MarketStatus } from '@/shared/types/market.status';
import type { RegimeEntry } from '@/shared/types/regime';
import type { OpenStops, StopHistory } from '@/shared/types/stops';
import type { Summary } from '@/shared/types/summary';
import type { Trade } from '@/shared/types/trades';
import Papa from 'papaparse';

async function fetchOk(url: string): Promise<Response> {
	const res = await fetch(url);
	if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.status}`);
	return res;
}

async function fetchOptional(url: string): Promise<Response | null> {
	const res = await fetch(url);
	if (res.status === 404) return null;
	if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.status}`);

	// Vite serves index.html for missing public files instead of a 404.
	const contentType = res.headers.get('content-type') ?? '';
	if (contentType.includes('text/html')) return null;

	return res;
}

function parseEquityCsv(text: string): EquityPoint[] {
	const { data } = Papa.parse<string[]>(text, { header: false });
	return data
		.filter((row) => row[0] && row[1])
		.map((row) => ({
			date: row[0],
			equity: parseFloat(row[1]),
			spy: null,
		}))
		.filter((point) => Number.isFinite(point.equity));
}

export async function fetchSummary(version: string): Promise<Summary> {
	const res = await fetchOk(`/data/summary.json?v=${version}`);
	return res.json();
}

export async function fetchDeposits(version: string): Promise<Deposit[]> {
	const res = await fetchOk(`/data/deposits.json?v=${version}`);
	return res.json();
}

export async function fetchBotEquity(version: string): Promise<EquityPoint[]> {
	const res = await fetchOk(`/data/live_equity.csv?v=${version}`);
	return parseEquityCsv(await res.text());
}

export async function fetchSpyEquity(version: string): Promise<EquityPoint[]> {
	const res = await fetchOk(`/data/spy_equity.csv?v=${version}`);
	return parseEquityCsv(await res.text());
}

export async function fetchTrades(version: string): Promise<Trade[]> {
	const res = await fetchOk(`/data/live_trades.json?v=${version}`);
	return res.json();
}

export async function fetchOpenStops(version: string): Promise<OpenStops> {
	const res = await fetchOptional(`/data/open_stops.json?v=${version}`);
	if (!res) return {};
	return res.json();
}

export async function fetchStopHistory(version: string): Promise<StopHistory> {
	const res = await fetchOptional(`/data/stop_history.json?v=${version}`);
	if (!res) return {};
	return res.json();
}

export async function fetchDecisions(version: string): Promise<DecisionEntry[]> {
	const res = await fetchOk(`/data/decisions_log.json?v=${version}`);
	return res.json();
}

export async function fetchRegime(version: string): Promise<RegimeEntry[]> {
	const res = await fetchOptional(`/data/regime_log.csv?v=${version}`);
	if (!res) return [];
	const text = await res.text();
	const { data } = Papa.parse<RegimeEntry>(text, { header: true });
	return data.filter((row) => row.date);
}

export async function fetchLastRebalanceDate(version: string): Promise<string> {
	const res = await fetchOk(`/data/last_rebalance.txt?v=${version}`);
	return await res.text();
}

export async function fetchMarketStatus(version: string): Promise<MarketStatus> {
	const res = await fetchOk(`/data/market_status.json?v=${version}`);
	return await res.json();
}
