import { BOT_START_TIME_NY, RUN_END, RUN_START } from '@/shared/constants/bot';
import { DateTime } from 'luxon';

export function getNYTime() {
	const now = DateTime.now().setZone('America/New_York');

	return {
		hours: now.hour,
		minutes: now.minute,
		todayNY: now.toFormat('yyyy-MM-dd'),
	};
}

export function isInRunWindow(hours: number, minutes: number): boolean {
	const totalMinutes = hours * 60 + minutes;
	return (
		totalMinutes >= RUN_START.hours * 60 + RUN_START.minutes &&
		totalMinutes <= RUN_END.hours * 60 + RUN_END.minutes
	);
}

export function formatAsBerlinTime(iso: string): string {
	const dt = DateTime.fromISO(iso, { setZone: true });

	if (!dt.isValid) return '—';

	return dt.setZone('Europe/Berlin').toFormat('HH:mm');
}

export function getBotRunTimeDE() {
	return DateTime.fromObject(BOT_START_TIME_NY, { zone: 'America/New_York' })
		.setZone('Europe/Berlin')
		.toFormat('HH:mm');
}

export function formatNextOpen(iso: string): string {
	const dt = DateTime.fromISO(iso, { setZone: true });

	if (!dt.isValid) return '—';

	const berlin = dt.setZone('Europe/Berlin');

	return `opens ${berlin.toFormat('ccc').toLowerCase()} ${berlin.toFormat('HH:mm')}`;
}

export function getBotRunWeekday(reference: DateTime = DateTime.now()): string {
	const runNY = reference.setZone('America/New_York').set({
		hour: BOT_START_TIME_NY.hour,
		minute: BOT_START_TIME_NY.minute,
		second: 0,
		millisecond: 0,
	});
	return runNY.setZone('Europe/Berlin').toFormat('ccc').toLowerCase();
}

/**
 * Next scheduled bot run. The cron fires Mon–Fri at 20:00 New York, which is
 * 02:00 the following calendar day in Berlin.
 */
export function getNextBotRun(reference: DateTime = DateTime.now()): DateTime {
	const nowNY = reference.setZone('America/New_York');
	let runNY = nowNY.set({
		hour: BOT_START_TIME_NY.hour,
		minute: BOT_START_TIME_NY.minute,
		second: 0,
		millisecond: 0,
	});

	if (runNY <= nowNY) runNY = runNY.plus({ days: 1 });

	while (runNY.weekday > 5) runNY = runNY.plus({ days: 1 });

	return runNY;
}

export function formatNextBotRun(reference: DateTime = DateTime.now()): string {
	const runBerlin = getNextBotRun(reference).setZone('Europe/Berlin');
	return `${runBerlin.toFormat('ccc').toLowerCase()} ${runBerlin.toFormat('HH:mm')}`;
}

/** True when the next scheduled run still falls on the current Berlin calendar day. */
export function runsOnBerlinDay(reference: DateTime = DateTime.now()): boolean {
	const nowBerlin = reference.setZone('Europe/Berlin');
	return getNextBotRun(reference).setZone('Europe/Berlin').hasSame(nowBerlin, 'day');
}

export function getRunWeekdayFromISO(iso: string): string {
	const dt = DateTime.fromISO(iso, { setZone: true });
	if (!dt.isValid) return '—';

	const runOnThatNYDay = dt.setZone('America/New_York').set({
		hour: BOT_START_TIME_NY.hour,
		minute: BOT_START_TIME_NY.minute,
		second: 0,
		millisecond: 0,
	});

	return runOnThatNYDay.setZone('Europe/Berlin').toFormat('ccc').toLowerCase();
}

export function getWeekdayFromISO(iso: string): string {
	const dt = DateTime.fromISO(iso, { setZone: true });

	if (!dt.isValid) return '—';

	return dt.setZone('Europe/Berlin').toFormat('ccc').toLowerCase();
}

export function nextBusinessDay(date: DateTime): DateTime {
	if (date.weekday === 6) return date.plus({ days: 2 });
	if (date.weekday === 7) return date.plus({ days: 1 });
	return date;
}
