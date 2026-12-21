import { NextResponse } from 'next/server';
import { readPublicJson } from '@/utils/public-data';

export async function GET() {
  try {
    const data = await readPublicJson('data/sync-status.json');
    if (data) {
      return NextResponse.json(data, {
        headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' },
      });
    }
    return NextResponse.json(
      {
        status: 'pending',
        message: 'No sync has been executed yet',
      },
      { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' } }
    );
  } catch (error) {
    console.error('Failed to read sync status:', error);
    return NextResponse.json(
      { error: 'Failed to read status' },
      { status: 500 }
    );
  }
}
