import { fetchOpenStops, fetchRegime, fetchStopHistory } from '@/shared/api/data';
import { afterEach, describe, expect, it, vi } from 'vitest';

function mockResponse({ status, contentType }: { status: number; contentType: string }): Response {
	return {
		ok: status >= 200 && status < 300,
		status,
		headers: { get: (name: string) => (name === 'content-type' ? contentType : null) },
	} as Response;
}

describe('optional backend files', () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('returns an empty stops object when open_stops.json is missing', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn().mockResolvedValue(mockResponse({ status: 404, contentType: 'application/json' })),
		);

		await expect(fetchOpenStops('1')).resolves.toEqual({});
	});

	it('returns an empty history object when stop_history.json is missing', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn().mockResolvedValue(mockResponse({ status: 404, contentType: 'application/json' })),
		);

		await expect(fetchStopHistory('1')).resolves.toEqual({});
	});

	it('returns an empty regime log when regime_log.csv is missing', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn().mockResolvedValue(mockResponse({ status: 404, contentType: 'text/csv' })),
		);

		await expect(fetchRegime('1')).resolves.toEqual([]);
	});

	it('treats a Vite HTML fallback as a missing optional file', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn().mockResolvedValue(mockResponse({ status: 200, contentType: 'text/html' })),
		);

		await expect(fetchOpenStops('1')).resolves.toEqual({});
		await expect(fetchStopHistory('1')).resolves.toEqual({});
		await expect(fetchRegime('1')).resolves.toEqual([]);
	});
});
