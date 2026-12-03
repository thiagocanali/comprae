<script setup lang="ts">
import { computed, ref } from 'vue'
import { formatBRL, formatBudgetInput, parseAmountInCents, totalInCents, type CartItem } from '#shared/money'

const budget = ref(100000)
const name = ref('')
const unitPrice = ref('')
const quantity = ref(1)
const items = ref<CartItem[]>([])
const spent = computed(() => totalInCents(items.value.filter(item => item.selected)))
const planned = computed(() => totalInCents(items.value))
const left = computed(() => budget.value - spent.value)
const percent = computed(() => budget.value > 0 ? Math.min(100, spent.value / budget.value * 100) : 0)
const notice = ref('')
const budgetNotice = ref('')

function updateBudget(event: Event) {
  const input = event.target as HTMLInputElement
  const cents = parseAmountInCents(input.value)
  budgetNotice.value = cents === null ? 'Informe um orçamento válido dentro do limite permitido.' : ''
  if (cents !== null) budget.value = cents
  input.value = formatBudgetInput(budget.value)
}

function addItem() {
  const cents = parseAmountInCents(unitPrice.value)
  if (!name.value.trim() || cents === null || !Number.isSafeInteger(quantity.value) || quantity.value <= 0) {
    notice.value = 'Informe nome, preço válido e quantidade positiva.'
    return
  }
  try {
    totalInCents([...items.value, { id: 'preview', name: name.value.trim(), unitPriceCents: cents, quantity: quantity.value, selected: true }])
  } catch {
    notice.value = 'O total ultrapassa o limite permitido.'
    return
  }
  items.value.push({ id: crypto.randomUUID(), name: name.value.trim(), unitPriceCents: cents, quantity: quantity.value, selected: true })
  name.value = ''
  unitPrice.value = ''
  quantity.value = 1
  notice.value = ''
}
function removeItem(id: string) { items.value = items.value.filter(item => item.id !== id) }
function changeQuantity(id: string, delta: number) {
  const candidate = items.value.map(item => item.id === id ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item)
  if (candidate.some(item => !Number.isSafeInteger(item.quantity))) return
  try {
    totalInCents(candidate)
    items.value = candidate
    notice.value = ''
  } catch {
    notice.value = 'O total ultrapassa o limite permitido.'
  }
}
</script>

<template>
  <div class="min-h-screen">
    <header class="bg-white/95 border-b border-emerald-100">
      <div class="mx-auto max-w-6xl px-5 py-5 flex justify-between items-center">
        <NuxtLink to="/" class="font-black tracking-tight text-3xl text-[#16845b]">compraê<span class="text-[#172820]">.</span></NuxtLink>
        <span class="text-sm text-slate-500 hidden sm:block">Compre melhor. Gaste consciente.</span>
        <span class="rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold px-3 py-1">Alpha 0.1</span>
      </div>
    </header>

    <main class="mx-auto max-w-6xl px-5 py-10">
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        <section class="space-y-5">
          <div class="inline-flex rounded-full bg-emerald-100 text-emerald-900 px-4 py-2 text-sm font-medium">Seu orçamento, sob controle</div>
          <h1 class="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">Chegue ao caixa sabendo <span class="text-[#16845b]">quanto vai pagar.</span></h1>
          <p class="text-slate-600 text-lg leading-relaxed">Planeje sua compra do mês, some os produtos em tempo real e evite surpresas no supermercado.</p>
          <div class="bg-white rounded-3xl shadow-sm border border-emerald-100 p-6">
            <h2 class="text-lg font-bold mb-3">O que estamos construindo</h2>
            <ul class="space-y-3 text-slate-700">
              <li>✓ Lista de compras e controle do carrinho</li>
              <li>✓ Orçamento disponível em tempo real</li>
              <li>✓ Experiência rápida no celular</li>
              <li>◯ Login, famílias e histórico: próximas entregas</li>
            </ul>
            <p class="mt-5 text-xs text-amber-800 bg-amber-50 rounded-xl p-3">Demonstração local: os itens abaixo ainda não são salvos na nuvem. Esta versão não substitui um controle financeiro oficial.</p>
          </div>
        </section>

        <section aria-label="Demonstração de carrinho" class="bg-white shadow-lg rounded-3xl border border-emerald-100 p-5 sm:p-7 space-y-5">
          <div class="flex items-center justify-between">
            <div><p class="text-xs uppercase text-slate-500 tracking-widest font-bold">Compra do mês</p><h2 class="text-2xl font-bold">Meu carrinho</h2></div>
            <span class="text-sm rounded-full bg-emerald-50 px-3 py-2">{{ items.filter(i => i.selected).length }} produtos</span>
          </div>
          <label class="block text-sm font-semibold" for="budget">Orçamento da compra (R$)</label>
          <input id="budget" class="w-full rounded-xl border border-slate-300 px-4 py-3" type="number" min="0" step="0.01" :value="formatBudgetInput(budget)" @change="updateBudget">
          <p v-if="budgetNotice" role="alert" class="text-red-700 text-sm">{{ budgetNotice }}</p>
          <div class="rounded-2xl bg-[#0d5c40] text-white p-5">
            <div class="grid grid-cols-2 gap-4">
              <div><p class="text-sm text-emerald-100">No carrinho</p><p class="font-extrabold text-2xl [overflow-wrap:anywhere]">{{ formatBRL(spent) }}</p></div>
              <div><p class="text-sm text-emerald-100">Saldo restante</p><p class="font-extrabold text-2xl [overflow-wrap:anywhere]" :class="{ 'text-amber-300': left < 0 }">{{ formatBRL(left) }}</p></div>
            </div>
            <div class="h-2 rounded-full bg-emerald-900 mt-5 overflow-hidden"><div class="h-full rounded-full bg-emerald-300" :style="{ width: percent + '%' }" /></div>
            <p class="text-xs mt-2 text-emerald-100">{{ percent.toFixed(1) }}% do orçamento utilizado</p>
          </div>
          <p v-if="left < 0" role="alert" class="text-red-700 font-medium">Atenção: orçamento ultrapassado.</p>
          <div v-if="items.length === 0" class="rounded-2xl border border-dashed border-slate-300 text-center p-8 text-slate-500">Seu carrinho está vazio. Adicione o primeiro produto!</div>
          <ul v-else class="divide-y divide-slate-100">
            <li v-for="item in items" :key="item.id" class="py-3 flex gap-2 items-center">
              <input v-model="item.selected" type="checkbox" :aria-label="'No carrinho: ' + item.name" class="accent-emerald-700 size-5">
              <div class="flex-1 min-w-0"><p class="font-medium truncate">{{ item.name }}</p><p class="text-xs text-slate-500 [overflow-wrap:anywhere]">{{ formatBRL(item.unitPriceCents) }} / un.</p></div>
              <button type="button" class="px-2 rounded border" :aria-label="'Diminuir ' + item.name" @click="changeQuantity(item.id, -1)">−</button>
              <span class="text-sm w-5 text-center">{{ item.quantity }}</span>
              <button type="button" class="px-2 rounded border" :aria-label="'Aumentar ' + item.name" @click="changeQuantity(item.id, 1)">+</button>
              <strong class="text-sm w-24 min-w-0 text-right [overflow-wrap:anywhere]">{{ formatBRL(item.unitPriceCents * item.quantity) }}</strong>
              <button type="button" class="text-red-700 px-1" :aria-label="'Remover ' + item.name" @click="removeItem(item.id)">×</button>
            </li>
          </ul>
          <form class="space-y-3" @submit.prevent="addItem">
            <h3 class="font-bold text-lg">Adicionar produto</h3>
            <input v-model="name" required maxlength="120" placeholder="Ex.: Arroz 5 kg" aria-label="Nome do produto" class="w-full rounded-xl border border-slate-300 px-4 py-3">
            <div class="grid grid-cols-2 gap-3">
              <label class="text-sm">Preço (R$)<input v-model="unitPrice" required inputmode="decimal" placeholder="24,90" class="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3"></label>
              <label class="text-sm">Quantidade<input v-model.number="quantity" required type="number" min="1" step="1" class="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3"></label>
            </div>
            <p v-if="notice" role="alert" class="text-red-700 text-sm">{{ notice }}</p>
            <button type="submit" class="w-full rounded-xl bg-[#16845b] text-white font-bold px-4 py-3 hover:bg-[#0d5c40]">+ Adicionar ao carrinho</button>
          </form>
          <div class="flex justify-between gap-2 border-t pt-4 text-sm"><span>Lista completa estimada</span><strong class="min-w-0 text-right [overflow-wrap:anywhere]">{{ formatBRL(planned) }}</strong></div>
        </section>
      </div>
    </main>
    <footer class="text-center text-sm text-slate-500 px-5 py-8">Compraê © 2026 · Feito para simplificar as compras do dia a dia.</footer>
  </div>
</template>
