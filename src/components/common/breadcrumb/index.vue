<template>
    <div class="breadcrumb-container mr-auto ml-auto">
        <a-breadcrumb separator=">" class="breadcrumb-inner">
            <a-breadcrumb-item v-for="(item, index) in breadcrumbs" :key="index" class="breadcrumb-item">
                <router-link v-if="item.link" :to="item.link" class="breadcrumb-link">
                    {{ item.label }}
                </router-link>
                <span v-else class="breadcrumb-current">{{ item.label }}</span>
            </a-breadcrumb-item>
        </a-breadcrumb>
    </div>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useBreadcrumb } from '@/composable/useBreadcrumb'

const route = useRoute()
const { t, locale } = useI18n()
const { getCategoryTrail } = useBreadcrumb()
type BreadcrumbItem = {
    label: string
    link: string | null
}

const breadcrumbs = ref<BreadcrumbItem[]>([])

const buildBreadcrumbs = async () => {
    const isAdminRoute = route.path.startsWith('/admin/')
    const base: BreadcrumbItem[] = route.matched
        .filter(r => (r.meta?.title || r.meta?.titleKey) && r.meta?.breadcrumb !== false)
        .map((r, index, arr) => {
            return {
                label: String(r.meta.breadcrumb || (r.meta.titleKey ? t(String(r.meta.titleKey)) : r.meta.title)),
                link: index < arr.length - 1 ? r.path : null
            }
        })

    base.unshift(isAdminRoute
        ? { label: t('common.admin'), link: null }
        : { label: t('common.home'), link: '/' })

    if (route.name === 'products') {
        const trail = await getCategoryTrail(Number(route.params.categoryId))
        const current = trail[trail.length - 1]
        const ancestors = trail.slice(0, -1).map(c => ({ label: c.name, link: `/${c.id}/products` }))
        if (base.length) {
            // replace the last breadcrumb (the products route) with the category path
            base.splice(base.length - 1, 1, ...ancestors, { label: current.name, link: null })
        } else {
            base.push(...ancestors, { label: current.name, link: null })
        }
        return base
    }

    if (route.name === 'product-detail') {
        const trail = await getCategoryTrail(Number(route.params.categoryId))

        base.splice(1, 0, ...trail.map(c => ({
            label: c.name,
            link: `/${c.id}/products`
        })))
    }

    return base
}

watch(() => route.fullPath, async () => {
    breadcrumbs.value = await buildBreadcrumbs()
}, { immediate: true })

watch(locale, async () => {
    breadcrumbs.value = await buildBreadcrumbs()
})

</script>

<style scoped>
.breadcrumb-container {
    margin: 0 auto;
    padding: var(--space-md) var(--space-xl);
}

.breadcrumb-inner {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    color: var(--color-muted-foreground);
    font-size: 0.95rem;
}

.breadcrumb-item+.breadcrumb-item::before {
    color: var(--color-border);
    margin-right: 0.6rem;
}

.breadcrumb-link {
    color: var(--color-primary);
    text-decoration: none;
    transition: color 0.2s ease, transform 0.2s ease;
}

.breadcrumb-link:hover {
    color: var(--color-accent);
    transform: translateX(1px);
}

.breadcrumb-current {
    color: var(--color-foreground);
    font-weight: 600;
}

@media (max-width: 640px) {
    .breadcrumb-container {
        padding: var(--space-md) var(--space-lg);
        border-radius: var(--radius-md) var(--radius-md) 0 0;
    }
}
</style>
