<template>
    <div :class="['cart-view', cartItems.length > 0 ? 'cart-no-empty' : 'cart-empty']">
        <div :class="[cartItems.length > 0 ? 'cart-left' : 'cart-left-empty']" data-tour="cart-items">
            <div class="cart-panel">
                <div class="flex justify-between items-center">
                    <h3 v-if="cartItems.length > 0" class="text-2xl font-bold">{{ t('cart.title', {
                        count:
                            cartItems.length
                    }) }}</h3>
                    <a-popconfirm :title="t('cart.clearConfirmTitle')" :ok-text="t('cart.clearConfirmOk')"
                        :cancel-text="t('cart.clearConfirmCancel')" @confirm="confirm" @cancel="cancel">
                        <button class="cart-clear-button" v-if="cartItems.length > 0">{{ t('cart.clearAll') }}</button>
                    </a-popconfirm>
                </div>
                <div class="grid gap-2 md:gap-6">
                    <div v-if="cartItems.length > 0" class="mt-4 p-4 free-shipping rounded">
                        <p>{{ t('cart.freeShipping') }}</p>
                    </div>
                    <div class="grid gap-4">
                        <div v-if="cartItems.length > 0" class="cart-head">
                            <a-checkbox :checked="checkedAll" @change="toggleCheckAll"></a-checkbox>
                            <p class="cart-head__product text-sm text-neutral-900">{{ t('cart.productColumn') }}</p>
                            <p class="cart-head__col text-sm text-neutral-900">{{ t('cart.priceColumn') }}</p>
                            <p class="cart-head__col text-sm text-neutral-900">{{ t('cart.quantityColumn') }}</p>
                            <p class="cart-head__col cart-head__col--end text-sm text-neutral-900">{{
                                t('cart.totalColumn') }}</p>
                            <span></span>
                        </div>
                        <div v-if="cartItems.length > 0" class="divider-line w-full"></div>

                        <!-- Empty cart message -->
                        <div v-if="cartItems.length === 0" class="text-center py-12">
                            <Empty />
                        </div>

                        <!-- Cart items -->
                        <CartItem v-for="(item, idx) in cartItems" :key="item.id" :checked="item.checked"
                            :name="item.name" :image="item.imageUrl[0]" :link="`/products/${item.id}`"
                            :price="formatPrice(item.price)" :quantity="item.cartQuantity" :total="calculateTotal(item)"
                            @toggle="toggleItem(idx)" @increase="increaseItem(idx)" @decrease="decreaseItem(idx)"
                            @delete="deleteItem(idx)" @cancel="cancel" />
                    </div>
                </div>
            </div>
        </div>
        <CartSummary v-if="cartItems.length > 0" :items="cartItems" @showDrawer="showDrawer" />
    </div>
    <Drawer v-model:open="open" />
</template>

<script setup lang="ts">
import { ref, onMounted, computed, nextTick } from 'vue';
import { message } from 'ant-design-vue';
import { useI18n } from 'vue-i18n';
import CartItem from '@/components/Cart/Item/CartItem.vue';
import Drawer from '@/components/Cart/Drawer/index.vue';
import CartSummary from '@/components/Cart/CartSummary.vue';
import { useCartStore } from '@/stores/cart';
import type { IGetProductResponse } from '@/api/models/product';
import Empty from '@/components/common/empty/index.vue';
import { useTour } from '@/composable/useTour';

interface CartViewItem extends IGetProductResponse {
    checked: boolean;
    cartQuantity: number;
    addedAt: number;
}

const { t } = useI18n();
const { startTourIfFirstVisit } = useTour();
const cartStore = useCartStore();
const open = ref<boolean>(false);

const cartItems = computed(() => cartStore.cart as CartViewItem[]);

const checkedAll = computed({
    get: () => cartItems.value.length > 0 && cartItems.value.every(item => item.checked),
    set: (value) => cartStore.toggleCheckAll(value)
});

// Format price string (remove ₫ and non-digits, return number)
const formatPrice = (price: string | number | undefined | null): number => {
    if (typeof price === 'number') return price;
    if (typeof price === 'string') {
        return Number(price.replace(/[^\d]/g, '')) || 0;
    }
    return 0;
};

// Calculate total for item
const calculateTotal = (item: CartViewItem): number => {
    const price = formatPrice(item.price);
    return price * (item.cartQuantity ?? 0);
};

const showDrawer = () => {
    open.value = true;
};

const confirm = () => {
    cartStore.clearCart();
    message.success(t('cart.clearedToast'));
};

const cancel = () => {
    message.info(t('cart.cancelToast'));
};

function toggleCheckAll() {
    checkedAll.value = !checkedAll.value;
}

function toggleItem(idx: number) {
    cartStore.toggleItemCheck(idx);
}

function increaseItem(idx: number) {
    cartStore.updateItem(idx, cartItems.value[idx].cartQuantity + 1);
}

function decreaseItem(idx: number) {
    if (cartItems.value[idx].cartQuantity > 1) {
        cartStore.updateItem(idx, cartItems.value[idx].cartQuantity - 1);
    }
}

function deleteItem(idx: number) {
    const itemName = cartItems.value[idx].name;
    cartStore.removeFromCart(idx);
    message.success(t('cart.removedToast', { name: itemName }));
}

onMounted(() => {
    // Load cart from store on component mount
    cartStore.loadCart();
    if (cartItems.value.length > 0) {
        nextTick(() => startTourIfFirstVisit('cart'));
    }
});
</script>

<style scoped>
.cart-view {
    --cart-cols: 24px 68px minmax(0, 1fr) 140px 117px 120px 40px;
    display: grid;
    gap: var(--space-lg);
    padding: var(--space-lg) 0;
    max-width: 1280px;
    margin: 0 auto;
    background: var(--color-background);
    min-height: calc(100vh - 200px);
}

.cart-no-empty {
    grid-template-columns: minmax(0, 1fr) 320px;
}

.cart-panel {
    padding: var(--space-lg);
}

.cart-head {
    display: grid;
    grid-template-columns: 24px minmax(0, 1fr);
    align-items: center;
    gap: 12px;
}

.cart-head p {
    margin: 0;
}

.cart-head__col,
.cart-head span {
    display: none;
}

@media (min-width: 768px) {
    .cart-head {
        grid-template-columns: var(--cart-cols);
        gap: 8px 12px;
    }

    .cart-head__product {
        grid-column: 2 / 4;
    }

    .cart-head__col,
    .cart-head span {
        display: block;
        text-align: center;
    }

    .cart-head__col--end {
        text-align: right;
    }
}

/* Left panel */
.cart-left {
    background: var(--color-card);
    border-radius: var(--radius-md);
    box-shadow: var(--shadow-md);
    overflow: hidden;
    border: 1px solid var(--color-border);
}

.cart-left-empty {
    display: flex;
    justify-content: center;
    align-items: center;
}

.free-shipping {
    background: color-mix(in srgb, var(--color-secondary) 18%, var(--color-card));
    border: 1px solid var(--color-border);
    color: var(--color-foreground);
    font-weight: 600;
    border-radius: var(--radius-sm);
}

.divider-line {
    height: 1px;
    background: var(--color-border);
    margin: 8px 0 0 0;
}

.cart-left h3 {
    color: var(--color-foreground);
    font-family: Figtree, Arial, sans-serif;
}

.cart-left p,
.cart-left .text-sm {
    color: var(--color-foreground);
}

.cart-clear-button {
    color: var(--color-primary);
    font-weight: 600;
    cursor: pointer;
    border-radius: var(--radius-sm);
    transition: color var(--transition-base), background-color var(--transition-base);
}

.cart-clear-button:hover {
    color: var(--color-foreground);
    background-color: color-mix(in srgb, var(--color-primary) 12%, transparent);
    text-decoration: none;
}

.cart-clear-button:focus-visible {
    outline: 3px solid color-mix(in srgb, var(--color-ring) 35%, transparent);
    outline-offset: 2px;
}

.cart-left :deep(.ant-checkbox) {
    --ant-primary-color: var(--color-primary);
}

.cart-left :deep(.ant-checkbox-inner) {
    border-color: var(--color-muted-foreground);
    border-radius: 4px;
}

.cart-left :deep(.ant-checkbox-checked .ant-checkbox-inner) {
    background-color: var(--color-primary-solid);
    border-color: var(--color-primary);
}

.cart-left :deep(.text-neutral-900) {
    color: var(--color-foreground);
}

.pi-shopping-cart {
    color: var(--color-primary);
    opacity: 0.65;
}

@media (prefers-reduced-motion: reduce) {
    .cart-clear-button {
        transition: none;
    }
}

@media (max-width: 1023px) {
    .cart-view {
        grid-template-columns: minmax(0, 1fr);
        gap: var(--space-md);
    }

    .cart-no-empty {
        padding-bottom: 96px;
    }
}

@media (max-width: 767px) {
    .cart-panel {
        padding: var(--space-md);
    }
}
</style>