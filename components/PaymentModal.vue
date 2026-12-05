<script setup lang="ts">
import { formatKobo } from '~/utils/formatters'
import { nairaToKobo } from '~/utils/invoiceMath'

const props = defineProps<{
  open: boolean
  invoiceId: string
  reference: string
  balanceDueKobo: number
}>()

const emit = defineEmits<{
  close: []
  recorded: [updatedInvoice: any]
}>()

const amountNairaInput = ref<number>(0)
const method = ref('BANK_TRANSFER')
const referenceInput = ref('')
const errorMsg = ref('')
const submitting = ref(false)

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      amountNairaInput.value = Math.max(1, Math.round(props.balanceDueKobo / 100))
      method.value = 'BANK_TRANSFER'
      referenceInput.value = `NIP-${Math.floor(100000 + Math.random() * 900000)}`
      errorMsg.value = ''
    }
  },
)

async function handleSubmit() {
  errorMsg.value = ''
  const amountKobo = nairaToKobo(amountNairaInput.value)
  if (!Number.isFinite(amountKobo) || amountKobo <= 0) {
    errorMsg.value = 'Enter a payment amount greater than ₦0.00.'
    return
  }

  submitting.value = true
  try {
    const res = await $fetch<{ invoice: any }>(`/api/invoices/${props.invoiceId}/payments`, {
      method: 'POST',
      body: {
        amountKobo,
        method: method.value,
        reference: referenceInput.value.trim() || undefined,
      },
    })
    emit('recorded', res.invoice)
    emit('close')
  } catch (err: any) {
    errorMsg.value = err?.statusMessage || err?.message || 'Failed to record payment.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div v-if="open" class="modal-backdrop" role="dialog" aria-modal="true" :aria-label="`Record payment for ${reference}`">
    <div class="modal-card">
      <div class="modal-header">
        <div>
          <h3>Record Payment</h3>
          <p class="modal-sub">Invoice {{ reference }} · Balance due: <strong>{{ formatKobo(balanceDueKobo) }}</strong></p>
        </div>
        <button type="button" class="close-btn" aria-label="Close modal" @click="emit('close')">✕</button>
      </div>

      <form class="modal-form" @submit.prevent="handleSubmit">
        <div class="field">
          <label for="payment-amount-ngn">Amount Received (NGN)</label>
          <input
            id="payment-amount-ngn"
            v-model.number="amountNairaInput"
            type="number"
            step="0.01"
            min="0.01"
            required
          />
        </div>

        <div class="field-row">
          <div class="field">
            <label for="payment-method">Payment Channel</label>
            <select id="payment-method" v-model="method">
              <option value="BANK_TRANSFER">Bank Transfer</option>
              <option value="NIP_INSTANT">NIP Instant</option>
              <option value="POS_TERMINAL">POS Terminal</option>
              <option value="CHEQUE">Cheque</option>
            </select>
          </div>

          <div class="field">
            <label for="payment-ref">Transaction Reference</label>
            <input id="payment-ref" v-model="referenceInput" type="text" required />
          </div>
        </div>

        <p v-if="errorMsg" class="error-text">{{ errorMsg }}</p>

        <div class="modal-actions">
          <button type="button" class="btn-cancel" @click="emit('close')">Cancel</button>
          <button type="submit" class="btn-submit" :disabled="submitting">
            {{ submitting ? 'Recording...' : 'Save Payment' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  z-index: 60;
}

.modal-card {
  background: #ffffff;
  border-radius: 12px;
  max-width: 480px;
  width: 100%;
  padding: 22px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.18);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 16px;
}

.modal-header h3 {
  margin: 0 0 4px;
  font-size: 1.15rem;
}

.modal-sub {
  margin: 0;
  font-size: 0.85rem;
  color: #475569;
}

.close-btn {
  border: none;
  background: transparent;
  font-size: 1.1rem;
  cursor: pointer;
  color: #64748b;
}

.modal-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.field-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.field label {
  font-size: 0.82rem;
  font-weight: 600;
  color: #334155;
}

.field input,
.field select {
  padding: 8px 10px;
  border: 1px solid #cbd5e1;
  border-radius: 7px;
  font-size: 0.9rem;
}

.error-text {
  margin: 0;
  color: #b91c1c;
  font-size: 0.84rem;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 6px;
}

.btn-cancel {
  padding: 9px 14px;
  border-radius: 7px;
  border: 1px solid #cbd5e1;
  background: #ffffff;
  cursor: pointer;
  font-weight: 600;
}

.btn-submit {
  padding: 9px 16px;
  border-radius: 7px;
  border: none;
  background: #065f46;
  color: #ffffff;
  cursor: pointer;
  font-weight: 600;
}
</style>
