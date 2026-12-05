<script setup lang="ts">
const { summary, pending, error } = await useReportData(50);
</script>

<template>
  <div class="reports-page">
    <header class="report-header">
      <div>
        <h1>Monthly Revenue Report</h1>
        <p class="subtitle">
          Server-rendered NGN revenue statement and monthly cashflow breakdown.
        </p>
      </div>
    </header>

    <div v-if="error" class="error-banner">
      Unable to load revenue report data. Please try again.
    </div>

    <div v-else-if="pending" class="loading-banner">Loading report data...</div>

    <template v-else>
      <div class="reports-container">
        <RevenueSummaryCard
          :total-revenue-kobo="summary.totalRevenueKobo"
          :paid-revenue-kobo="summary.paidRevenueKobo"
          :pending-revenue-kobo="summary.pendingRevenueKobo"
        />
        <div class="above-the-fold">
          <RevenueSummaryTable
            :rows="summary.rows"
            :total-revenue-kobo="summary.totalRevenueKobo"
            :paid-revenue-kobo="summary.paidRevenueKobo"
            :pending-revenue-kobo="summary.pendingRevenueKobo"
            :invoice-count="summary.invoiceCount"
          />
        </div>
        <div class="below-the-fold">
          <RevenueTrendsChart :series="summary.monthlySeries" />
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.reports-container {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.below-the-fold {
  flex: 1;
}
</style>
