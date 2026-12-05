import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import RevenueTrendsChart from '../../components/RevenueTrendsChart.vue'

vi.mock('echarts', () => ({
  init: vi.fn(() => ({
    setOption: vi.fn(),
    resize: vi.fn(),
    dispose: vi.fn(),
  })),
}))

describe('RevenueTrendsChart', () => {
  it('mounts the chart container element', () => {
    const wrapper = mount(RevenueTrendsChart, {
      props: {
        series: [
          {
            monthKey: '2026-01',
            monthLabel: 'Jan 2026',
            totalKobo: 150_000_000,
            paidKobo: 110_000_000,
            pendingKobo: 40_000_000,
            invoiceCount: 12,
          },
        ],
      },
    })

    const container = wrapper.find('[data-testid="revenue-trends-chart"]')
    expect(container.exists()).toBe(true)
  })
})
