import { NextResponse } from 'next/server';
import { readPublicJson } from '@/utils/public-data';
import { SqlCatalog } from '@/types';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const company = (searchParams.get('company') || '').toLowerCase().trim().slice(0, 100);
    const query = (searchParams.get('q') || '').toLowerCase().trim().slice(0, 100);
    const difficulty = (searchParams.get('difficulty') || '').toUpperCase().trim();

    const catalog = await readPublicJson<SqlCatalog>('data/sql-problems.json');
    if (!catalog) {
      return NextResponse.json({ error: 'SQL catalog not found' }, { status: 404 });
    }
    let problems = catalog.problems;

    if (company) {
      problems = problems.filter((problem) =>
        problem.companies.some((problemCompany) =>
          problemCompany.slug === company || problemCompany.name.toLowerCase().includes(company)
        )
      );
    }

    if (query) {
      problems = problems.filter((problem) =>
        problem.title.toLowerCase().includes(query) ||
        problem.slug.toLowerCase().includes(query) ||
        (problem.id && problem.id.includes(query)) ||
        problem.topics.some((topic) => topic.toLowerCase().includes(query))
      );
    }

    if (difficulty && ['EASY', 'MEDIUM', 'HARD'].includes(difficulty)) {
      problems = problems.filter((problem) => problem.difficulty === difficulty);
    }

    return NextResponse.json(
      {
        totalSqlProblems: problems.length,
        lastUpdated: catalog.lastUpdated,
        problems,
      },
      { headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' } }
    );
  } catch (error) {
    console.error('Failed to retrieve SQL problems:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve SQL problems' },
      { status: 500 }
    );
  }
}
