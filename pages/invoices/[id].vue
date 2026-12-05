<script setup lang="ts">
import type { InvoiceDTO } from '~/types/invoice'

const route = useRoute()
const workspace = useWorkspaceStore()
const headers = import.meta.server ? useRequestHeaders(['cookie']) : undefined
const invoiceId = computed(() => String(route.params.id))

const { data: invoiceRes, refresh } = await useAsyncData<{ invoice: InvoiceDTO }>(
  () => `invoice-detail-${invoiceId.value}`,
  () => $fetch(`/api/invoices/${invoiceId.value}`, { headers }),
  { watch: [invoiceId] },
)

const { data: customersRes } = await useAsyncData<{ customers: Array<{ id: string; name: string; city: string }> }>(
  () => `customers-detail-${workspace.activeOrg?.id ?? 'org'}`,
  () => $fetch('/api/customers', { headers }),
  { watch: [() => workspace.activeOrg?.id] },
)

const currentInvoice = ref<InvoiceDTO | null>(invoiceRes.value?.invoice ?? null)

watch(
  () => invoiceRes.value?.invoice,
  (val) => {
    if (val) currentInvoice.value = val
  },
)

function onInvoiceUpdated(updated: InvoiceDTO) {
  currentInvoice.value = updated
  refresh()
}
</script>

<template>
  <div>
    <div class="page-head">
      <div>
        <NuxtLink to="/invoices" class="back-link">← Back to Invoices</NuxtLink>
        <h1>Invoice {{ currentInvoice?.reference ?? invoiceId }}</h1>
      </div>
    </div>

    <InvoiceEditor
      v-if="currentInvoice"
      mode="edit"
      :customers="customersRes?.customers ?? []"
      :initial-invoice="currentInvoice"
      :vat-rate-percent="workspace.vatRatePercent"
      :default-terms-days="workspace.paymentTermsDays"
      @saved="onInvoiceUpdated"
      @payment-recorded="onInvoiceUpdated"
    />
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
  margin: 0;
  font-size: 1.55rem;
}
</style>
