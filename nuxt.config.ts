import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const currentDir = dirname(fileURLToPath(import.meta.url))

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  alias: {
    '@vv': '@visualizevalue/vveb3-layer',
  },

  css: ['@vv/assets/styles/index.css', join(currentDir, './styles/index.css')],

  extends: ['@visualizevalue/vveb3-layer'],

  modules: ['@tresjs/nuxt', '@vite-pwa/nuxt'],

  app: {
    head: {
      htmlAttrs: {
        lang: 'en',
      },
      meta: [
        {
          name: 'viewport',
          content:
            'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=0, viewport-fit=cover',
        },
        { name: 'theme-color', content: '#000000' },
        // Priority 11 puts these right after <title>, ahead of the inlined CSS,
        // alongside the share tags in composables/head.ts.
        {
          name: 'twitter:card',
          content: 'summary_large_image',
          tagPriority: 11,
        },
        {
          name: 'twitter:site',
          content: '@opepenedition',
          tagPriority: 11,
        },
      ],
      link: [
        {
          rel: 'icon',
          href: '/favicon.ico',
          sizes: '48x48',
        },
        {
          rel: 'icon',
          href: '/icon.svg',
          sizes: 'any',
          type: 'image/svg+xml',
        },
        {
          rel: 'apple-touch-icon',
          href: '/apple-touch-icon-512x512.png',
        },
      ],
    },
  },

  runtimeConfig: {
    public: {
      domain: 'opepen.art',
      title: 'Opepen',
      description: 'Consensus is temporary',
      blockExplorer: 'https://etherscan.io',
      chainId: 1,
      rpc1: 'https://eth.llamarpc.com',
      rpc2: 'https://ethereum-rpc.publicnode.com',
      rpc3: 'https://eth.drpc.org',
      walletConnectProjectId: '',
      burnedOpepenContract: '0x53787D1Fee8512C6dF258EBdf65903E2EA371222',
      opepenContract: '0x6339e5e072086621540d0362c4e3cea0d643e114',
      opepenApi: '',
      opepenOauthApi: '',
      signatureApi: 'https://api.signature.vv.xyz/v1',
    },
  },

  nitro: {
    // Ship .gz and .br copies of the built JS and CSS and serve them when accepted.
    compressPublicAssets: true,
  },

  /*
   * These pages render the same for every visitor: sign-in state is resolved
   * in the browser, and Nitro drops request headers (cookies included) when it
   * renders a cached route. Serve them from memory and refresh in the
   * background, so a visit no longer waits on the API.
   *
   * Left uncached on purpose: submission pages (live vote counts), profiles
   * and anything under /create or /settings.
   */
  routeRules: {
    '/': { swr: 60 },
    '/about': { swr: 300 },
    '/sets': { swr: 60 },
    '/sets/**': { swr: 60 },
    '/artists': { swr: 60 },
    '/submissions': { swr: 60 },
    '/contribute': { swr: 60 },

    // Static files in public/ change rarely; fonts never without a new name.
    '/fonts/**': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
    '/og/**': { headers: { 'cache-control': 'public, max-age=86400' } },
  },

  pwa: {
    registerType: 'autoUpdate',
    devOptions: {
      enabled: false,
    },
    client: {
      installPrompt: true,
      periodicSyncForUpdates: 3600,
    },
    manifest: {
      name: 'Opepen Edition',
      short_name: 'Opepen',
      description: 'Consensus is temporary',
      theme_color: '#000000',
      start_url: '/sets',
      icons: [
        {
          src: 'pwa-64x64.png',
          sizes: '64x64',
          type: 'image/png',
        },
        {
          src: 'pwa-192x192.png',
          sizes: '192x192',
          type: 'image/png',
        },
        {
          src: 'pwa-512x512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'any',
        },
        {
          src: 'pwa-512x512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'maskable',
        },
      ],
    },
  },

  compatibilityDate: '2024-12-17',
})
