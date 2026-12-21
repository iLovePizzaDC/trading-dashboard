import HeroCards from '@/features/summary/components/molecules/HeroCards';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/features/summary/components/atoms/MetricItem', () => ({
	default: ({ label, value, sub, positive, featured, large }: any) => (
		<div
			data-testid='metric-item'
			data-label={label}
			data-value={value}
			data-sub={sub}
			data-positive={String(positive)}
			data-featured={String(featured)}
			data-large={String(large)}
		/>
	),
}));

vi.mock('@/features/summary/components/atoms/RegimeBadge', () => ({
	default: ({ regime }: any) => <div data-testid='regime-badge' data-regime={regime} />,
}));

vi.mock('@/shared/utils/currency', () => ({
	usd: vi.fn((n: number) => `$${n}`),
	isPos: vi.fn((n: number) => n >= 0),
}));

describe('<HeroCards />', () => {
	it('renders the portfolio value MetricItem with the correct label and value', () => {
		render(<HeroCards portfolioValue={10000} profit={500} regime='bullish' />);

		const metric = screen.getByTestId('metric-item');
		expect(metric).toHaveAttribute('data-label', 'portfolio value');
		expect(metric).toHaveAttribute('data-value', '$10000');
	});

	it('shows a "+" prefix in the sub text when profit is positive', () => {
		render(<HeroCards portfolioValue={10000} profit={500} regime='bullish' />);

		expect(screen.getByTestId('metric-item')).toHaveAttribute('data-sub', '+$500 profit');
	});

	it('does not show a "+" prefix in the sub text when profit is negative', () => {
		render(<HeroCards portfolioValue={10000} profit={-500} regime='bullish' />);

		expect(screen.getByTestId('metric-item')).toHaveAttribute('data-sub', '$-500 profit');
	});

	it('shows a "+" prefix when profit is exactly 0', () => {
		render(<HeroCards portfolioValue={10000} profit={0} regime='bullish' />);

		expect(screen.getByTestId('metric-item')).toHaveAttribute('data-sub', '+$0 profit');
	});

	it('passes positive=true to MetricItem when profit is non-negative', () => {
		render(<HeroCards portfolioValue={10000} profit={100} regime='bullish' />);

		expect(screen.getByTestId('metric-item')).toHaveAttribute('data-positive', 'true');
	});

	it('passes positive=false to MetricItem when profit is negative', () => {
		render(<HeroCards portfolioValue={10000} profit={-100} regime='bullish' />);

		expect(screen.getByTestId('metric-item')).toHaveAttribute('data-positive', 'false');
	});

	it('marks the MetricItem as featured and large', () => {
		render(<HeroCards portfolioValue={10000} profit={100} regime='bullish' />);

		const metric = screen.getByTestId('metric-item');
		expect(metric).toHaveAttribute('data-featured', 'true');
		expect(metric).toHaveAttribute('data-large', 'true');
	});

	it('renders the RegimeBadge with the given regime', () => {
		render(<HeroCards portfolioValue={10000} profit={100} regime='bearish' />);

		expect(screen.getByTestId('regime-badge')).toHaveAttribute('data-regime', 'bearish');
	});

	it('shows the fallback subtitle when regime is "bullish" and no log entry is given', () => {
		render(<HeroCards portfolioValue={10000} profit={100} regime='bullish' />);

		expect(screen.getByText('wider ATR stops')).toBeInTheDocument();
	});

	it('shows the fallback subtitle when regime is "bearish" and no log entry is given', () => {
		render(<HeroCards portfolioValue={10000} profit={100} regime='bearish' />);

		expect(screen.getByText('tighter ATR stops')).toBeInTheDocument();
	});

	it('shows size and ATR from the latest regime log entry', () => {
		render(
			<HeroCards
				portfolioValue={10000}
				profit={100}
				regime='crash'
				regimeEntry={{
					date: '2026-09-09',
					regime: 'crash',
					regime_factor: '0.5',
					atr_multiplier: '3.0',
					spy_close: '500.00',
				}}
			/>,
		);

		expect(screen.getByText('50% size · ATR 3.0')).toBeInTheDocument();
	});
});
