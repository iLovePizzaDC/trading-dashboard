import Summary from '@/features/summary/components/organisms/Summary';
import { fetchRegime, fetchSummary } from '@/shared/api/data';
import { useFetch } from '@/shared/hooks/useFetch';
import type { RegimeEntry } from '@/shared/types/regime';
import type { Summary as SummaryType } from '@/shared/types/summary';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/summary/components/molecules/HeroCards', () => ({
	default: ({ portfolioValue, profit, regime, regimeEntry }: any) => (
		<div
			data-testid='hero-cards'
			data-portfolio-value={portfolioValue}
			data-profit={profit}
			data-regime={regime}
			data-regime-factor={regimeEntry?.regime_factor ?? ''}
		/>
	),
}));

vi.mock('@/features/summary/components/molecules/StrategyCard', () => ({
	default: ({ regimeEntry }: any) => (
		<div data-testid='strategy-card' data-atr={regimeEntry?.atr_multiplier ?? ''} />
	),
}));

vi.mock('@/features/summary/components/molecules/SummaryCards', () => ({
	default: ({ summary }: { summary: SummaryType }) => (
		<div data-testid='summary-cards' data-portfolio-value={summary.portfolio_value} />
	),
}));

vi.mock('@/features/summary/components/molecules/SummaryError', () => ({
	default: () => <div data-testid='summary-error' />,
}));

vi.mock('@/features/summary/components/molecules/SummarySkeleton', () => ({
	default: () => <div data-testid='summary-skeleton' />,
}));

vi.mock('@/shared/api/data', () => ({
	fetchSummary: vi.fn(),
	fetchRegime: vi.fn(),
}));

vi.mock('@/shared/hooks/useFetch', () => ({
	useFetch: vi.fn(),
}));

type FetchState<T> = { data: T | null; loading: boolean; error: Error | null };

function buildSummaryData(overrides: Partial<SummaryType> = {}): SummaryType {
	return {
		last_run: '2026-09-09',
		portfolio_value: 11302.63,
		total_return: 4.73,
		cagr: 15.94,
		max_dd: 0.0,
		sharpe: 0.0,
		total_invested: 10782.86,
		profit: 509.58,
		rolling_4w: null,
		spy_4w: -1.26,
		regime: 'bullish',
		total_trades: 1,
		winrate: 0.0,
		avg_win: 0.0,
		avg_loss: -0.06,
		...overrides,
	};
}

function buildRegimeEntry(overrides: Partial<RegimeEntry> = {}): RegimeEntry {
	return {
		date: '2026-09-09',
		regime: 'bullish',
		regime_factor: '1.0',
		atr_multiplier: '5.0',
		spy_close: '762.48',
		...overrides,
	};
}

function mockFetches({
	summary = { data: buildSummaryData(), loading: false, error: null },
	regime = { data: [buildRegimeEntry()], loading: false, error: null },
}: {
	summary?: FetchState<SummaryType>;
	regime?: FetchState<RegimeEntry[]>;
} = {}) {
	vi.mocked(useFetch).mockImplementation((fn: any) => {
		if (fn === fetchSummary) return summary as any;
		if (fn === fetchRegime) return regime as any;
		throw new Error('useFetch called with an unexpected fetch function');
	});
}

describe('<Summary />', () => {
	beforeEach(() => {
		vi.mocked(useFetch).mockReset();
	});

	it('calls useFetch with fetchSummary and fetchRegime', () => {
		mockFetches({
			summary: { data: null, loading: true, error: null },
			regime: { data: null, loading: true, error: null },
		});

		render(<Summary />);

		expect(useFetch).toHaveBeenCalledWith(fetchSummary);
		expect(useFetch).toHaveBeenCalledWith(fetchRegime);
	});

	it('renders the skeleton while loading', () => {
		mockFetches({
			summary: { data: null, loading: true, error: null },
			regime: { data: null, loading: true, error: null },
		});

		render(<Summary />);

		expect(screen.getByTestId('summary-skeleton')).toBeInTheDocument();
		expect(screen.queryByTestId('hero-cards')).not.toBeInTheDocument();
		expect(screen.queryByTestId('strategy-card')).not.toBeInTheDocument();
		expect(screen.queryByTestId('summary-cards')).not.toBeInTheDocument();
		expect(screen.queryByTestId('summary-error')).not.toBeInTheDocument();
	});

	it('renders the skeleton while the regime log is still loading', () => {
		mockFetches({
			regime: { data: null, loading: true, error: null },
		});

		render(<Summary />);

		expect(screen.getByTestId('summary-skeleton')).toBeInTheDocument();
	});

	it('renders the skeleton while loading even if data or error is already present', () => {
		mockFetches({
			summary: {
				data: buildSummaryData(),
				loading: true,
				error: new Error('stale'),
			},
		});

		render(<Summary />);

		expect(screen.getByTestId('summary-skeleton')).toBeInTheDocument();
	});

	it('renders the error state when error is set and loading has finished', () => {
		mockFetches({
			summary: { data: null, loading: false, error: new Error('failed') },
		});

		render(<Summary />);

		expect(screen.getByTestId('summary-error')).toBeInTheDocument();
		expect(screen.queryByTestId('summary-skeleton')).not.toBeInTheDocument();
		expect(screen.queryByTestId('hero-cards')).not.toBeInTheDocument();
	});

	it('renders the error state when data is falsy, even without an explicit error', () => {
		mockFetches({
			summary: { data: null, loading: false, error: null },
		});

		render(<Summary />);

		expect(screen.getByTestId('summary-error')).toBeInTheDocument();
	});

	it('renders HeroCards and SummaryCards with the fetched data on success', () => {
		const data = buildSummaryData({ portfolio_value: 20000, profit: 5000, regime: 'bearish' });
		mockFetches({
			summary: { data, loading: false, error: null },
			regime: {
				data: [
					buildRegimeEntry({ regime: 'bearish', regime_factor: '1.0', atr_multiplier: '3.0' }),
				],
				loading: false,
				error: null,
			},
		});

		render(<Summary />);

		expect(screen.queryByTestId('summary-skeleton')).not.toBeInTheDocument();
		expect(screen.queryByTestId('summary-error')).not.toBeInTheDocument();

		const heroCards = screen.getByTestId('hero-cards');
		expect(heroCards).toHaveAttribute('data-portfolio-value', '20000');
		expect(heroCards).toHaveAttribute('data-profit', '5000');
		expect(heroCards).toHaveAttribute('data-regime', 'bearish');
		expect(heroCards).toHaveAttribute('data-regime-factor', '1.0');

		expect(screen.getByTestId('summary-cards')).toHaveAttribute('data-portfolio-value', '20000');
		expect(screen.getByTestId('strategy-card')).toHaveAttribute('data-atr', '3.0');
	});

	it('still renders when the regime log is missing', () => {
		mockFetches({
			regime: { data: [], loading: false, error: null },
		});

		render(<Summary />);

		expect(screen.getByTestId('hero-cards')).toHaveAttribute('data-regime-factor', '');
	});

	it('passes the entire data object as summary to SummaryCards', () => {
		const data = buildSummaryData({ portfolio_value: 15000 });
		mockFetches({
			summary: { data, loading: false, error: null },
		});

		render(<Summary />);

		expect(screen.getByTestId('summary-cards')).toHaveAttribute('data-portfolio-value', '15000');
	});
});
