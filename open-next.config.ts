import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// Card-free variant: prerendered pages are served from Workers static
// assets, so no R2 bucket (and no payment method to enable R2) is needed.
// Trade-off: no ISR revalidation between deploys — pages refresh on the
// daily data deploy instead, which is how this site's data updates anyway.
// The app never calls revalidateTag/revalidatePath, so no tag cache is needed.
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
});
