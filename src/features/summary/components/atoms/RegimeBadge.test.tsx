import RegimeBadge from '@/features/summary/components/atoms/RegimeBadge';
import type { Regime } from '@/shared/constants/regime';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

describe('<RegimeBadge />', () => {
	it('renders the regime label', () => {
		render(<RegimeBadge regime='bullish' />);

		expect(screen.getByText('bullish')).toBeInTheDocument();
	});

	it('applies the correct colors for a "bullish" regime', () => {
		const { container } = render(<RegimeBadge regime='bullish' />);

		expect(container.firstChild).toHaveClass('bg-emerald-500/10', 'border-emerald-500/25');
		expect(screen.getByText('bullish')).toHaveClass('text-emerald-300');
	});

	it('applies different colors for a "bearish" regime', () => {
		const { container } = render(<RegimeBadge regime='bearish' />);

		expect(container.firstChild).toHaveClass('bg-red-500/10', 'border-red-500/25');
		expect(screen.getByText('bearish')).toHaveClass('text-red-300');
	});

	it('renders both a ping and a static dot with the regime color', () => {
		render(<RegimeBadge regime='bullish' />);

		expect(screen.getByTestId('regime-ping')).toHaveClass('bg-emerald-400');
		expect(screen.getByTestId('regime-dot')).toHaveClass('bg-emerald-400');
		expect(screen.getByTestId('regime-badge')).toHaveClass('text-emerald-300');
	});

	it('renders a readable label for very_bearish_recovering', () => {
		render(<RegimeBadge regime='very_bearish_recovering' />);

		expect(screen.getByText('very bearish')).toBeInTheDocument();
	});

	it('applies crash colors for a "crash" regime', () => {
		const { container } = render(<RegimeBadge regime='crash' />);

		expect(container.firstChild).toHaveClass('bg-orange-500/10', 'border-orange-500/25');
		expect(screen.getByText('crash')).toHaveClass('text-orange-300');
	});

	it('does not crash when given a regime not present in regimeColors', () => {
		expect(() => render(<RegimeBadge regime={'sideways' as Regime} />)).not.toThrow();
	});

	it('falls back to a neutral style for an unmapped regime', () => {
		const { container } = render(<RegimeBadge regime={'sideways' as Regime} />);

		expect(container.firstChild).toHaveClass('bg-white/5', 'border-white/10');
		expect(screen.getByText('sideways')).toHaveClass('text-white/40');
	});

	it('still renders the (unmapped) regime label as text', () => {
		render(<RegimeBadge regime={'sideways' as Regime} />);

		expect(screen.getByText('sideways')).toBeInTheDocument();
	});
});
