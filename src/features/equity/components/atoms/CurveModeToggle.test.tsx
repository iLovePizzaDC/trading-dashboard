import CurveModeToggle from '@/features/equity/components/atoms/CurveModeToggle';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

describe('<CurveModeToggle />', () => {
	it('renders both mode labels', () => {
		render(<CurveModeToggle curveMode='zoom' setCurveMode={vi.fn()} />);

		expect(screen.getByRole('button', { name: 'zoom' })).toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'period' })).toBeInTheDocument();
	});

	it('marks the active mode with aria-pressed', () => {
		render(<CurveModeToggle curveMode='period' setCurveMode={vi.fn()} />);

		expect(screen.getByRole('button', { name: 'zoom' })).toHaveAttribute('aria-pressed', 'false');
		expect(screen.getByRole('button', { name: 'period' })).toHaveAttribute('aria-pressed', 'true');
	});

	it('calls setCurveMode with the clicked mode', async () => {
		const user = userEvent.setup();
		const setCurveMode = vi.fn();

		render(<CurveModeToggle curveMode='zoom' setCurveMode={setCurveMode} />);

		await user.click(screen.getByRole('button', { name: 'period' }));

		expect(setCurveMode).toHaveBeenCalledWith('period');
	});
});
