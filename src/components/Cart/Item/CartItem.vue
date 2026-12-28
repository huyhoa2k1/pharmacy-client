<template>
    <div class="cart-item">
        <a-checkbox class="cart-item__check" :checked="checked" @change="onToggle" />
        <a class="cart-item__image" :href="link">
            <img :src="image" alt="" loading="lazy" width="500" height="500">
        </a>
        <a class="cart-item__name" :href="link">
            <p class="line-clamp-3 text-sm font-semibold text-neutral-900">{{ name }}</p>
        </a>
        <p class="cart-item__price text-sm font-semibold text-neutral-900">{{ formatPrice(props.price) }}</p>
        <div class="cart-item__qty">
            <a-popconfirm v-if="props.quantity === 1" title="Bạn có muốn xóa sản phẩm này không?" ok-text="Xóa"
                cancel-text="Hủy" @confirm="onDelete" @cancel="onCancel">
                <button type="button" class="cart-item__qty-btn" aria-label="-">
                    <MinusOutlined class="text-xs" />
                </button>
            </a-popconfirm>
            <button v-else type="button" class="cart-item__qty-btn" aria-label="-" @click="decrease">
                <MinusOutlined class="text-xs" />
            </button>
            <input type="text" class="cart-item__qty-input" :value="quantity" readonly>
            <button type="button" class="cart-item__qty-btn" aria-label="+" @click="increase">
                <PlusOutlined class="text-xs" />
            </button>
        </div>
        <p class="cart-item__total text-base font-semibold text-neutral-900">{{ formatPrice(props.total) }}</p>
        <a-popconfirm title="Are you sure delete this product?" ok-text="Yes" cancel-text="No" @confirm="onDelete"
            @cancel="onCancel">
            <a-button type="text" class="cart-delete-button cart-item__delete" aria-label="Xóa sản phẩm">
                <i class="pi pi-trash"></i>
            </a-button>
        </a-popconfirm>
    </div>
</template>

<script setup lang="ts">
import { PlusOutlined, MinusOutlined } from '@ant-design/icons-vue';
import { formatPrice } from '@/utils/format';

const props = defineProps<{
    checked: boolean;
    name: string;
    image: string;
    link: string;
    price: number;
    quantity: number;
    total: number;
}>();

const emit = defineEmits(['toggle', 'increase', 'decrease', 'delete', 'cancel']);

function onToggle() {
    emit('toggle');
}
function increase() {
    emit('increase');
}
function decrease() {
    emit('decrease');
}
function onDelete() {
    emit('delete');
}
function onCancel() {
    emit('cancel');
}
</script>

<style scoped>
.cart-item {
    display: grid;
    grid-template-columns: 24px 68px minmax(0, 1fr) auto;
    grid-template-areas:
        "check image name delete"
        "check image price delete"
        ".     qty   qty   total";
    align-items: center;
    gap: 8px 12px;
    padding: 16px 0;
    border-bottom: 1px solid var(--color-border);
}

.cart-item__check {
    grid-area: check;
    align-self: start;
}

.cart-item__image {
    grid-area: image;
    align-self: start;
    width: 68px;
    height: 68px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    overflow: hidden;
}

.cart-item__image img {
    width: 100%;
    height: 100%;
    object-fit: contain;
}

.cart-item__name {
    grid-area: name;
    min-width: 0;
    align-self: start;
}

.cart-item__price {
    grid-area: price;
    align-self: start;
    margin: 0;
}

.cart-item__total {
    grid-area: total;
    margin: 0;
    text-align: right;
    color: var(--color-destructive);
}

.cart-item__delete {
    grid-area: delete;
    align-self: start;
}

.cart-item__qty {
    grid-area: qty;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    justify-self: start;
}

.cart-item__qty-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border-radius: 9999px;
    background: hsl(0, 0%, 82%);
    cursor: pointer;
}

.cart-item__qty-input {
    width: 40px;
    text-align: center;
    background: transparent;
}

@media (min-width: 768px) {
    .cart-item {
        grid-template-columns: var(--cart-cols);
        grid-template-areas: "check image name price qty total delete";
        align-items: center;
        padding: 12px 0;
    }

    .cart-item__image,
    .cart-item__name {
        align-self: center;
    }

    .cart-item__price,
    .cart-item__total,
    .cart-item__qty {
        align-self: center;
        justify-self: center;
        text-align: center;
    }

    .cart-item__total {
        justify-self: end;
        text-align: right;
    }
}

.cart-delete-button {
    color: var(--color-destructive);
    cursor: pointer;
    border-radius: var(--radius-sm);
    transition: color var(--transition-base), background-color var(--transition-base);
}

.cart-delete-button:hover {
    color: var(--color-destructive) !important;
    background-color: color-mix(in srgb, var(--color-destructive) 10%, transparent) !important;
}

.cart-delete-button:focus-visible {
    outline: 3px solid color-mix(in srgb, var(--color-ring) 35%, transparent);
    outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
    .cart-delete-button {
        transition: none;
    }
}
</style>