import { getStatusCard, getTradingDayProgress } from '@/features/header/utils/status-card';
import {
	formatNextBotRun,
	getBotRunTimeDE,
	getNextBotRun,
} from '@/features/header/utils/time-helper';
import { DateTime, Settings } from 'luxon';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/header/utils/time-helper', () => ({
	getBotRunTimeDE: vi.fn(),
	formatNextBotRun: vi.fn(),
	getNextBotRun: vi.fn(),
}));

describe('getStatusCard', () => {
	const berlinMonday = DateTime.fromObject(
		{ year: 2026, month: 7, day: 6, hour: 16, minute: 0 },
		{ zone: 'Europe/Berlin' },
	);

	beforeEach(() => {
		Settings.now = () => berlinMonday.toMillis();

		vi.mocked(getBotRunTimeDE).mockReturnValue('02:00');
		vi.mocked(formatNextBotRun).mockReturnValue('tue 02:00');
		vi.mocked(getNextBotRun).mockReturnValue(
			DateTime.fromObject(
				{ year: 2026, month: 7, day: 7, hour: 2, minute: 0 },
				{ zone: 'Europe/Berlin' },
			),
		);
	});

	afterEach(() => {
		Settings.now = () => Date.now();
		vi.resetAllMocks();
	});

	it('returns the running state when isRunning is true', () => {
		const result = getStatusCard(true, false);

		expect(result).toEqual({
			value: 'running now',
			sub: 'started at 02:00',
			progress: 100,
			color: 'green',
		});
	});

	it('prioritizes isRunning over ranToday', () => {
		const result = getStatusCard(true, true);

		expect(result.value).toBe('running now');
	});

	it('returns the "done" state when ranToday is true and not currently running', () => {
		const result = getStatusCard(false, true);

		expect(result).toEqual({
			value: 'mon — done',
			sub: 'ran at 02:00',
			progress: 100,
			color: 'green',
		});
	});

	it('shows resting on a Berlin day when the next run is tomorrow', () => {
		const result = getStatusCard(false, false);

		expect(result).toEqual({
			value: 'mon — resting',
			sub: 'resumes tue 02:00',
			progress: 100,
			color: 'amber',
		});
	});

	it('shows active when the next run is still later on the same Berlin day', () => {
		vi.mocked(getNextBotRun).mockReturnValue(
			DateTime.fromObject(
				{ year: 2026, month: 7, day: 6, hour: 18, minute: 0 },
				{ zone: 'Europe/Berlin' },
			),
		);
		vi.mocked(formatNextBotRun).mockReturnValue('mon 02:00');

		const result = getStatusCard(false, false);

		expect(result.value).toBe('mon — active');
		expect(result.sub).toBe('runs mon 02:00');
		expect(result.color).toBe('green');
	});

	it('uses the current Berlin weekday as the card label', () => {
		const result = getStatusCard(false, true);

		expect(result.value).toBe('mon — done');
	});
});

describe('getTradingDayProgress', () => {
	function setNYTime(hour: number, minute: number) {
		const ny = DateTime.fromObject(
			{ year: 2026, month: 7, day: 6, hour, minute },
			{ zone: 'America/New_York' },
		);
		Settings.now = () => ny.toMillis();
	}

	afterEach(() => {
		Settings.now = () => Date.now();
	});

	it('returns 0 exactly at market open (9:30 NY time)', () => {
		setNYTime(9, 30);

		expect(getTradingDayProgress()).toBe(0);
	});

	it('returns 100 exactly at market close (16:00 NY time)', () => {
		setNYTime(16, 0);

		expect(getTradingDayProgress()).toBe(100);
	});

	it('returns 0 (clamped) before market open', () => {
		setNYTime(8, 0);

		expect(getTradingDayProgress()).toBe(0);
	});

	it('returns 100 (clamped) after market close', () => {
		setNYTime(18, 0);

		expect(getTradingDayProgress()).toBe(100);
	});

	it('returns approximately 50 at the midpoint of the trading day', () => {
		setNYTime(12, 45);

		expect(getTradingDayProgress()).toBe(50);
	});

	it('returns a value strictly between 0 and 100 during trading hours', () => {
		setNYTime(11, 0);

		const result = getTradingDayProgress();

		expect(result).toBeGreaterThan(0);
		expect(result).toBeLessThan(100);
	});

	it('rounds to the nearest whole number', () => {
		setNYTime(10, 0);

		const result = getTradingDayProgress();

		expect(Number.isInteger(result)).toBe(true);
	});
});
