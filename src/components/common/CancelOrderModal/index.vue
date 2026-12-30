<template>
    <a-modal :open="open" :title="t('cancelOrder.title')" :confirm-loading="loading" :ok-text="t('cancelOrder.confirm')"
        :cancel-text="t('cancelOrder.back')" :ok-button-props="{ danger: true }" destroy-on-close @ok="submit"
        @cancel="emit('cancel')">
        <a-form layout="vertical">
            <a-form-item :label="t('cancelOrder.reasonLabel')" :validate-status="reasonError ? 'error' : ''"
                :help="reasonError">
                <a-select v-model:value="reason" :placeholder="t('cancelOrder.reasonPlaceholder')"
                    :options="reasonOptions" />
            </a-form-item>
            <a-form-item :label="t('cancelOrder.noteLabel')" :validate-status="noteError ? 'error' : ''"
                :help="noteError">
                <a-textarea v-model:value="note" :rows="3" :maxlength="500"
                    :placeholder="t('cancelOrder.notePlaceholder')" />
            </a-form-item>
        </a-form>
    </a-modal>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { ADMIN_CANCEL_REASONS, CUSTOMER_CANCEL_REASONS, type ICancelPayload } from '@/api/models/order'

const props = defineProps<{
    open: boolean
    role: ICancelPayload['cancelledBy']
    loading?: boolean
}>()
const emit = defineEmits<{
    (e: 'confirm', payload: ICancelPayload): void
    (e: 'cancel'): void
}>()

const { t } = useI18n()
const reason = ref<string>()
const note = ref('')
const reasonError = ref('')
const noteError = ref('')

const reasonOptions = computed(() =>
    (props.role === 'CUSTOMER' ? CUSTOMER_CANCEL_REASONS : ADMIN_CANCEL_REASONS).map((value) => ({
        value,
        label: t(`cancelOrder.reasons.${value}`),
    })),
)

watch(
    () => props.open,
    (isOpen) => {
        if (isOpen) {
            reason.value = undefined
            note.value = ''
            reasonError.value = ''
            noteError.value = ''
        }
    },
)

const submit = () => {
    reasonError.value = reason.value ? '' : t('cancelOrder.reasonRequired')
    noteError.value = reason.value === 'OTHER' && !note.value.trim() ? t('cancelOrder.noteRequired') : ''
    if (reasonError.value || noteError.value) return
    emit('confirm', { reason: reason.value!, note: note.value.trim() || undefined, cancelledBy: props.role })
}
</script>
