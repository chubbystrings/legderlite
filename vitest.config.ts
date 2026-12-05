import { resolve } from 'node:path'
import { defineConfig } from 'vitest/config'
import { defineVitestProject } from '@nuxt/test-utils/config'

const rootDir = resolve(__dirname)

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'unit',
          environment: 'node',
          include: ['test/unit/**/*.test.ts'],
          alias: {
            '~': rootDir,
            '@': rootDir,
          },
        },
        resolve: {
          alias: {
            '~': rootDir,
            '@': rootDir,
          },
        },
      },
      await defineVitestProject({
        test: {
          name: 'nuxt',
          include: ['test/nuxt/trends-chart.test.ts'],
          exclude: ['test/nuxt/reports.ssr.test.ts', 'test/nuxt/payments-and-orgs.test.ts'],
        },
      }),
      {
        test: {
          name: 'e2e',
          environment: 'node',
          include: ['test/e2e/**/*.test.ts'],
          fileParallelism: false,
          testTimeout: 180000,
          hookTimeout: 180000,
        },
      },
    ],
  },
})