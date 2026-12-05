<script setup lang="ts">
import { useWorkspaceStore } from '~/stores/workspace'

const workspace = useWorkspaceStore()
</script>

<template>
  <div class="home-page">
    <section class="hero">
      <p class="eyebrow">Nigerian SME Billing & Cashflow</p>
      <h1 class="hero-title">Clean NGN invoicing and monthly ledger reporting for {{ workspace.businessName }}.</h1>
      <p class="hero-copy">
        Track client invoices in Lagos, Abuja, Port Harcourt, and Kano, reconcile {{ workspace.vatRatePercent }}% VAT
        obligations, and inspect monthly revenue performance.
      </p>
      <div class="hero-actions">
        <NuxtLink to="/invoices" class="btn-primary">View Invoices</NuxtLink>
        <NuxtLink to="/invoices/new" class="btn-secondary">Create Invoice</NuxtLink>
        <NuxtLink to="/reports" class="btn-secondary">Open Revenue Report</NuxtLink>
      </div>
    </section>

    <section class="feature-grid">
      <article class="feature-card">
        <h2>Instant Invoice Tracking</h2>
        <p>Monitor draft, sent, partially paid, paid, and overdue invoices in kobo-accurate NGN.</p>
      </article>
      <article class="feature-card">
        <h2>Monthly Financial Reports</h2>
        <p>Review server-rendered invoice summaries alongside monthly cashflow trend charts.</p>
      </article>
      <article class="feature-card">
        <h2>Multi-Entity & Tax Defaults</h2>
        <p>Switch between organizations and keep RC numbers, TIN records, and VAT rates consistent.</p>
      </article>
    </section>
  </div>
</template>

<style scoped>
.hero {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 32px 26px;
  margin-bottom: 22px;
}

.eyebrow {
  margin: 0 0 8px;
  font-size: 0.8rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #065f46;
}

.hero-title {
  margin: 0 0 12px;
  font-size: 1.75rem;
  line-height: 1.22;
}

.hero-copy {
  margin: 0 0 22px;
  color: #475569;
  font-size: 0.98rem;
  max-width: 720px;
  line-height: 1.55;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.btn-primary,
.btn-secondary {
  display: inline-block;
  text-decoration: none;
  padding: 10px 16px;
  border-radius: 8px;
  font-weight: 600;
  font-size: 0.9rem;
}

.btn-primary {
  background: #065f46;
  color: #ffffff;
}

.btn-secondary {
  background: #f1f5f9;
  color: #0f172a;
}

.feature-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: 16px;
}

.feature-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 18px;
}

.feature-card h2 {
  margin: 0 0 8px;
  font-size: 1.02rem;
}

.feature-card p {
  margin: 0;
  color: #475569;
  font-size: 0.9rem;
  line-height: 1.5;
}
</style>
