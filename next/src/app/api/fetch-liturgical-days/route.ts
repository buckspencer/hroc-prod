import { NextRequest, NextResponse } from 'next/server';
import he from 'he';

const BASE = 'https://www.antiochian.org';
const CLIENT_ID = process.env.ANTIOCHIAN_CLIENT_ID || 'antiochian_api';
const CLIENT_SECRET =
	process.env.ANTIOCHIAN_CLIENT_SECRET || 'TAxhx@9tH(l^MgQ9FWE8}T@NWUT9U)';

const headers = new Headers();
headers.set('Access-Control-Allow-Origin', '*');
headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
headers.set('Access-Control-Allow-Headers', 'Content-Type');

let tokenCache: { token: string; expires: number } | null = null;
let datesCache: { map: Map<string, number>; dates: string[]; fetched: number } | null =
	null;

async function getToken(): Promise<string> {
	if (tokenCache && tokenCache.expires > Date.now() + 60_000) return tokenCache.token;

	const body = new URLSearchParams({
		client_id: CLIENT_ID,
		client_secret: CLIENT_SECRET,
		grant_type: 'client_credentials',
	});

	const res = await fetch(`${BASE}/connect/token`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
		body,
		cache: 'no-store',
	});
	if (!res.ok) throw new Error('Failed to authenticate with Antiochian API');

	const data = await res.json();
	tokenCache = {
		token: data.access_token,
		expires: Date.now() + (data.expires_in || 3600) * 1000,
	};
	return tokenCache.token;
}

async function authedGet(path: string) {
	const token = await getToken();
	const res = await fetch(`${BASE}${path}`, {
		headers: {
			Authorization: `Bearer ${token}`,
			Accept: 'application/json',
		},
		cache: 'no-store',
	});
	if (!res.ok) throw new Error(`Antiochian API ${path} returned ${res.status}`);
	return res.json();
}

async function getDates() {
	if (datesCache && Date.now() - datesCache.fetched < 12 * 3600 * 1000) {
		return datesCache;
	}

	const rows: { year: number; month: number; day: number; itemId: number }[] =
		await authedGet('/api/antiochian/LiturgicalDays/CalendarDates');

	const map = new Map<string, number>();
	for (const row of rows) {
		const key = `${row.year}-${String(row.month).padStart(2, '0')}-${String(row.day).padStart(2, '0')}`;
		map.set(key, row.itemId);
	}
	const dates = Array.from(map.keys()).sort();

	datesCache = { map, dates, fetched: Date.now() };
	return datesCache;
}

export async function GET(req: NextRequest) {
	try {
		const { map, dates } = await getDates();

		const requested = req.nextUrl.searchParams.get('date') || '';
		const date = /^\d{4}-\d{2}-\d{2}$/.test(requested)
			? requested
			: new Date().toISOString().slice(0, 10);

		const itemId = map.get(date);
		if (!itemId) {
			return NextResponse.json(
				{ error: `No liturgical day for ${date}` },
				{ status: 404, headers }
			);
		}

		const result = await authedGet(`/api/antiochian/LiturgicalDay/${itemId}`);
		const day = result.liturgicalDay;

		const readings = [];
		for (let i = 1; i <= 10; i++) {
			const title = day[`reading${i}Title`];
			const fullText = day[`reading${i}FullText`];
			if (title && fullText) {
				readings.push({
					title: he.decode(title),
					fullText: he.decode(fullText),
				});
			} else {
				break;
			}
		}

		const index = dates.indexOf(date);
		const payload = {
			title: he.decode(day.calendarDateLong || date),
			date,
			link: `${BASE}/liturgicday`,
			dailyIcon: day.dailyIcon || '',
			feastDayTitle: he.decode(day.feastDayTitle || ''),
			fastDesignation: he.decode(day.fastDesignation || ''),
			feastDayDescription: he.decode(day.feastDayDescription || ''),
			readings,
			prevDate: index > 0 ? dates[index - 1] : null,
			nextDate: index >= 0 && index < dates.length - 1 ? dates[index + 1] : null,
		};

		return NextResponse.json(payload, { headers });
	} catch (error) {
		const message = error instanceof Error ? error.message : 'Unknown error';
		return NextResponse.json({ error: message }, { status: 500, headers });
	}
}

export function OPTIONS() {
	return new Response(null, { status: 204, headers });
}
