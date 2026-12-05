<script setup lang="ts">
const workspace = useWorkspaceStore()
const headers = import.meta.server ? useRequestHeaders(['cookie']) : undefined

const { data } = await useAsyncData<{ customers: Array<{ id: string; name: string; city: string }> }>(
  () => `customers-new-inv-${workspace.activeOrg?.id ?? 'org'}`,
  () => $fetch('/api/customers', { headers }),
  { watch: [() => workspace.activeOrg?.id] },
)
</script>

<template>
  <div>
    <div class="page-head">
      <h1>Create Invoice</h1>
      <p class="subtitle">Issue a new NGN invoice for {{ workspace.businessName }}.</p>
    </div>

    <InvoiceEditor
      mode="create"
      :customers="data?.customers ?? []"
      :vat-rate-percent="workspace.vatRatePercent"
      :default-terms-days="workspace.paymentTermsDays"
    />
  </div>
</template>

<style scoped>
.page-head {
  margin-bottom: 18px;
}

.page-head h1 {
  margin: 0 0 4px;
  font-size: 1.55rem;
}

.subtitle {
  margin: 0;
  color: #64748b;
}
</style>
