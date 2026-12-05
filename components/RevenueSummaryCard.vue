<script setup lang="ts">
import { formatKobo } from '~/utils/formatters'

defineProps<{
  totalRevenueKobo: number
  paidRevenueKobo: number
  pendingRevenueKobo: number
}>()
</script>

<template>
  <div class="kpi-strip">
    <div class="kpi-card">
      <span class="kpi-label">Total Revenue</span>
      <strong class="kpi-value" data-testid="total-revenue">{{
        formatKobo(totalRevenueKobo)
      }}</strong>
    </div>
    <div class="kpi-card">
      <span class="kpi-label">Collected (Paid)</span>
      <strong class="kpi-value kpi-paid" data-testid="paid-revenue">{{
        formatKobo(paidRevenueKobo)
      }}</strong>
    </div>
    <div class="kpi-card">
      <span class="kpi-label">Awaiting Settlement</span>
      <strong class="kpi-value kpi-pending" data-testid="pending-revenue">{{
        formatKobo(pendingRevenueKobo)
      }}</strong>
    </div>
  </div>
</template>

<script setup lang="ts"></script>

<style scoped>
.kpi-strip {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}

.kpi-card {
  display: flex;
  flex-direction: column;
  /* align-items: center; */
  justify-content: center;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 10px 14px;
  width: 100%;
  flex: 1;
  height: 100px;
}

</style>
