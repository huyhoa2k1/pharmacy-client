<template>
  <PageLoading :loading="loading">
    <div class="product-view">
      <div class="product-left">
        <div class="product-description">
          <Swiper :images="data.imageUrl" />
          <MainInfo :product="data" />
        </div>
      </div>
      <div class="product-right">
        <!-- Quantity Section -->
        <div class="border-b border-[var(--color-border)] pb-6" data-tour="product-quantity">
          <p class="text-[var(--color-foreground)] font-semibold text-sm mb-3">{{ t('productDetail.quantity') }}</p>
          <div class="flex items-center gap-3 bg-[var(--color-muted)] w-fit p-2 rounded-lg">
            <button @click="decreaseQuantity"
              class="quantity-control rounded-full w-8 h-8 flex items-center justify-center cursor-pointer transition">
              <MinusOutlined class="text-sm" />
            </button>
            <input type="text"
              class="w-12 text-center font-bold text-[var(--color-foreground)] bg-transparent border-0 outline-none"
              v-model.number="quantity" readonly>
            <button @click="increaseQuantity"
              class="quantity-control rounded-full w-8 h-8 flex items-center justify-center cursor-pointer transition">
              <PlusOutlined class="text-sm" />
            </button>
          </div>
          <p class="text-xs text-[var(--color-muted-foreground)] mt-2">{{ t('productDetail.remaining', {
            amount:
              data.amount
          }) }}</p>
        </div>

        <!-- Action Buttons -->
        <div class="product-actions flex flex-col gap-3 py-6 border-b border-[var(--color-border)]">
          <a-button type="primary" size="large" data-tour="product-buy-now" @click="buyNow"
            class="product-buy-button w-full font-semibold text-base h-12 rounded-lg border-0">
            <i class="pi pi-bolt mr-2"></i>
            {{ t('productDetail.buyNow') }}
          </a-button>
          <a-button size="large" data-tour="product-add-to-cart" @click="addToCart"
            class="product-cart-button w-full font-semibold text-base h-12 rounded-lg border-2">
            <i class="pi pi-shopping-cart mr-2"></i>
            {{ t('productDetail.addToCart') }}
          </a-button>
        </div>

        <!-- Benefits -->
        <div class="grid grid-cols-2 gap-4 py-6 border-b border-[var(--color-border)]">
          <div class="text-center">
            <div class="flex justify-center mb-2">
              <i class="pi pi-clock text-[var(--color-accent)] text-2xl"></i>
            </div>
            <p class="text-xs font-semibold text-[var(--color-foreground)]">{{ t('productDetail.fastDeliveryTitle') }}
            </p>
            <p class="text-xs text-[var(--color-muted-foreground)] mt-1">{{ t('productDetail.fastDeliveryDesc') }}</p>
          </div>
          <div class="text-center">
            <div class="flex justify-center mb-2">
              <i class="pi pi-truck text-[var(--color-accent)] text-2xl"></i>
            </div>
            <p class="text-xs font-semibold text-[var(--color-foreground)]">{{ t('productDetail.freeShippingTitle') }}
            </p>
            <p class="text-xs text-[var(--color-muted-foreground)] mt-1">{{ t('productDetail.freeShippingDesc') }}</p>
          </div>
        </div>

        <!-- Additional Info -->
        <div class="pt-4 space-y-3">
          <div class="flex items-center gap-2">
            <i class="pi pi-shield text-[var(--color-accent)]"></i>
            <span class="text-sm text-[var(--color-foreground)]">{{ t('productDetail.warrantyGenuine') }}</span>
          </div>
          <div class="flex items-center gap-2">
            <i class="pi pi-check-circle text-[var(--color-accent)]"></i>
            <span class="text-sm text-[var(--color-foreground)]">{{ t('productDetail.genuine100') }}</span>
          </div>
          <div class="flex items-center gap-2">
            <i class="pi pi-times-circle text-[var(--color-destructive)]"></i>
            <span class="text-sm text-[var(--color-foreground)]">{{ t('productDetail.noReturns') }}</span>
          </div>
        </div>
      </div>
    </div>
  </PageLoading>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, nextTick } from 'vue';
import { useI18n } from 'vue-i18n';
import Swiper from '@/components/Product/Swiper/Swiper.vue';
import PageLoading from '@/components/common/page-loading/index.vue';
import MainInfo from '@/components/Product/MainInfo/index.vue';
import { MinusOutlined, PlusOutlined } from '@ant-design/icons-vue';
import { ProductService } from '@/api/services/product';
import { useRoute, useRouter } from 'vue-router';
import { message } from 'ant-design-vue';
import { useCartStore } from '@/stores/cart';
import type { IGetProductResponse } from '@/api/models/product';
import type { CartItem } from '@/utils/index.type';
import { useTour } from '@/composable/useTour';

const route = useRoute();
const router = useRouter();
const { t } = useI18n();
const { startTourIfFirstVisit } = useTour();
const cartStore = useCartStore();
const data = ref<IGetProductResponse>({} as IGetProductResponse);
const quantity = ref(1);
const loading = ref(false);

const getProductDetail = async () => {
  loading.value = true;
  try {
    const res = await ProductService.getProductById(Number(route.params.id));
    data.value = res;
  } catch (e) {
    if ((e as { response?: { status?: number } })?.response?.status === 404) {
      router.replace({ path: '/error', query: { status_code: 404 } });
    }
  } finally {
    loading.value = false;
  }
};

const decreaseQuantity = () => {
  if (quantity.value > 1) {
    quantity.value--;
  }
};

const increaseQuantity = () => {
  if (quantity.value < data.value.amount) {
    quantity.value++;
  }
};

const addToCart = () => {
  if (!data.value.id) {
    message.warning(t('productDetail.notFound'));
    return;
  }

  const existingItemIndex = cartStore.cart.findIndex(item => item.id === data.value.id);

  if (existingItemIndex !== -1) {
    // If product already in cart, increase quantity
    const newQuantity = cartStore.cart[existingItemIndex].cartQuantity + quantity.value;
    if (newQuantity > data.value.amount) {
      cartStore.updateItem(existingItemIndex, data.value.amount);
      message.warning(t('productDetail.maxAddable', { amount: data.value.amount }));
    } else {
      cartStore.updateItem(existingItemIndex, newQuantity);
    }
  } else {
    // Add new item to cart
    const newItem: CartItem = {
      ...data.value,
      cartQuantity: quantity.value,
      addedAt: Date.now()
    };
    cartStore.addToCart(newItem);
  }

  message.success(t('productDetail.addedToCart', { qty: quantity.value }));
  quantity.value = 1; // Reset quantity
};

// Buy now (add to cart + redirect)
const buyNow = () => {
  addToCart();
  // Redirect to cart after a short delay
  setTimeout(() => {
    window.location.href = '/cart';
  }, 500);
};

onMounted(() => {
  cartStore.loadCart();
  getProductDetail();
});

// PageLoading hides the content while loading, so wait for it to render
watch(loading, async (isLoading) => {
  if (!isLoading && data.value.id) {
    await nextTick();
    startTourIfFirstVisit('product');
  }
});

// Watch for route params changes to reload data when product ID changes
watch(() => route.params.id, () => {
  quantity.value = 1; // Reset quantity when switching products
  getProductDetail();
});
</script>

<style scoped>
.product-view {
  background-color: var(--color-card);
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 24px;
  padding: 16px;
  border-radius: 16px;
  box-shadow: 0 2px 16px rgba(0, 0, 0, 0.06);
}

.product-left {
  min-width: 0;
}

.product-description {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 24px;
}

.product-right {
  display: flex;
  min-width: 0;
  flex-direction: column;
  background: var(--color-card);
  border-radius: 12px;
  border: 1px solid var(--color-border);
  padding: 16px;
}

@media (min-width: 640px) {
  .product-description {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 1024px) {
  .product-view {
    grid-template-columns: minmax(0, 1fr) 340px;
    gap: 32px;
    padding: 32px 24px;
  }

  .product-right {
    position: sticky;
    top: 16px;
    align-self: start;
    padding: 24px;
  }
}

@media (max-width: 767px) {
  .product-view {
    padding-bottom: 96px;
  }

  .product-actions {
    position: fixed;
    right: 0;
    bottom: 0;
    left: 0;
    z-index: 40;
    flex-direction: row;
    gap: 8px;
    padding: 12px 16px calc(12px + env(safe-area-inset-bottom));
    border-top: 1px solid var(--color-border);
    border-bottom: 0;
    background: var(--color-card);
    box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.08);
  }

  .product-actions>* {
    flex: 1 1 0;
    min-width: 0;
    padding-inline: 8px;
    font-size: 0.875rem !important;
  }
}

.quantity-control {
  background: var(--color-border);
  color: var(--color-foreground);
}

.quantity-control:hover {
  background: var(--color-secondary);
}

.product-buy-button {
  background: var(--color-accent) !important;
  color: var(--color-on-accent) !important;
}

.product-buy-button:hover {
  background: color-mix(in srgb, var(--color-accent) 90%, #000000) !important;
}

.product-cart-button {
  border-color: var(--color-primary) !important;
  color: var(--color-primary) !important;
}

.product-cart-button:hover {
  background: color-mix(in srgb, var(--color-primary) 8%, transparent) !important;
}
</style>
