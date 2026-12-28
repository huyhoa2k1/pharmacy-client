<template>
    <div class="app-shell">
        <Header />
        <Navbar :categories="categories" />
        <div class="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Breadcrumb />
        </div>
        <div class="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <router-view></router-view>
        </div>
        <Footer />
        <FloatingChat />
        <BackToTop />
    </div>
</template>

<script setup lang="ts">
import type { ICategoryTreeNode } from '@/api/models/category';
import { CategoryService } from '@/api/services/category';
import Footer from '@/components/Footer/Footer.vue';
import Header from '@/components/Header/Header.vue';
import Navbar from '@/components/Navbar/Navbar.vue';
import Breadcrumb from '@/components/common/breadcrumb/index.vue';
import BackToTop from '@/components/common/back-to-top/index.vue';
import { onMounted, ref } from 'vue';
import FloatingChat from '@/components/Chat/FloatingChat.vue';

const categories = ref<ICategoryTreeNode[]>([]);

const fetchCategories = async () => {
    categories.value = await CategoryService.getCategoryTree();
};

onMounted(() => {
    fetchCategories();
});
</script>

<style scoped></style>