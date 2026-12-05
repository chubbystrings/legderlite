import { visualizer } from 'rollup-plugin-visualizer'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  modules: [
    '@pinia/nuxt',
    '@nuxt/test-utils/module',
  ],

  nitro: {
    compressPublicAssets: { gzip: true, brotli: false },
  },

  runtimeConfig: {
    sessionSecret: process.env.SESSION_SECRET || 'ledgerlite-dev-secret-change-in-prod',
  },

  typescript: {
    strict: true,
    typeCheck: false,
  },

  vite: {
    plugins: [
      visualizer({
        filename: 'stats.html',
        gzipSize: true,
        brotliSize: true,
        open: false,
      }),
    ],
  },

  app: {
    head: {
      title: 'LedgerLite — SME Invoicing & Cashflow',
      htmlAttrs: {
        lang: 'en',
      },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Small-business invoicing and NGN revenue reporting for Nigerian SMEs.' },
      ],
    },
  },
})
