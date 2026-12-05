<script setup lang="ts">
import type { InvoiceDTO } from '~/types/invoice'
import { formatInvoiceDate, formatKobo } from '~/utils/formatters'

defineProps<{
  rows: InvoiceDTO[]
  totalRevenueKobo: number
  paidRevenueKobo: number
  pendingRevenueKobo: number
  invoiceCount: number
}>()
</script>

<template>
  <section class="summary-section" aria-labelledby="revenue-summary-heading">
    <div class="summary-header">
      <div>
        <h2 id="revenue-summary-heading" class="section-title">Revenue summary</h2>
        <p class="section-subtitle">
          Showing top {{ rows.length }} recent invoices out of {{ invoiceCount }} recorded NGN transactions.
        </p>
      </div>
     
    </div>

    <div class="table-wrapper">
      <table class="invoice-table" data-testid="revenue-summary-table">
        <thead>
          <tr>
            <th>Reference</th>
            <th>Client</th>
            <th>City</th>
            <th>Issued Date</th>
            <th>Status</th>
            <th class="num-col">Amount (NGN)</th>
            <th class="num-col">VAT (7.5%)</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in rows" :key="row.id" data-testid="summary-row">
            <td class="mono">
              <NuxtLink :to="`/invoices/${row.id}`" class="row-link">{{ row.reference }}</NuxtLink>
            </td>
            <td>
              <NuxtLink :to="`/customers/${row.customerId}`" class="client-link">
                {{ row.customerName }}
              </NuxtLink>
            </td>
            <td>{{ row.customerCity }}</td>
            <td>{{ formatInvoiceDate(row.issuedDate) }}</td>
            <td>
              <StatusBadge :status="row.status" />
            </td>
            <td class="num-col mono">{{ formatKobo(row.totalKobo) }}</td>
            <td class="num-col mono">{{ formatKobo(row.vatKobo) }}</td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <td colspan="5"><strong>Displayed Rows Total ({{ rows.length }} invoices)</strong></td>
            <td class="num-col mono">
              <strong>{{ formatKobo(rows.reduce((acc, item) => acc + item.totalKobo, 0)) }}</strong>
            </td>
            <td class="num-col mono">
              <strong>{{ formatKobo(rows.reduce((acc, item) => acc + item.vatKobo, 0)) }}</strong>
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  </section>
</template>

<style scoped>
.summary-section {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 20px;
}

.summary-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 18px;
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

.kpi-strip {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.kpi-card {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 10px 14px;
  min-width: 170px;
}

.kpi-label {
  display: block;
  font-size: 0.75rem;
  color: #64748b;
  margin-bottom: 4px;
}

.kpi-value {
  font-size: 1rem;
  color: #0f172a;
}

.kpi-paid {
  color: #065f46;
}

.kpi-pending {
  color: #92400e;
}

.table-wrapper {
  overflow-x: auto;
}

.invoice-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.88rem;
}

.invoice-table th,
.invoice-table td {
  padding: 10px 12px;
  border-bottom: 1px solid #e2e8f0;
  text-align: left;
}

.invoice-table th {
  background: #f8fafc;
  color: #334155;
  font-weight: 600;
}

.invoice-table tfoot td {
  background: #f8fafc;
  border-top: 2px solid #cbd5e1;
}

.num-col {
  text-align: right;
}

.mono {
  font-variant-numeric: tabular-nums;
}

.row-link,
.client-link {
  color: #0f172a;
  text-decoration: none;
  font-weight: 600;
}

.row-link:hover,
.client-link:hover {
  color: #065f46;
  text-decoration: underline;
}
</style>
