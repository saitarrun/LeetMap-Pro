import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const defaultDir = fileURLToPath(new URL('../public/data/', import.meta.url));
const directory = process.argv[2] ?? defaultDir;
const files = [
  'companies.json',
  'daily-challenge.json',
  'dsa-problems-index.json',
  'leetcode-problem-ids.json',
  'pattern-problem-slugs.json',
  'patterns.json',
  'sql-companies.json',
  'sql-problems.json',
  'sync-status.json',
];
const companyFloors = new Map([
  ['companies.json', 660],
  ['sql-companies.json', 73],
]);

const errors = [];
const counts = [];
for (const name of files) {
  try {
    const entries = JSON.parse(await readFile(resolve(directory, name), 'utf8'));
    if (!entries || typeof entries !== 'object' || Object.keys(entries).length === 0) {
      throw new Error('expected a non-empty JSON array or object');
    }
    const floor = companyFloors.get(name);
    if (floor === undefined) continue;
    if (!Array.isArray(entries)) throw new Error('expected a company array');

    const slugs = new Set();
    for (const [index, entry] of entries.entries()) {
      const slug = entry?.slug;
      if (typeof slug !== 'string' || !slug.trim()) {
        throw new Error(`missing company slug at row ${index + 1}`);
      }
      if (slugs.has(slug)) throw new Error(`duplicate company slug "${slug}"`);
      slugs.add(slug);
    }
    if (slugs.size < floor) throw new Error(`found ${slugs.size} companies; expected at least ${floor}`);
    counts.push(`${name}: ${slugs.size}`);
  } catch (error) {
    errors.push(`${name}: ${error.message}`);
  }
}

if (errors.length) {
  console.error(`Data validation failed (${errors.length} of ${files.length} files):\n${errors.join('\n')}`);
  process.exitCode = 1;
} else {
  console.log(`Data validation passed (${files.length} files; ${counts.join('; ')}).`);
}
