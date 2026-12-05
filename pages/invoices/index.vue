<script setup lang="ts">
import type { InvoiceDTO } from '~/types/invoice'
import { formatInvoiceDate, formatKobo } from '~/utils/formatters'

const workspace = useWorkspaceStore()
const headers = import.meta.server ? useRequestHeaders(['cookie']) : undefined

const page = ref(1)
const pageSize = ref(15)
const statusFilter = ref('ALL')
const searchQuery = ref('')

const statuses = ['ALL', 'DRAFT', 'SENT', 'PARTIALLY_PAID', 'PAID', 'OVERDUE']

const { data, pending } = await useAsyncData<{
  invoices: InvoiceDTO[]
  pagination: { page: number; pageSize: number; totalCount: number; totalPages: number }
}>(
  () =>
    `invoices-${workspace.activeOrg?.id ?? 'org'}-${page.value}-${pageSize.value}-${statusFilter.value}-${searchQuery.value}`,
  () =>
    $fetch('/api/invoices', {
      headers,
      query: {
        page: page.value,
        pageSize: pageSize.value,
        status: statusFilter.value,
        search: searchQuery.value,
      },
    }),
  {
    watch: [page, pageSize, statusFilter, searchQuery, () => workspace.activeOrg?.id],
  },
)

function selectStatus(nextStatus: string) {
  statusFilter.value = nextStatus
  page.value = 1
}

function onSearchInput() {
  page.value = 1
}
</script>

<template>
  <div class="invoices-page">
    <div class="page-header">
      <div>
        <h1>Invoices</h1>
        <p class="subtitle">Server-paginated invoices for {{ workspace.businessName }}.</p>
      </div>
      <NuxtLink to="/invoices/new" class="btn-create">+ New Invoice</NuxtLink>
    </div>

    <div class="toolbar">
      <input
        v-model="searchQuery"
        type="search"
        placeholder="Search reference, customer, or city..."
        class="search-input"
        data-testid="invoices-search-input"
        @input="onSearchInput"
      />

      <div class="filter-group" role="group" aria-label="Filter by status">
        <button
          v-for="st in statuses"
          :key="st"
          type="button"
          :class="['filter-btn', { active: statusFilter === st }]"
          @click="selectStatus(st)"
        >
          {{ st.replace('_', ' ') }}
        </button>
      </div>
    </div>

    <div class="card">
      <div v-if="pending" class="loading-state">Loading invoices...</div>

      <div v-else class="table-wrap">
        <table class="table" data-testid="invoices-list-table">
          <thead>
            <tr>
              <th>Reference</th>
              <th>Customer</th>
              <th>City</th>
              <th>Issued</th>
              <th>Due</th>
              <th>Status</th>
              <th class="num">Total</th>
              <th class="num">Balance</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="inv in data?.invoices ?? []" :key="inv.id" data-testid="invoice-list-row">
              <td class="mono">
                <NuxtLink :to="`/invoices/${inv.id}`" class="inv-link">{{ inv.reference }}</NuxtLink>
              </td>
              <td>
                <NuxtLink :to="`/customers/${inv.customerId}`" class="cust-link">
                  {{ inv.customerName }}
                </NuxtLink>
              </td>
              <td>{{ inv.customerCity }}</td>
              <td>{{ formatInvoiceDate(inv.issuedDate) }}</td>
              <td>{{ formatInvoiceDate(inv.dueDate) }}</td>
              <td>
                <StatusBadge :status="inv.status" />
              </td>
              <td class="num mono">{{ formatKobo(inv.totalKobo) }}</td>
              <td class="num mono">{{ formatKobo(inv.balanceDueKobo) }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="pagination-bar" v-if="data?.pagination">
        <span class="page-info" data-testid="pagination-summary">
          Page {{ data.pagination.page }} of {{ data.pagination.totalPages }} ({{ data.pagination.totalCount }} invoices)
        </span>
        <div class="page-buttons">
          <button
            type="button"
            class="page-btn"
            data-testid="prev-page-btn"
            :disabled="data.pagination.page <= 1"
            @click="page = Math.max(1, page - 1)"
          >
            Previous
          </button>
          <button
            type="button"
            class="page-btn"
            data-testid="next-page-btn"
            :disabled="data.pagination.page >= data.pagination.totalPages"
            @click="page = Math.min(data.pagination.totalPages, page + 1)"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 18px;
}

.page-header h1 {
  margin: 0 0 4px;
  font-size: 1.55rem;
}

.subtitle {
  margin: 0;
  color: #64748b;
  font-size: 0.9rem;
}

.btn-create {
  text-decoration: none;
  background: #065f46;
  color: #ffffff;
  padding: 9px 15px;
  border-radius: 8px;
  font-weight: 600;
  font-size: 0.88rem;
}

.toolbar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.search-input {
  min-width: 240px;
  padding: 8px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  background: #ffffff;
  font-size: 0.9rem;
}

.filter-group {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.filter-btn {
  padding: 6px 12px;
  border-radius: 7px;
  border: 1px solid #cbd5e1;
  background: #ffffff;
  color: #334155;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
}

.filter-btn.active {
  background: #065f46;
  border-color: #065f46;
  color: #ffffff;
}

.card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 16px;
}

.loading-state {
  padding: 24px;
  color: #64748b;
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
  padding: 10px 10px;
  border-bottom: 1px solid #e2e8f0;
  text-align: left;
}

.table th {
  background: #f8fafc;
  color: #334155;
}

.num {
  text-align: right;
}

.mono {
  font-variant-numeric: tabular-nums;
}

.inv-link,
.cust-link {
  color: #0f172a;
  font-weight: 600;
  text-decoration: none;
}

.inv-link:hover,
.cust-link:hover {
  color: #065f46;
  text-decoration: underline;
}

.pagination-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid #e2e8f0;
  font-size: 0.85rem;
}

.page-info {
  color: #475569;
}

.page-buttons {
  display: flex;
  gap: 8px;
}

.page-btn {
  padding: 6px 12px;
  border-radius: 7px;
  border: 1px solid #cbd5e1;
  background: #ffffff;
  font-weight: 600;
  cursor: pointer;
}

.page-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
</style>
