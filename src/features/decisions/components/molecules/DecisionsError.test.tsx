import DecisionsError from '@/features/decisions/components/molecules/DecisionsError';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

describe('<DecisionsError />', () => {
	it('renders the error title and message for the decisions card', () => {
		render(<DecisionsError />);

		expect(screen.getByText('last entry check')).toBeInTheDocument();
		expect(screen.getByText('Could not load decisions')).toBeInTheDocument();
		expect(screen.getByText('Check if data is available or try again later.')).toBeInTheDocument();
	});

	it('renders the entry checks title as a disabled placeholder', () => {
		render(<DecisionsError />);

		expect(screen.getByText('entry checks')).toBeInTheDocument();
	});

	it('renders two em-dash placeholders for the missing dates', () => {
		render(<DecisionsError />);

		expect(screen.getAllByText('—')).toHaveLength(2);
	});

	it('renders 4 skeleton rows in the entry checks placeholder', () => {
		render(<DecisionsError />);

		expect(screen.getAllByTestId(/skeleton-rows-*/)).toHaveLength(4);
	});

	it('renders 3 skeleton bars in each skeleton row', () => {
		render(<DecisionsError />);

		screen.getAllByTestId(/skeleton-rows-*/).forEach((_, i) => {
			expect(screen.getAllByTestId(`skeleton-bar-${i}`)).toHaveLength(3);
		});
	});

	it('applies reduced opacity to the entry checks placeholder to signal it is disabled', () => {
		render(<DecisionsError />);

		const historyPlaceholder = screen.getByText('entry checks').closest('.opacity-40');
		expect(historyPlaceholder).toBeInTheDocument();
	});

	it('styles the last entry check card with a red/error border', () => {
		render(<DecisionsError />);

		const errorCard = screen.getByText('Could not load decisions').closest('.border-red-500\\/30');
		expect(errorCard).toBeInTheDocument();
	});
});
