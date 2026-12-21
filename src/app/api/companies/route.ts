import { NextResponse } from 'next/server';
import { readPublicJson } from '@/utils/public-data';
import { CompanySummary } from '@/types';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = (searchParams.get('q') || '').toLowerCase().trim().slice(0, 100);
    const requestedLimit = Number.parseInt(searchParams.get('limit') || '0', 10);
    const limit = Number.isFinite(requestedLimit) ? Math.min(Math.max(requestedLimit, 0), 1000) : 0;

    const data = await readPublicJson<CompanySummary[]>('data/companies.json');
    if (!data) {
      return NextResponse.json({ error: 'Companies data not found' }, { status: 404 });
    }

    let companies = data;

    if (query) {
      companies = companies.filter((c) =>
        c.name.toLowerCase().includes(query) ||
        c.slug.toLowerCase().includes(query) ||
        (c.domain && c.domain.toLowerCase().includes(query))
      );
    }

    if (limit > 0) {
      companies = companies.slice(0, limit);
    }

    return NextResponse.json(companies, {
      headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' },
    });
  } catch (error) {
    console.error('Failed to retrieve companies:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve companies' },
      { status: 500 }
    );
  }
}
