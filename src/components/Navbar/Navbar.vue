<template>
    <div class="navbar-container" data-tour="navbar">
        <nav class="px-2 py-0 w-full">
            <div class="max-w-6xl mx-auto flex items-center justify-between h-14">
                <ul class="flex space-x-8 h-full">
                    <li v-for="category in props.categories" :key="category.id" class="flex items-center group nav-item">
                        <router-link :to="`/${category.id}/products`" class="nav-link" :class="{
                            'nav-link-active': isActive(category)
                        }">
                            {{ category.name }}
                        </router-link>
                        <ul v-if="category.children?.length" class="nav-dropdown">
                            <li v-for="child in category.children" :key="child.id">
                                <router-link :to="`/${child.id}/products`" class="nav-dropdown-link">
                                    {{ child.name }}
                                </router-link>
                            </li>
                        </ul>
                    </li>
                </ul>
            </div>
        </nav>
    </div>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'
import type { ICategoryTreeNode } from '@/api/models/category'

const route = useRoute()

const props = defineProps<{
    categories?: Array<ICategoryTreeNode>
}>()

const isActive = (category: ICategoryTreeNode): boolean => {
    return [category, ...(category.children ?? [])].some(
        (c) => route.path === `/${c.id}/products`,
    )
}
</script>

<style scoped>
.nav-item {
    position: relative;
}

.nav-dropdown {
    display: none;
    position: absolute;
    top: 100%;
    left: 0;
    min-width: 12rem;
    z-index: 50;
    padding: 0.25rem 0;
    background: var(--color-muted);
    border: 1px solid var(--color-border-soft);
    border-radius: 6px;
    box-shadow: var(--shadow-sm);
}

.nav-item:hover .nav-dropdown,
.nav-item:focus-within .nav-dropdown {
    display: block;
}

.nav-dropdown-link {
    display: block;
    padding: 0.5rem 1rem;
    color: var(--color-card-foreground);
    white-space: nowrap;
}

.nav-dropdown-link:hover {
    color: var(--color-primary);
    background-color: color-mix(in srgb, var(--color-primary) 10%, transparent);
}

.navbar-container {
    width: 100%;
    background: var(--color-muted);
    border-bottom: 1px solid var(--color-border-soft);
    box-shadow: var(--shadow-sm);
}

.nav-link {
    color: var(--color-card-foreground);
    font-weight: 600;
    transition: all 0.2s ease;
    padding: 1rem 0.5rem;
    border-bottom: 3px solid transparent;
    display: block;
    position: relative;
    background-color: transparent;
    border-radius: 4px;
}

.nav-link:hover {
    color: var(--color-primary);
    border-bottom-color: var(--color-primary);
    background-color: color-mix(in srgb, var(--color-primary) 10%, transparent);
}

.nav-link-active {
    color: var(--color-primary);
    border-bottom-color: var(--color-primary);
    background-color: color-mix(in srgb, var(--color-primary) 15%, transparent);
}

@media (max-width: 768px) {
    .navbar-container nav {
        overflow-x: auto;
    }

    .navbar-container ul {
        gap: 1rem;
        /* space-x-4 = gap: 1rem */
    }
}
</style>
