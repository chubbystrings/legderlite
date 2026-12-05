<script setup lang="ts">
import type { InvoiceDTO, InvoiceStatus } from '~/types/invoice'
import { formatInvoiceDate, formatKobo } from '~/utils/formatters'
import { calculateInvoiceBreakdownKobo, koboToNaira, nairaToKobo, type DraftLineItem } from '~/utils/invoiceMath'

interface CustomerOption {
  id: string
  name: string
  city: string
  category?: string
}

const props = defineProps<{
  mode: 'create' | 'edit'
  customers: CustomerOption[]
  initialInvoice?: InvoiceDTO | null
  vatRatePercent?: number
  defaultTermsDays?: number
}>()

const emit = defineEmits<{
  saved: [invoice: InvoiceDTO]
  paymentRecorded: [invoice: InvoiceDTO]
}>()

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10)
}

function plusDaysIsoDate(days: number): string {
  const d = new Date(Date.now() + days * 86_400_000)
  return d.toISOString().slice(0, 10)
}

const customerId = ref<string>(props.initialInvoice?.customerId ?? props.customers[0]?.id ?? '')
const custIdAlias = ref<string>(customerId.value)
const issuedDate = ref<string>(
  props.initialInvoice?.issuedDate ? props.initialInvoice.issuedDate.slice(0, 10) : todayIsoDate(),
)
const dueDate = ref<string>(
  props.initialInvoice?.dueDate
    ? props.initialInvoice.dueDate.slice(0, 10)
    : plusDaysIsoDate(props.defaultTermsDays ?? 14),
)
const status = ref<InvoiceStatus>(props.initialInvoice?.status ?? 'SENT')
const discountNaira = ref<number>(
  props.initialInvoice ? koboToNaira(props.initialInvoice.discountKobo) : 0,
)
const notes = ref<string>(props.initialInvoice?.notes ?? '')

const lineItems = ref<DraftLineItem[]>(
  props.initialInvoice?.lineItems?.length
    ? props.initialInvoice.lineItems.map((li) => ({
        description: li.description,
        quantity: li.quantity,
        unitPriceNaira: koboToNaira(li.unitPriceKobo),
      }))
    : [
        {
          description: 'Commercial supply & delivery',
          quantity: 1,
          unitPriceNaira: 250000,
        },
      ],
)

const saving = ref(false)
const feedbackMessage = ref('')
const errorMessage = ref('')
const paymentModalOpen = ref(false)

watch(
  () => props.customers,
  (list) => {
    if (!customerId.value && list.length > 0) {
      customerId.value = list[0].id
      custIdAlias.value = list[0].id
    }
  },
  { immediate: true },
)

watch(customerId, (val) => {
  custIdAlias.value = val
})

watch(
  () => props.initialInvoice,
  (inv) => {
    if (!inv) return
    customerId.value = inv.customerId
    custIdAlias.value = inv.customerId
    issuedDate.value = inv.issuedDate.slice(0, 10)
    dueDate.value = inv.dueDate.slice(0, 10)
    status.value = inv.status
    discountNaira.value = koboToNaira(inv.discountKobo)
    notes.value = inv.notes ?? ''
    lineItems.value = inv.lineItems.map((li) => ({
      description: li.description,
      quantity: li.quantity,
      unitPriceNaira: koboToNaira(li.unitPriceKobo),
    }))
  },
)

const breakdown = computed(() =>
  calculateInvoiceBreakdownKobo({
    lineItems: lineItems.value,
    discountNaira: discountNaira.value,
    vatRatePercent: props.vatRatePercent ?? 7.5,
  }),
)

const amountPaidKobo = computed(() => props.initialInvoice?.amountPaidKobo ?? 0)
const balanceDueKobo = computed(() => Math.max(0, breakdown.value.totalKobo - amountPaidKobo.value))

function addLineItem() {
  lineItems.value.push({
    description: '',
    quantity: 1,
    unitPriceNaira: 50000,
  })
}

function removeLineItem(index: number) {
  if (lineItems.value.length <= 1) return
  lineItems.value.splice(index, 1)
}

function lineItemTotalKobo(item: DraftLineItem): number {
  const qty = Math.max(0, Math.round(Number(item.quantity) || 0))
  return qty * nairaToKobo(Number(item.unitPriceNaira) || 0)
}

function applyQuickDiscount(percent: number) {
  const subNaira = koboToNaira(breakdown.value.subtotalKobo)
  discountNaira.value = Math.round(((subNaira * percent) / 100) * 100) / 100
}

async function handleSave() {
  errorMessage.value = ''
  feedbackMessage.value = ''

  const selectedCust = customerId.value || custIdAlias.value
  if (!selectedCust) {
    errorMessage.value = 'Please select a customer.'
    return
  }

  const sanitizedItems = lineItems.value
    .map((item) => ({
      description: item.description.trim(),
      quantity: Math.max(1, Math.round(Number(item.quantity) || 1)),
      unitPriceKobo: nairaToKobo(Number(item.unitPriceNaira) || 0),
    }))
    .filter((item) => item.description.length > 0)

  if (sanitizedItems.length === 0) {
    errorMessage.value = 'Add at least one line item with a description.'
    return
  }

  saving.value = true
  try {
    if (props.mode === 'create') {
      const res = await $fetch<{ invoice: InvoiceDTO }>('/api/invoices', {
        method: 'POST',
        body: {
          customerId: selectedCust,
          custId: selectedCust,
          issuedDate: issuedDate.value,
          dueDate: dueDate.value,
          status: status.value,
          discountKobo: breakdown.value.discountKobo,
          notes: notes.value.trim() || null,
          lineItems: sanitizedItems,
        },
      })
      feedbackMessage.value = `Invoice ${res.invoice.reference} created.`
      emit('saved', res.invoice)
      await navigateTo(`/invoices/${res.invoice.id}`)
    } else if (props.initialInvoice) {
      const res = await $fetch<{ invoice: InvoiceDTO }>(`/api/invoices/${props.initialInvoice.id}`, {
        method: 'PATCH',
        body: {
          customerId: selectedCust,
          issuedDate: issuedDate.value,
          dueDate: dueDate.value,
          status: status.value,
          discountKobo: breakdown.value.discountKobo,
          notes: notes.value.trim() || null,
          lineItems: sanitizedItems,
        },
      })
      feedbackMessage.value = `Saved changes to ${res.invoice.reference}.`
      emit('saved', res.invoice)
    }
  } catch (err: any) {
    errorMessage.value = err?.statusMessage || err?.message || 'Unable to save invoice.'
  } finally {
    saving.value = false
  }
}

function handlePaymentRecorded(updatedInvoice: InvoiceDTO) {
  status.value = updatedInvoice.status
  feedbackMessage.value = `Payment recorded. Invoice status is now ${updatedInvoice.status}.`
  emit('paymentRecorded', updatedInvoice)
}
</script>

<template>
  <div class="editor-layout">
    <form class="editor-main card" @submit.prevent="handleSave">
      <div class="card-top">
        <div>
          <h2>{{ mode === 'create' ? 'Invoice Details' : `Edit ${initialInvoice?.reference}` }}</h2>
          <p class="muted">All monetary calculations are computed in integer kobo with 7.5% Nigerian VAT.</p>
        </div>
        <StatusBadge v-if="mode === 'edit'" :status="status" />
      </div>

      <div class="form-grid-3">
        <div class="field">
          <label for="inv-customer">Customer</label>
          <select id="inv-customer" v-model="customerId" data-testid="invoice-customer-select" required>
            <option value="" disabled>Select customer</option>
            <option v-for="cust in customers" :key="cust.id" :value="cust.id">
              {{ cust.name }} ({{ cust.city }})
            </option>
          </select>
        </div>

        <div class="field">
          <label for="inv-issued">Issue Date</label>
          <input id="inv-issued" v-model="issuedDate" type="date" required />
        </div>

        <div class="field">
          <label for="inv-due">Due Date</label>
          <input id="inv-due" v-model="dueDate" type="date" required />
        </div>
      </div>

      <div class="form-grid-2">
        <div class="field">
          <label for="inv-status">Invoice Status</label>
          <select id="inv-status" v-model="status">
            <option value="DRAFT">DRAFT</option>
            <option value="SENT">SENT</option>
            <option value="PARTIALLY_PAID">PARTIALLY_PAID</option>
            <option value="PAID">PAID</option>
            <option value="OVERDUE">OVERDUE</option>
          </select>
        </div>

        <div class="field">
          <label for="inv-discount">Discount (₦ Naira)</label>
          <div class="discount-row">
            <input
              id="inv-discount"
              v-model.number="discountNaira"
              type="number"
              step="0.01"
              min="0"
              data-testid="invoice-discount-input"
            />
            <button type="button" class="mini-btn" @click="applyQuickDiscount(5)">5%</button>
            <button type="button" class="mini-btn" @click="applyQuickDiscount(10)">10%</button>
          </div>
        </div>
      </div>

      <div class="line-items-block">
        <div class="line-items-header">
          <h3>Line Items</h3>
          <button type="button" class="add-item-btn" data-testid="add-line-item-btn" @click="addLineItem">
            + Add Line Item
          </button>
        </div>

        <div
          v-for="(item, idx) in lineItems"
          :key="idx"
          class="line-item-row"
          data-testid="line-item-row"
        >
          <div class="field grow">
            <label :for="`desc-${idx}`">Description</label>
            <input
              :id="`desc-${idx}`"
              v-model="item.description"
              type="text"
              placeholder="Item or service description"
              :data-testid="`line-item-desc-${idx}`"
              required
            />
          </div>

          <div class="field qty-field">
            <label :for="`qty-${idx}`">Qty</label>
            <input
              :id="`qty-${idx}`"
              v-model.number="item.quantity"
              type="number"
              min="1"
              step="1"
              :data-testid="`line-item-qty-${idx}`"
              required
            />
          </div>

          <div class="field price-field">
            <label :for="`price-${idx}`">Unit Price (₦)</label>
            <input
              :id="`price-${idx}`"
              v-model.number="item.unitPriceNaira"
              type="number"
              min="0"
              step="0.01"
              :data-testid="`line-item-price-${idx}`"
              required
            />
          </div>

          <div class="line-subtotal">
            <span class="mini-label">Line Total</span>
            <strong>{{ formatKobo(lineItemTotalKobo(item)) }}</strong>
          </div>

          <button
            type="button"
            class="remove-btn"
            :disabled="lineItems.length <= 1"
            title="Remove line item"
            @click="removeLineItem(idx)"
          >
            Remove
          </button>
        </div>
      </div>

      <div class="field">
        <label for="inv-notes">Invoice Notes / Payment Instructions</label>
        <textarea
          id="inv-notes"
          v-model="notes"
          rows="2"
          placeholder="Optional bank details, WHT note, or delivery terms..."
        />
      </div>

      <p v-if="errorMessage" class="msg-error">{{ errorMessage }}</p>
      <p v-if="feedbackMessage" class="msg-success" data-testid="invoice-feedback">{{ feedbackMessage }}</p>

      <div class="editor-actions">
        <button type="submit" class="btn-primary" data-testid="save-invoice-btn" :disabled="saving">
          {{ saving ? 'Saving...' : mode === 'create' ? 'Create Invoice' : 'Save Invoice' }}
        </button>

        <button
          v-if="mode === 'edit' && initialInvoice && balanceDueKobo > 0"
          type="button"
          class="btn-secondary"
          data-testid="open-payment-modal-btn"
          @click="paymentModalOpen = true"
        >
          Record Payment
        </button>
      </div>
    </form>

    <aside class="editor-aside">
      <div class="card summary-box">
        <h3>Live Totals</h3>
        <dl class="totals-list">
          <div class="total-row">
            <dt>Subtotal</dt>
            <dd data-testid="live-subtotal">{{ formatKobo(breakdown.subtotalKobo) }}</dd>
          </div>
          <div class="total-row">
            <dt>Discount</dt>
            <dd data-testid="live-discount">-{{ formatKobo(breakdown.discountKobo) }}</dd>
          </div>
          <div class="total-row">
            <dt>Taxable Amount</dt>
            <dd>{{ formatKobo(breakdown.taxableKobo) }}</dd>
          </div>
          <div class="total-row">
            <dt>VAT ({{ vatRatePercent ?? 7.5 }}%)</dt>
            <dd data-testid="live-vat">{{ formatKobo(breakdown.vatKobo) }}</dd>
          </div>
          <div class="total-row grand">
            <dt>Total (NGN)</dt>
            <dd data-testid="live-total">{{ formatKobo(breakdown.totalKobo) }}</dd>
          </div>
          <template v-if="mode === 'edit'">
            <div class="total-row">
              <dt>Amount Paid</dt>
              <dd data-testid="live-paid">{{ formatKobo(amountPaidKobo) }}</dd>
            </div>
            <div class="total-row balance">
              <dt>Balance Due</dt>
              <dd data-testid="live-balance">{{ formatKobo(balanceDueKobo) }}</dd>
            </div>
          </template>
        </dl>
      </div>

      <div v-if="mode === 'edit' && initialInvoice" class="card payments-box">
        <h3>Recorded Payments ({{ initialInvoice.payments.length }})</h3>
        <div v-if="initialInvoice.payments.length === 0" class="muted">
          No payments recorded yet.
        </div>
        <ul v-else class="payment-history">
          <li v-for="pmt in initialInvoice.payments" :key="pmt.id" class="payment-item">
            <div>
              <strong>{{ formatKobo(pmt.amountKobo) }}</strong>
              <span class="payment-meta"> · {{ pmt.method }} · {{ pmt.reference }}</span>
            </div>
            <div class="payment-date">{{ formatInvoiceDate(pmt.paidAt) }}</div>
          </li>
        </ul>
      </div>
    </aside>

    <PaymentModal
      v-if="initialInvoice"
      :open="paymentModalOpen"
      :invoice-id="initialInvoice.id"
      :reference="initialInvoice.reference"
      :balance-due-kobo="balanceDueKobo"
      @close="paymentModalOpen = false"
      @recorded="handlePaymentRecorded"
    />
  </div>
</template>

<style scoped>
.editor-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.85fr) minmax(270px, 1fr);
  gap: 20px;
  align-items: start;
}

.card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 20px;
}

.card-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 18px;
}

.card-top h2 {
  margin: 0 0 4px;
  font-size: 1.2rem;
}

.muted {
  margin: 0;
  color: #64748b;
  font-size: 0.85rem;
}

.form-grid-3 {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 14px;
  margin-bottom: 14px;
}

.form-grid-2 {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 14px;
  margin-bottom: 18px;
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
.field select,
.field textarea {
  padding: 8px 10px;
  border: 1px solid #cbd5e1;
  border-radius: 7px;
  font-size: 0.9rem;
  background: #ffffff;
}

.discount-row {
  display: flex;
  gap: 6px;
  align-items: center;
}

.discount-row input {
  flex: 1;
  min-width: 0;
}

.mini-btn {
  padding: 7px 9px;
  border: 1px solid #cbd5e1;
  background: #f8fafc;
  border-radius: 6px;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
}

.line-items-block {
  border-top: 1px solid #e2e8f0;
  padding-top: 16px;
  margin-bottom: 16px;
}

.line-items-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.line-items-header h3 {
  margin: 0;
  font-size: 1rem;
}

.add-item-btn {
  padding: 6px 12px;
  border-radius: 7px;
  border: 1px solid #065f46;
  background: #ecfdf5;
  color: #065f46;
  font-weight: 600;
  font-size: 0.82rem;
  cursor: pointer;
}

.line-item-row {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 10px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 10px;
}

.grow {
  flex: 2 1 190px;
}

.qty-field {
  width: 84px;
}

.price-field {
  width: 140px;
}

.line-subtotal {
  min-width: 120px;
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.mini-label {
  display: block;
  font-size: 0.72rem;
  color: #64748b;
}

.remove-btn {
  padding: 7px 10px;
  border-radius: 6px;
  border: 1px solid #fecaca;
  background: #fef2f2;
  color: #b91c1c;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
}

.remove-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.editor-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 16px;
}

.btn-primary {
  padding: 10px 18px;
  border-radius: 8px;
  border: none;
  background: #065f46;
  color: #ffffff;
  font-weight: 600;
  cursor: pointer;
}

.btn-secondary {
  padding: 10px 16px;
  border-radius: 8px;
  border: 1px solid #065f46;
  background: #ffffff;
  color: #065f46;
  font-weight: 600;
  cursor: pointer;
}

.msg-error {
  margin: 10px 0 0;
  color: #b91c1c;
  font-size: 0.86rem;
  font-weight: 600;
}

.msg-success {
  margin: 10px 0 0;
  color: #065f46;
  font-size: 0.86rem;
  font-weight: 600;
}

.editor-aside {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.summary-box h3,
.payments-box h3 {
  margin: 0 0 12px;
  font-size: 1rem;
}

.totals-list {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.total-row {
  display: flex;
  justify-content: space-between;
  font-size: 0.9rem;
  font-variant-numeric: tabular-nums;
}

.total-row dt {
  color: #475569;
}

.total-row dd {
  margin: 0;
  font-weight: 600;
  color: #0f172a;
}

.total-row.grand {
  border-top: 1px solid #cbd5e1;
  padding-top: 8px;
  margin-top: 4px;
  font-size: 1rem;
}

.total-row.grand dd {
  color: #065f46;
  font-weight: 700;
}

.total-row.balance dd {
  color: #92400e;
}

.payment-history {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.payment-item {
  border-bottom: 1px solid #f1f5f9;
  padding-bottom: 8px;
  font-size: 0.84rem;
}

.payment-meta {
  color: #64748b;
}

.payment-date {
  font-size: 0.76rem;
  color: #64748b;
  margin-top: 2px;
}

@media (max-width: 900px) {
  .editor-layout {
    grid-template-columns: 1fr;
  }
}
</style>
