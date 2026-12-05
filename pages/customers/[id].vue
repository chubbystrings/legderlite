<script setup lang="ts">
import type { InvoiceDTO, PaymentDTO } from '~/types/invoice'
import { formatInvoiceDate, formatKobo } from '~/utils/formatters'

const route = useRoute()
const headers = import.meta.server ? useRequestHeaders(['cookie']) : undefined
const customerId = computed(() => String(route.params.id))

interface CustomerStatement {
  id: string
  name: string
  email: string
  phone: string
  city: string
  category: string
  taxId: string | null
  totalBilledKobo: number
  totalPaidKobo: number
  outstandingKobo: number
  invoices: InvoiceDTO[]
  payments: PaymentDTO[]
}

const { data } = await useAsyncData<{ customer: CustomerStatement }>(
  () => `customer-statement-${customerId.value}`,
  () => $fetch(`/api/customers/${customerId.value}`, { headers }),
  { watch: [customerId] },
)
</script>

<template>
  <div v-if="data?.customer" class="statement-page">
    <div class="page-head">
      <NuxtLink to="/invoices" class="back-link">← Back to Invoices</NuxtLink>
      <h1>{{ data.customer.name }}</h1>
      <p class="subtitle">
        {{ data.customer.city }} · {{ data.customer.category }} · {{ data.customer.email }} · {{ data.customer.phone }}
      </p>
    </div>

    <div class="kpi-grid">
      <div class="kpi-card">
        <span>Total Billed</span>
        <strong>{{ formatKobo(data.customer.totalBilledKobo) }}</strong>
      </div>
      <div class="kpi-card">
        <span>Total Paid</span>
        <strong class="paid">{{ formatKobo(data.customer.totalPaidKobo) }}</strong>
      </div>
      <div class="kpi-card">
        <span>Outstanding Balance</span>
        <strong class="due">{{ formatKobo(data.customer.outstandingKobo) }}</strong>
      </div>
    </div>

    <section class="card">
      <h2>Invoices ({{ data.customer.invoices.length }})</h2>
      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>Reference</th>
              <th>Issued</th>
              <th>Due</th>
              <th>Status</th>
              <th class="num">Total</th>
              <th class="num">Paid</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="inv in data.customer.invoices" :key="inv.id">
              <td class="mono">
                <NuxtLink :to="`/invoices/${inv.id}`" class="link">{{ inv.reference }}</NuxtLink>
              </td>
              <td>{{ formatInvoiceDate(inv.issuedDate) }}</td>
              <td>{{ formatInvoiceDate(inv.dueDate) }}</td>
              <td><StatusBadge :status="inv.status" /></td>
              <td class="num mono">{{ formatKobo(inv.totalKobo) }}</td>
              <td class="num mono">{{ formatKobo(inv.amountPaidKobo) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="card">
      <h2>Payment Ledger ({{ data.customer.payments.length }})</h2>
      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>Payment Ref</th>
              <th>Date</th>
              <th>Method</th>
              <th class="num">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="pmt in data.customer.payments" :key="pmt.id">
              <td class="mono">{{ pmt.reference }}</td>
              <td>{{ formatInvoiceDate(pmt.paidAt) }}</td>
              <td>{{ pmt.method }}</td>
              <td class="num mono">{{ formatKobo(pmt.amountKobo) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<style scoped>
.page-head {
  margin-bottom: 18px;
}

.back-link {
  display: inline-block;
  margin-bottom: 6px;
  font-size: 0.85rem;
  color: #065f46;
  text-decoration: none;
  font-weight: 600;
}

.page-head h1 {
  margin: 0 0 4px;
  font-size: 1.55rem;
}

.subtitle {
  margin: 0;
  color: #64748b;
  font-size: 0.88rem;
}

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 14px;
  margin-bottom: 20px;
}

.kpi-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.kpi-card span {
  font-size: 0.78rem;
  color: #64748b;
}

.kpi-card strong {
  font-size: 1.15rem;
  font-variant-numeric: tabular-nums;
}

.paid {
  color: #065f46;
}

.due {
  color: #92400e;
}

.card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 18px;
  margin-bottom: 18px;
}

.card h2 {
  margin: 0 0 12px;
  font-size: 1.1rem;
}

.table-wrap {
  overflow-x: auto;
}

.table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.86rem;
}

.table th,
.table td {
  padding: 9px 10px;
  border-bottom: 1px solid #e2e8f0;
  text-align: left;
}

.table th {
  background: #f8fafc;
}

.num {
  text-align: right;
}

.mono {
  font-variant-numeric: tabular-nums;
}

.link {
  color: #065f46;
  font-weight: 600;
  text-decoration: none;
}
</style>
