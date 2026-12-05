<script setup lang="ts">
import { useWorkspaceStore } from '~/stores/workspace'

const workspace = useWorkspaceStore()

const form = reactive({
  name: workspace.businessName,
  rcNumber: workspace.rcNumber,
  tinNumber: workspace.tinNumber,
  defaultCity: workspace.defaultCity,
  vatRatePercent: workspace.vatRatePercent,
  paymentTermsDays: workspace.paymentTermsDays,
})

watch(
  () => workspace.activeOrg,
  (org) => {
    if (!org) return
    form.name = org.name
    form.rcNumber = org.rcNumber
    form.tinNumber = org.tinNumber
    form.defaultCity = org.defaultCity
    form.vatRatePercent = org.vatRatePercent
    form.paymentTermsDays = org.paymentTermsDays
  },
  { immediate: true },
)

const savedMessage = ref('')

function handleSave() {
  if (!workspace.activeOrg) return
  workspace.updateLocalOrg({
    ...workspace.activeOrg,
    ...form,
  })
  savedMessage.value = 'Workspace settings updated for current session.'
}
</script>

<template>
  <div class="settings-page">
    <h1>Settings</h1>
    <p class="subtitle">Configure business identity, tax registration, and default invoice terms.</p>

    <form class="settings-form" @submit.prevent="handleSave">
      <div class="field">
        <label for="business-name">Registered Business Name</label>
        <input id="business-name" v-model="form.name" type="text" required />
      </div>

      <div class="field-row">
        <div class="field">
          <label for="rc-number">CAC RC Number</label>
          <input id="rc-number" v-model="form.rcNumber" type="text" required />
        </div>

        <div class="field">
          <label for="tin-number">FIRS TIN</label>
          <input id="tin-number" v-model="form.tinNumber" type="text" required />
        </div>
      </div>

      <div class="field-row">
        <div class="field">
          <label for="default-city">Operating Hub</label>
          <input id="default-city" v-model="form.defaultCity" type="text" required />
        </div>

        <div class="field">
          <label for="vat-rate">Default VAT Rate (%)</label>
          <input id="vat-rate" v-model.number="form.vatRatePercent" type="number" step="0.1" min="0" max="50" />
        </div>

        <div class="field">
          <label for="payment-terms">Payment Terms (Days)</label>
          <input id="payment-terms" v-model.number="form.paymentTermsDays" type="number" min="1" max="180" />
        </div>
      </div>

      <div class="form-footer">
        <button type="submit" class="save-btn">Save Changes</button>
        <span v-if="savedMessage" class="saved-text">{{ savedMessage }}</span>
      </div>
    </form>
  </div>
</template>

<style scoped>
h1 {
  margin: 0 0 4px;
  font-size: 1.6rem;
}

.subtitle {
  margin: 0 0 20px;
  color: #64748b;
}

.settings-form {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.field-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 16px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field label {
  font-size: 0.85rem;
  font-weight: 600;
  color: #334155;
}

.field input {
  padding: 9px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-size: 0.92rem;
}

.form-footer {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 6px;
}

.save-btn {
  background: #065f46;
  color: #ffffff;
  border: none;
  border-radius: 8px;
  padding: 10px 18px;
  font-weight: 600;
  cursor: pointer;
}

.saved-text {
  color: #065f46;
  font-size: 0.9rem;
  font-weight: 500;
}
</style>
