import { sites } from '@openai/sites-vite-plugin';
import tailwindcss from '@tailwindcss/postcss';
import vinext from 'vinext';
import { defineConfig } from 'vite';
import hostingConfig from './.openai/hosting.json' with { type: 'json' };

const SITE_CREATOR_PLACEHOLDER_DATABASE_ID =
  '00000000-0000-4000-8000-000000000000';

const { d1, r2 } = hostingConfig;

// macOS Seatbelt blocks FSEvents, so Codex previews need polling for HMR.
const isCodexSeatbeltSandbox = process.env.CODEX_SANDBOX === 'seatbelt';

export default defineConfig(async () => {
  // Keep Wrangler and Miniflare state project-local. These are non-secret tool
  // settings; application environment belongs in ignored `.env*` files.
  process.env.WRANGLER_WRITE_LOGS ??= 'false';
  process.env.WRANGLER_LOG_PATH ??= '.wrangler/logs';
  process.env.MINIFLARE_REGISTRY_PATH ??= '.wrangler/registry';

  // Wrangler snapshots its log path while the Cloudflare plugin is imported.
  const { cloudflare } = await import('@cloudflare/vite-plugin');

  return {
    css: { postcss: { plugins: [tailwindcss()] } },
    server: isCodexSeatbeltSandbox
      ? { watch: { useFsEvents: false, usePolling: true } }
      : undefined,
    plugins: [
      vinext(),
      sites(),
      cloudflare({
        viteEnvironment: { name: 'rsc', childEnvironments: ['ssr'] },
        // @cloudflare/vite-plugin v2 requires a config callback that returns a
        // CloudflareConfig with a nested `worker` entry (camelCase fields).
        config: (loadedConfig) => ({
          ...loadedConfig,
          worker: {
            ...loadedConfig.worker,
            entrypoint: 'vinext/server/fetch-handler',
            compatibilityFlags: [
              ...new Set([
                ...(loadedConfig.worker.compatibilityFlags ?? []),
                'nodejs_compat',
              ]),
            ],
            ...(d1
              ? {
                  d1Databases: [
                    {
                      binding: d1,
                      databaseName: 'site-creator-d1',
                      databaseId: SITE_CREATOR_PLACEHOLDER_DATABASE_ID,
                    },
                  ],
                }
              : {}),
            ...(r2
              ? {
                  r2Buckets: [
                    {
                      binding: r2,
                      bucketName: 'site-creator-r2',
                    },
                  ],
                }
              : {}),
          },
        }),
      }),
    ],
  };
});
