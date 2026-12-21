import { NextResponse } from 'next/server';
import { readPublicJson } from '@/utils/public-data';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const safeSlug = slug.toLowerCase();
    if (!/^[a-z0-9-]{1,100}$/.test(safeSlug)) {
      return NextResponse.json({ error: 'Invalid company slug' }, { status: 400 });
    }
    const companyData = await readPublicJson(`data/companies/${safeSlug}.json`);
    if (!companyData) {
      return NextResponse.json({ error: 'Company not found' }, { status: 404 });
    }
    return NextResponse.json(companyData, {
      headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' },
    });
  } catch (error) {
    console.error('Failed to retrieve company data:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve company data' },
      { status: 500 }
    );
  }
}
