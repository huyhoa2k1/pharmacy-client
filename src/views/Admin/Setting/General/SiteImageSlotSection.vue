<template>
    <AdminFormSection :title="title" :description="description">
        <p class="slot-usage">
            <i class="pi pi-info-circle" aria-hidden="true" /> {{ usage }}
        </p>

        <ul v-if="urls.length" class="slot-list">
            <li v-for="(url, index) in urls" :key="`${url}-${index}`" class="slot-item">
                <img :src="url" :alt="`${title} ${index + 1}`" />
                <div class="slot-item__actions">
                    <a-button v-if="multiple" size="small" :disabled="index === 0" @click="move(index, -1)">
                        <i class="pi pi-arrow-up" aria-hidden="true" />
                    </a-button>
                    <a-button v-if="multiple" size="small" :disabled="index === urls.length - 1"
                        @click="move(index, 1)">
                        <i class="pi pi-arrow-down" aria-hidden="true" />
                    </a-button>
                    <a-button size="small" danger @click="remove(index)">
                        <i class="pi pi-trash" aria-hidden="true" />
                    </a-button>
                </div>
            </li>
        </ul>
        <p v-else class="slot-empty">Chưa có ảnh</p>

        <div v-if="multiple || urls.length === 0" class="slot-add">
            <a-upload accept="image/*" :show-upload-list="false" :before-upload="handleUpload" :multiple="multiple">
                <a-button :loading="uploading"><i class="pi pi-upload" aria-hidden="true" /> Tải ảnh lên</a-button>
            </a-upload>
            <a-input-search v-model:value="urlInput" placeholder="Hoặc dán đường dẫn ảnh (https://...)"
                enter-button="Thêm" @search="addUrl" />
        </div>
        <p v-else class="slot-hint">Xóa ảnh hiện tại để chọn ảnh khác.</p>

        <a-button type="primary" class="slot-save" :loading="saving" @click="save">Lưu</a-button>
    </AdminFormSection>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { message } from 'ant-design-vue'
import { AdminFormSection } from '@/components/Admin'
import { SiteImageService } from '@/api/services/siteImage'
import type { SiteImageSlot } from '@/api/models/siteImage'

const props = defineProps<{
    slotKey: SiteImageSlot
    title: string
    description: string
    usage: string
    multiple?: boolean
    initial: string[]
}>()

const urls = ref<string[]>([])
const urlInput = ref('')
const uploading = ref(false)
const saving = ref(false)

const sync = () => {
    urls.value = [...props.initial]
}
onMounted(sync)
watch(() => props.initial, sync)

const push = (url: string) => {
    urls.value = props.multiple ? [...urls.value, url] : [url]
}

const handleUpload = async (file: File) => {
    if (!file.type.startsWith('image/')) {
        message.error('Chỉ hỗ trợ file hình ảnh.')
        return false
    }
    uploading.value = true
    try {
        const response = await SiteImageService.upload(file)
        push(response.secureUrl)
    } catch {
        message.error('Tải ảnh thất bại')
    } finally {
        uploading.value = false
    }
    return false
}

const addUrl = () => {
    const value = urlInput.value.trim()
    if (!/^https?:\/\//i.test(value)) {
        message.warning('Đường dẫn ảnh phải bắt đầu bằng http:// hoặc https://')
        return
    }
    push(value)
    urlInput.value = ''
}

const remove = (index: number) => {
    urls.value = urls.value.filter((_, i) => i !== index)
}

const move = (index: number, delta: number) => {
    const next = [...urls.value]
    const [item] = next.splice(index, 1)
    next.splice(index + delta, 0, item)
    urls.value = next
}

const save = async () => {
    saving.value = true
    try {
        await SiteImageService.replace(props.slotKey, urls.value)
        message.success('Đã lưu')
    } catch {
        message.error('Lưu thất bại')
    } finally {
        saving.value = false
    }
}
</script>

<style scoped>
.slot-usage {
    display: flex;
    gap: var(--space-sm);
    margin: 0 0 var(--space-md);
    color: var(--color-muted-foreground);
    font-size: 0.8125rem;
}

.slot-list {
    display: grid;
    gap: var(--space-sm);
    margin: 0 0 var(--space-md);
    padding: 0;
    list-style: none;
}

.slot-item {
    display: flex;
    align-items: center;
    gap: var(--space-md);
    padding: var(--space-sm);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
}

.slot-item img {
    width: 160px;
    height: 72px;
    flex: 0 0 160px;
    object-fit: cover;
    border-radius: var(--radius-sm);
}

.slot-item__actions {
    display: flex;
    gap: var(--space-xs);
    margin-left: auto;
}

.slot-empty,
.slot-hint {
    color: var(--color-muted-foreground);
    font-size: 0.8125rem;
}

.slot-add {
    display: grid;
    gap: var(--space-sm);
    margin-bottom: var(--space-md);
}
</style>
