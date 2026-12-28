<template>
    <div class="cart-right flex flex-col space-y-4">
        <div>
            <div class="cart-summary-card promotion-card" data-tour="cart-promotion">
                <div class="flex justify-between items-center">
                    <div class="flex items-center space-x-2">
                        <i class="pi pi-receipt cart-summary-icon"></i>
                        <span>{{ t('cartSummary.promotion') }}</span>
                    </div>
                    <div>
                        <button @click="$emit('showDrawer')" class="promotion-button">{{ t('cartSummary.chooseCode')
                        }}</button>
                    </div>
                </div>
            </div>
        </div>
        <div>
            <div class="cart-summary-card grid grid-flow-col items-center gap-2 md:grid-flow-row md:items-start md:gap-4"
                :class="{ 'cart-summary-card--bar': isCartPage }">
                <div class="grid gap-4">
                    <div class="summary-row hidden grid-flow-col items-center justify-between gap-2 md:grid">
                        <p class="text-sm text-neutral-900">{{ t('cartSummary.subtotal') }}</p>
                        <p class="text-sm font-semibold text-neutral-900">{{ formattedSubTotal }}</p>
                    </div>
                    <div class="summary-row hidden grid-flow-col items-center justify-between gap-2 md:grid">
                        <p class="text-sm text-neutral-900">{{ t('cartSummary.promotionDiscount') }}</p>
                        <p class="text-sm font-semibold text-neutral-900">-</p>
                    </div>
                    <div class="summary-row hidden grid-flow-col items-center justify-between gap-2 md:grid">
                        <p class="text-sm text-neutral-900">{{ t('cartSummary.productDiscount') }}</p>
                        <p class="text-sm font-semibold text-neutral-900">-</p>
                    </div>
                    <div v-if="showShipping" class="grid grid-flow-col items-start justify-between gap-2">
                        <div>
                            <p class="text-sm text-neutral-900">{{ t('cartSummary.shippingFee') }}</p>
                            <p v-if="shippingNote" class="shipping-note">{{ shippingNote }}</p>
                        </div>
                        <p class="shipping-value text-sm font-semibold">
                            <s v-if="hasShippingCost" class="shipping-original">{{ formatPrice(shippingFee ?? 0) }}</s>
                            <span :class="{ 'shipping-free': hasShippingCost }">{{ shippingText }}</span>
                        </p>
                    </div>
                    <div class="summary-divider summary-row hidden w-full md:block"></div>
                    <div
                        class="grid items-center justify-items-end gap-0.5 md:grid-flow-col md:justify-between md:gap-2">
                        <p class="text-sm text-neutral-900 md:text-base md:font-semibold">{{ t('cartSummary.total') }}
                        </p>
                        <p class="total-price text-xl font-bold leading-8 no-underline md:text-2xl">{{
                            formattedTotal }}</p>
                    </div>
                </div>
                <a-button type="primary" class="w-full md:w-auto" data-tour="cart-checkout"
                    @click="isCartPage ? router.push('/check-out') : $emit('submitOrder')" :loading="isSubmitting">
                    <i v-if="!isSubmitting" class="pi pi-shopping-cart mr-2"></i>
                    {{ isSubmitting ? t('cartSummary.processing') : t('cartSummary.buyNow', { count: totalQuantity }) }}
                </a-button>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import type { IGetProductResponse } from '@/api/models/product';
import { formatPrice } from '@/utils/format';

const { t } = useI18n();

interface CartSummaryItem extends Partial<IGetProductResponse> {
    cartQuantity: number;
    addedAt: number;
    checked?: boolean;
}

const props = defineProps<{
    items: CartSummaryItem[],
    isSubmitting?: boolean,
    // Chỉ truyền ở trang checkout; trang giỏ hàng không hiển thị phí ship
    showShipping?: boolean,
    shippingFee?: number | null,
    shippingLoading?: boolean,
    shippingNote?: string
}>();
defineEmits(['showDrawer', 'submitOrder']);

const router = useRouter();
const isCartPage = router.currentRoute.value.name === 'cart';

// Parse price từ string hoặc number
const parsePrice = (price: string | number | undefined): number => {
    if (typeof price === 'number') return price;
    if (!price) return 0;
    // Remove all non-digit characters and convert to number
    return Number(price.toString().replace(/[^\d]/g, ''));
};

// Calculate subtotal as number (không format)
const subTotal = computed(() => {
    return props.items.reduce((sum, item) => {
        const price = parsePrice(item.price);
        const quantity = item.cartQuantity || 1;
        return sum + (price * quantity);
    }, 0);
});

// Format subtotal để hiển thị
const formattedSubTotal = computed(() => {
    return formatPrice(subTotal.value);
});

// Khách được miễn phí ship nên tổng tiền chỉ gồm tiền hàng; shippingFee chỉ để hiển thị
const formattedTotal = computed(() => formatPrice(subTotal.value));

const hasShippingCost = computed(
    () => !props.shippingLoading && props.shippingFee !== null && props.shippingFee !== undefined,
);

const shippingText = computed(() => {
    if (props.shippingLoading) return t('cartSummary.shippingCalculating');
    if (!hasShippingCost.value) return t('cartSummary.shippingPending');
    return t('cartSummary.shippingFree');
});

// Calculate total quantity
const totalQuantity = computed(() => {
    return props.items.reduce((sum, item) => sum + (item.cartQuantity || 1), 0);
});

</script>

<style scoped>
.cart-right {
    position: sticky;
    top: 20px;
    max-width: 100%;
}

.cart-summary-card {
    padding: var(--space-md);
    background: var(--color-card);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    box-shadow: var(--shadow-sm);
    color: var(--color-foreground);
}

.promotion-card {
    background: color-mix(in srgb, var(--color-secondary) 12%, var(--color-card));
}

.cart-summary-icon,
.promotion-button {
    color: var(--color-primary);
}

.promotion-button {
    padding: 4px 8px;
    border-radius: var(--radius-sm);
    font-weight: 600;
    cursor: pointer;
    transition: color var(--transition-base), background-color var(--transition-base);
}

.promotion-button:hover {
    color: var(--color-foreground);
    background-color: color-mix(in srgb, var(--color-primary) 12%, transparent);
}

.promotion-button:focus-visible {
    outline: 3px solid color-mix(in srgb, var(--color-ring) 35%, transparent);
    outline-offset: 2px;
}

.summary-divider {
    height: 1px;
    background: var(--color-border);
}

.total-price {
    color: var(--color-destructive);
}

.shipping-note {
    font-size: 12px;
    color: var(--color-muted-foreground);
    margin-top: 2px;
}

.shipping-value {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    color: var(--color-foreground);
}

.shipping-original {
    color: var(--color-muted-foreground);
    font-weight: 400;
}

.shipping-free {
    color: var(--color-primary);
}

.cart-summary-card :deep(.text-neutral-900) {
    color: var(--color-foreground);
}

@media (prefers-reduced-motion: reduce) {
    .promotion-button {
        transition: none;
    }
}

@media (max-width: 1023px) {
    .cart-right {
        position: static;
    }

    .cart-summary-card--bar {
        position: fixed;
        right: 0;
        bottom: 0;
        left: 0;
        z-index: 40;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 12px 16px calc(12px + env(safe-area-inset-bottom));
        border-width: 1px 0 0;
        border-radius: 0;
        box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.08);
    }

    .cart-summary-card--bar .summary-row {
        display: none !important;
    }

    .cart-summary-card--bar :deep(.ant-btn) {
        width: auto;
        flex: 0 0 auto;
    }
}
</style>