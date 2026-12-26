import StrategyCard from '@/features/summary/components/molecules/StrategyCard';
import type { RegimeEntry } from '@/shared/types/regime';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/shared/components/atoms/Card', () => ({
	default: ({
		title,
		badge,
		children,
	}: {
		title: string;
		badge?: React.ReactNode;
		children: React.ReactNode;
	}) => (
		<div data-testid='card'>
			<p data-testid='card-title'>{title}</p>
			<div data-testid='card-badge'>{badge}</div>
			<div>{children}</div>
		</div>
	),
}));

const entry: RegimeEntry = {
	date: '2026-09-09',
	regime: 'bullish',
	regime_factor: '1.0',
	atr_multiplier: '5.5',
	spy_close: '762.48',
};

describe('<StrategyCard />', () => {
	it('renders the live strategy rules', () => {
		render(<StrategyCard regimeEntry={entry} />);

		expect(screen.getByTestId('card-title')).toHaveTextContent('strategy');
		expect(screen.getByText('daily')).toBeInTheDocument();
		expect(screen.getByText('ATR 5.5')).toBeInTheDocument();
		expect(screen.getByText('every 30d')).toBeInTheDocument();
		expect(screen.getByText('SMA and momentum')).toBeInTheDocument();
	});
});
