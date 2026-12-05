<script setup lang="ts">
import * as echarts from 'echarts'
import type { MonthlyRevenuePoint } from '~/types/invoice'

const props = defineProps<{
  series: MonthlyRevenuePoint[]
}>()

const chartContainer = ref<HTMLElement | null>(null)
let chartInstance: echarts.ECharts | null = null

function renderChart() {
  if (!chartContainer.value) {
    return
  }

  if (!chartInstance) {
    chartInstance = echarts.init(chartContainer.value)
  }

  chartInstance.setOption({
    tooltip: {
      trigger: 'axis',
    },
    legend: {
      data: ['Total Billed (NGN)', 'Paid (NGN)', 'Pending (NGN)'],
      bottom: 0,
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '44px',
      top: '24px',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: props.series.map((item) => item.monthLabel),
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: (value: number) => `₦${Math.round(value / 1000).toLocaleString('en-NG')}k`,
      },
    },
    series: [
      {
        name: 'Total Billed (NGN)',
        type: 'bar',
        data: props.series.map((item) => Math.round(item.totalKobo / 100)),
        itemStyle: { color: '#065f46' },
      },
      {
        name: 'Paid (NGN)',
        type: 'line',
        smooth: true,
        data: props.series.map((item) => Math.round(item.paidKobo / 100)),
        itemStyle: { color: '#0284c7' },
      },
      {
        name: 'Pending (NGN)',
        type: 'line',
        smooth: true,
        data: props.series.map((item) => Math.round(item.pendingKobo / 100)),
        itemStyle: { color: '#d97706' },
      },
    ],
  })
}

function handleResize() {
  chartInstance?.resize()
}

onMounted(() => {
  renderChart()
  window.addEventListener('resize', handleResize)
})

watch(
  () => props.series,
  () => {
    renderChart()
  },
  { deep: true },
)

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  chartInstance?.dispose()
  chartInstance = null
})
</script>

<template>
  <section class="trends-section" aria-labelledby="trends-heading">
    <div class="trends-header">
      <h2 id="trends-heading" class="section-title">Trends</h2>
      <p class="section-subtitle">
        Monthly billed, settled, and pending NGN invoice volume across the reporting window.
      </p>
    </div>

    <div
      ref="chartContainer"
      class="chart-canvas"
      data-testid="revenue-trends-chart"
      aria-label="Monthly revenue trends chart"
    />
  </section>
</template>

<style scoped>
.trends-section {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 20px;
}

.trends-header {
  margin-bottom: 14px;
}

.section-title {
  margin: 0 0 4px;
  font-size: 1.25rem;
  color: #0f172a;
}

.section-subtitle {
  margin: 0;
  color: #64748b;
  font-size: 0.9rem;
}

.chart-canvas {
  width: 100%;
  height: 360px;
}
</style>
