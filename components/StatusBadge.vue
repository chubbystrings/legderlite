<script lang="ts">
import { defineComponent, type PropType } from 'vue'
import type { InvoiceStatus } from '~/types/invoice'

export default defineComponent({
  name: 'StatusBadge',
  props: {
    status: {
      type: String as PropType<InvoiceStatus | string>,
      required: true,
    },
  },
  computed: {
    labelText(): string {
      return String(this.status || '').replace('_', ' ')
    },
    badgeClass(): string {
      switch (this.status) {
        case 'PAID':
          return 'badge-paid'
        case 'PARTIALLY_PAID':
          return 'badge-partial'
        case 'OVERDUE':
          return 'badge-overdue'
        case 'DRAFT':
          return 'badge-draft'
        default:
          return 'badge-sent'
      }
    },
  },
})
</script>

<template>
  <span :class="['status-badge', badgeClass]">{{ labelText }}</span>
</template>

<style scoped>
.status-badge {
  display: inline-block;
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.badge-paid {
  background: #dcfce7;
  color: #166534;
}

.badge-partial {
  background: #e0f2fe;
  color: #075985;
}

.badge-sent {
  background: #fef3c7;
  color: #92400e;
}

.badge-overdue {
  background: #fee2e2;
  color: #991b1b;
}

.badge-draft {
  background: #f1f5f9;
  color: #475569;
}
</style>
