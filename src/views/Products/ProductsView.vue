<template>
  <PageLoading :loading="loading">
    <section class="catalogue">
      <aside v-if="!isCompact" class="catalogue__sidebar" :aria-label="t('products.filterAriaLabel')">
        <Filter v-model:filters="filters" />
      </aside>

      <a-drawer v-else v-model:open="filterOpen" placement="left" :width="drawerWidth"
        :title="t('products.filterAriaLabel')" :body-style="{ padding: 0 }">
        <Filter v-model:filters="filters" />
        <template #footer>
          <a-button type="primary" block @click="filterOpen = false">{{ t('products.viewResults') }}</a-button>
        </template>
      </a-drawer>

      <main class="catalogue__content">
        <header class="catalogue__header">
          <div>
            <p class="catalogue__eyebrow">{{ t('products.eyebrow') }}</p>
            <h1>{{ t('products.title') }}</h1>
            <p class="catalogue__result-count">
              {{ resultSummary }}
            </p>
          </div>

          <button v-if="isCompact" type="button" class="catalogue__filter-btn" @click="filterOpen = true">
            <i class="pi pi-filter" aria-hidden="true"></i>
            <span>{{ t('products.filterButton') }}</span>
          </button>

          <div class="catalogue__sort">
            <label for="product-sort">{{ t('products.sortLabel') }}</label>
            <a-select id="product-sort" v-model:value="sort" class="catalogue__sort-select"
              :aria-label="t('products.sortAriaLabel')">
              <a-select-option :value="null">{{ t('products.sortPopular') }}</a-select-option>
              <a-select-option value="asc">{{ t('products.sortPriceAsc') }}</a-select-option>
              <a-select-option value="desc">{{ t('products.sortPriceDesc') }}</a-select-option>
            </a-select>
          </div>
        </header>

        <template v-if="data.length">
          <div class="products">
            <ProductCard v-for="item in data" :key="item.id" :data="item" />
          </div>

          <div class="catalogue__more">
            <button v-if="remaining > 0" type="button" class="catalogue__more-btn" :disabled="loadingMore"
              @click="loadMore">
              <i :class="loadingMore ? 'pi pi-spin pi-spinner' : 'pi pi-angle-double-down'" aria-hidden="true"></i>
              <span>{{ t('products.loadMore', { count: remaining }) }}</span>
            </button>
            <p v-else class="catalogue__end">{{ t('products.allViewed') }}</p>
          </div>
        </template>

        <div v-else-if="!loading" class="catalogue__empty">
          <i class="pi pi-search" aria-hidden="true"></i>
          <h2>{{ t('products.emptyTitle') }}</h2>
          <p>{{ t('products.emptyDesc') }}</p>
        </div>
        <div v-else class="catalogue__loading"></div>
      </main>
    </section>
  </PageLoading>
</template>

<script setup lang="ts">
import type { IGetProductResponse, IPageResponse } from '@/api/models/product'
import { ProductService } from '@/api/services/product'
import Filter from '@/components/Filter/Filter.vue'
import PageLoading from '@/components/common/page-loading/index.vue'
import ProductCard from '@/components/ProductCard/ProductCard.vue'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'

const route = useRoute()
const { t } = useI18n()
const data = ref<IGetProductResponse[]>([])
const filters = ref<Record<string, unknown>>({})
const sort = ref<string | null>(null)
const response = ref<IPageResponse<IGetProductResponse> | null>(null)

const resultSummary = computed(() => {
  const count = response.value?.totalElements ?? data.value.length
  return t('products.resultCount', { count: new Intl.NumberFormat('vi-VN').format(count) })
})

const compactQuery = window.matchMedia('(max-width: 1023px)')
const isCompact = ref(compactQuery.matches)
const filterOpen = ref(false)
const drawerWidth = computed(() => Math.min(360, window.innerWidth - 32))
const onCompactChange = (e: MediaQueryListEvent) => {
  isCompact.value = e.matches
  if (!e.matches) filterOpen.value = false
}
compactQuery.addEventListener('change', onCompactChange)
onBeforeUnmount(() => compactQuery.removeEventListener('change', onCompactChange))

const loading = ref(true)
const loadingMore = ref(false)
const page = ref(0)

const remaining = computed(() =>
  Math.max((response.value?.totalElements ?? 0) - data.value.length, 0),
)

const fetchPage = (pageNo: number) =>
  ProductService.getProductsByCategory(Number(route.params.categoryId), {
    brandIds: filters.value.brands,
    minPrice: filters.value.priceFrom,
    maxPrice: filters.value.priceTo,
    sortDirection: sort.value,
    page: pageNo,
  })

const getAllProductsByCategory = async () => {
  loading.value = true
  try {
    const res = await fetchPage(0)
    page.value = 0
    response.value = res
    data.value = res.content
  } finally {
    loading.value = false
  }
}

const loadMore = async () => {
  if (loadingMore.value || remaining.value <= 0) return
  loadingMore.value = true
  try {
    const res = await fetchPage(page.value + 1)
    page.value += 1
    response.value = res
    data.value = [...data.value, ...res.content]
  } finally {
    loadingMore.value = false
  }
}

watch(
  [filters, sort, () => route.params.categoryId],
  () => {
    getAllProductsByCategory()
  },
  { deep: true },
)

onMounted(() => {
  getAllProductsByCategory()
})
</script>

<style>
.catalogue {
  display: grid;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  grid-template-columns: 272px minmax(0, 1fr);
  align-items: start;
  gap: var(--space-xl);
  padding: var(--space-sm) 0 var(--space-3xl);
}

.catalogue__sidebar {
  min-width: 0;
  position: sticky;
  top: var(--space-md);
  max-height: calc(100vh - var(--space-xl));
  overflow-y: auto;
  border: 1px solid var(--color-border-soft);
  border-radius: var(--radius-lg);
  background: var(--color-card);
  box-shadow: var(--shadow-sm);
}

.catalogue__content {
  min-width: 0;
}

.catalogue__header {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: var(--space-lg);
  margin-bottom: var(--space-lg);
  padding: var(--space-md) 0;
  border-bottom: 1px solid var(--color-border-soft);
}

.catalogue__eyebrow {
  margin: 0 0 var(--space-xs);
  color: var(--color-accent-text);
  font-size: 0.8125rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

h1,
h2,
p {
  margin-top: 0;
}

h1 {
  margin-bottom: var(--space-xs);
  font-size: clamp(1.5rem, 2vw, 2rem);
  line-height: 1.2;
}

.catalogue__result-count {
  margin-bottom: 0;
  color: var(--color-muted-foreground);
  font-size: 0.9375rem;
}

.catalogue__filter-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-sm);
  min-height: 44px;
  padding: 0 var(--space-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-card);
  color: var(--color-foreground);
  font-weight: 600;
  cursor: pointer;
}

.catalogue__filter-btn:focus-visible {
  outline: 3px solid color-mix(in srgb, var(--color-ring) 35%, transparent);
  outline-offset: 2px;
}

.catalogue__sort {
  display: grid;
  min-width: 210px;
  gap: 6px;
}

.catalogue__sort label {
  color: var(--color-muted-foreground);
  font-size: 0.8125rem;
  font-weight: 600;
}

.catalogue__sort-select {
  width: 100%;
}

.catalogue .products {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--space-md);
}

.catalogue__loading {
  min-height: 320px;
}

.catalogue__more {
  display: flex;
  justify-content: center;
  margin-top: var(--space-xl);
}

.catalogue__more-btn {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: var(--space-sm) var(--space-lg);
  border: 0;
  background: transparent;
  color: #059669;
  font-weight: 600;
  cursor: pointer;
}

.catalogue__more-btn i {
  font-size: 1.5rem;
}

.catalogue__more-btn:disabled {
  opacity: 0.6;
  cursor: default;
}

.catalogue__end {
  margin: 0;
  color: var(--color-muted-foreground);
  font-size: 0.9375rem;
}

.catalogue__empty {
  display: grid;
  min-height: 320px;
  place-content: center;
  justify-items: center;
  padding: var(--space-xl);
  border: 1px dashed var(--color-border-soft);
  border-radius: var(--radius-lg);
  background: var(--color-surface-alt);
  color: var(--color-muted-foreground);
  text-align: center;
}

.catalogue__empty i {
  margin-bottom: var(--space-md);
  color: #059669;
  font-size: 2rem;
}

.catalogue__empty h2 {
  margin-bottom: var(--space-xs);
  color: var(--color-card-foreground);
  font-size: 1.125rem;
}

.catalogue__empty p {
  margin-bottom: 0;
}

@media (max-width: 1279px) {
  .catalogue .products {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 1023px) {
  .catalogue {
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-lg);
  }
}

@media (max-width: 767px) {
  .catalogue .products {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 639px) {
  .catalogue {
    padding-top: 0;
  }

  .catalogue__header {
    align-items: stretch;
    flex-direction: column;
    gap: var(--space-md);
  }

  .catalogue__sort {
    min-width: 0;
  }

  .catalogue .products {
    gap: var(--space-sm);
  }
}

@media (max-width: 359px) {
  .catalogue .products {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
