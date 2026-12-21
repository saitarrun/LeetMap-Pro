import fs from 'fs';
import path from 'path';

/**
 * Read a JSON file from `public/` in a host-agnostic way.
 *
 * - On Cloudflare Workers there is no filesystem, so `fs.readFileSync`
 *   against `public/data/...` fails. The files are deployed as Workers
 *   Static Assets instead, so read them through the ASSETS binding.
 * - On Vercel / local Node the filesystem path works and is used as before.
 *
 * Parsed results are cached in module scope: the dataset only changes on
 * deploy (daily data-sync commit), so re-reading/re-parsing multi-MB JSON
 * on every API request is wasted CPU on any host.
 */

type AssetsBinding = {
  fetch: (input: string) => Promise<Response>;
};

const cache = new Map<string, Promise<unknown>>();

async function readViaAssetsBinding(relativePath: string): Promise<unknown | null> {
  try {
    const { getCloudflareContext } = await import('@opennextjs/cloudflare');
    const env = getCloudflareContext().env as { ASSETS?: AssetsBinding };
    if (!env.ASSETS) return null;
    // Host is ignored by the Static Assets binding; only the path matters.
    const response = await env.ASSETS.fetch(`https://assets.invalid/${relativePath}`);
    if (!response.ok) return null;
    return (await response.json()) as unknown;
  } catch {
    // Not running on Cloudflare (Vercel/local) — fall through to fs.
    return null;
  }
}

function readViaFilesystem(relativePath: string): unknown | null {
  const filePath = path.join(process.cwd(), 'public', relativePath);
  if (!fs.existsSync(filePath)) return null;
  return JSON.parse(fs.readFileSync(filePath, 'utf8')) as unknown;
}

/**
 * @param relativePath path under `public/`, e.g. `data/companies.json`
 * @returns parsed JSON, or null when the file does not exist
 */
export function readPublicJson<T>(relativePath: string): Promise<T | null> {
  if (relativePath.includes('..')) return Promise.resolve(null);

  let pending = cache.get(relativePath);
  if (!pending) {
    pending = (async () => {
      const fromAssets = await readViaAssetsBinding(relativePath);
      if (fromAssets !== null) return fromAssets;
      return readViaFilesystem(relativePath);
    })();
    // Do not cache failures/misses: a later deploy in the same isolate
    // lifetime is impossible, but a transient assets error should retry.
    pending.then(
      (value) => {
        if (value === null) cache.delete(relativePath);
      },
      () => cache.delete(relativePath)
    );
    cache.set(relativePath, pending);
  }
  return pending as Promise<T | null>;
}
